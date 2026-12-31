import {
  applyCors,
  executeSql,
  getSafeUserById,
  isProActive,
  readJsonBody,
  verifyRequestUser,
} from '../../_lib/turso.js';

export const FREE_DAILY_FOOD_SCANS = 1;
export const PRO_DAILY_FOOD_SCANS = 50;
export const MAX_IMAGE_BASE64_BYTES = 4 * 1024 * 1024;

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

const FOOD_SCAN_PROMPT = `You are a strict, honest sports nutritionist AI (like Cal AI).
First inspect whether the image actually shows real food or a beverage and whether it is clear enough to analyze.
Return ONLY valid JSON (no markdown, no backticks) matching ONE of these 3 cases:

Case 1 — Image is NOT food or drink (e.g. person, wall, object, text, empty plate, gym equipment):
{
  "status": "not_food",
  "message": "This is not a food image. Please take or upload a photo of your meal."
}

Case 2 — Image is too blurry, dark, obstructed, or unclear to identify food reliably:
{
  "status": "unclear",
  "message": "Image is not clear enough to identify the food. Please take a sharper, well-lit photo."
}

Case 3 — Clear food or drink:
{
  "status": "ok",
  "name": "Short dish/food name",
  "serving": "Estimated portion size (e.g. 1 plate ~250g, 2 boiled eggs, 1 glass ~250ml)",
  "isMeasurableByWeight": true,
  "unitLabel": "g",
  "estimatedGrams": 250,
  "confidence": 85,
  "calories": 325,
  "caloriesRange": [290, 360],
  "protein": 7,
  "proteinRange": [6, 9],
  "carbs": 70,
  "carbsRange": [62, 78],
  "fats": 1,
  "fatsRange": [0, 2],
  "notes": "Brief 1-sentence breakdown of visible ingredients"
}

Rules:
- Set "unitLabel" to "ml" for liquids like milk, shakes, smoothies, juices, or soups, and "g" for solid/bulk foods like rice, oats, curry, paneer, chicken, pasta, salad.
- Set "isMeasurableByWeight" to true for bulk/uncountable foods (rice, milk, curry, oats, chicken, paneer, etc.) and false for countable whole items (eggs, bananas, rotis), while still providing a sensible "estimatedGrams" in both cases.`;

export async function analyzeFoodImageWithGemini(imageBase64, apiKey) {
  let mimeType = 'image/jpeg';
  let base64Data = imageBase64;
  const dataUrlMatch = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1];
    base64Data = dataUrlMatch[2];
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: FOOD_SCAN_PROMPT },
              { inlineData: { mimeType, data: base64Data } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 450,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini Vision API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

export async function analyzeFoodImageWithGroq(imageBase64, apiKey) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.1,
      max_tokens: 450,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: FOOD_SCAN_PROMPT },
            {
              type: 'image_url',
              image_url: {
                url: imageBase64.startsWith('data:')
                  ? imageBase64
                  : `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Vision API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { imageBase64 } = parsedBody.body;
    if (typeof imageBase64 !== 'string' || imageBase64.length < 50) {
      return res.status(400).json({ error: 'Valid food photo is required' });
    }
    if (Buffer.byteLength(imageBase64, 'utf8') > MAX_IMAGE_BASE64_BYTES) {
      return res.status(413).json({ error: 'Image payload too large (max 4 MB)' });
    }

    const user = await getSafeUserById(authUser.id);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const limit = isProActive(user) ? PRO_DAILY_FOOD_SCANS : FREE_DAILY_FOOD_SCANS;
    const today = new Date().toISOString().slice(0, 10);

    await executeSql(
      `CREATE TABLE IF NOT EXISTS scan_usage (
        user_id INTEGER,
        day TEXT,
        count INTEGER,
        PRIMARY KEY (user_id, day)
      )`
    );

    const usageRs = await executeSql(
      `INSERT INTO scan_usage (user_id, day, count) VALUES (?, ?, 1)
       ON CONFLICT(user_id, day) DO UPDATE SET count = count + 1
       RETURNING count`,
      [authUser.id, today]
    );
    const currentCount = Number(usageRs.rows?.[0]?.count ?? 1);
    if (currentCount > limit) {
      return res.status(429).json({
        error: `Daily food scan limit (${limit}) reached. Upgrade to KAI Pro for more daily scans.`,
      });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    if (!geminiKey && !groqKey) {
      return res.status(503).json({
        error: 'not_configured',
        feature: 'food_scan',
        message: 'This feature is not available yet.',
      });
    }

    let result;
    if (geminiKey) {
      try {
        result = await analyzeFoodImageWithGemini(imageBase64, geminiKey);
      } catch (geminiErr) {
        if (!groqKey) throw geminiErr;
        console.warn('Gemini food scan failed, falling back to Groq');
        result = await analyzeFoodImageWithGroq(imageBase64, groqKey);
      }
    } else {
      result = await analyzeFoodImageWithGroq(imageBase64, groqKey);
    }
    if (result?.status === 'not_food' || result?.status === 'unclear') {
      return res.status(200).json({
        success: false,
        status: result.status,
        message: result.message,
      });
    }

    return res.status(200).json({ success: true, status: 'ok', estimate: result });
  } catch (err) {
    console.error('Food scan error:', err);
    return res.status(500).json({ error: 'Could not analyze food photo. Please try a clearer angle or use Quick Add.' });
  }
}
