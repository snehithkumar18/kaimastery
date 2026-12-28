import { applyCors } from '../../_lib/turso.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

export async function analyzeFoodImageWithGroq(imageBase64, apiKey) {
  const prompt = `You are a strict, honest sports nutritionist AI (like Cal AI).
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
            { type: 'text', text: prompt },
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
    const { imageBase64 } = req.body || {};
    if (typeof imageBase64 !== 'string' || imageBase64.length < 50) {
      return res.status(400).json({ error: 'Valid food photo is required' });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return res.status(503).json({
        error: 'Food photo AI scanner is not configured (missing GROQ_API_KEY). Use Quick Add or Search below.',
      });
    }

    const result = await analyzeFoodImageWithGroq(imageBase64, groqKey);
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
