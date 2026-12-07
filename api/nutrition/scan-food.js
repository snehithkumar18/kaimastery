import { applyCors } from '../_lib/turso.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

export async function analyzeFoodImageWithGroq(imageBase64, apiKey) {
  const prompt = `You are a precision sports nutritionist AI (like Cal AI). Analyze this food photo and return ONLY valid JSON (no markdown, no backticks) with this exact schema:
{
  "name": "Short dish/food name",
  "serving": "Estimated portion size (e.g. 1 plate ~350g, 2 eggs, 1 bowl)",
  "confidence": 85,
  "calories": 420,
  "caloriesRange": [370, 470],
  "protein": 26,
  "proteinRange": [22, 30],
  "carbs": 48,
  "carbsRange": [42, 54],
  "fats": 14,
  "fatsRange": [11, 18],
  "notes": "Brief 1-sentence breakdown of visible ingredients"
}`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.2,
      max_tokens: 400,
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

    const estimate = await analyzeFoodImageWithGroq(imageBase64, groqKey);
    return res.status(200).json({ success: true, estimate });
  } catch (err) {
    console.error('Food scan error:', err);
    return res.status(500).json({ error: 'Could not analyze food photo. Please try a clearer angle or use Quick Add.' });
  }
}
