// Vision OCR + ingredient extraction via the Groq API (OpenAI-compatible chat completions).
// Used only when GROQ_API_KEY is set (see app.config.js / .env.example); otherwise the app runs in Demo Mode.
import Constants from 'expo-constants';
import { ALLERGENS } from '../theme';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const extra = Constants.expoConfig?.extra ?? {};
const API_KEY = extra.groqApiKey || '';
const MODEL = extra.visionModel || 'qwen/qwen3.8-27b';

export const visionConfigured = () => !!API_KEY;
export const visionModel = () => MODEL;

const SYSTEM = `You read photographs of packaged food products sold in India and return structured data as JSON.
Rules:
- Read ONLY what is printed on the packaging in the photos. Never invent ingredients.
- Reply with a single JSON object and nothing else (no markdown fences, no commentary).`;

export function buildPrompt(productNames) {
  return `The photos show one packaged food product (front of pack and/or its ingredient list).

Known products (we only support these):
${productNames.map((n) => `- ${n}`).join('\n')}

Return JSON with exactly this shape:
{
  "isFoodLabel": boolean,            // false if the photos do not show a packaged food product
  "productName": string | null,      // product name as printed
  "matchedProduct": string | null,   // the SAME product from the known list above (copy its name exactly), or null if it is not one of them
  "ingredients": [
    {
      "name": string,                // ingredient exactly as printed, without the INS code or amount
      "insCodes": string[],          // additive codes printed for it, e.g. ["INS 322(i)"]; [] if none
      "amountText": string | null,   // amount printed for it, e.g. "3%"; null if none printed
      "allergens": string[]          // subset of ${JSON.stringify(ALLERGENS)}; include a value ONLY if this ingredient is, or is derived from, that allergen (e.g. milk solids, whey, butter, cheese -> "Cow's milk"; groundnut -> "Peanuts"; almonds, cashew -> "Tree nuts"). Otherwise []
    }
  ]
}
List ingredients in label order. If the ingredient list is not visible, return an empty "ingredients" array.`;
}

function extractJson(text) {
  const cleaned = String(text).replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('The vision model returned no JSON.');
  return JSON.parse(cleaned.slice(start, end + 1));
}

// images: [{ base64, mediaType }]
export async function readLabel(images, productNames) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 4096,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          {
            role: 'user',
            content: [
              ...images.map((img) => ({
                type: 'image_url',
                image_url: { url: `data:${img.mediaType || 'image/jpeg'};base64,${img.base64}` },
              })),
              { type: 'text', text: buildPrompt(productNames) },
            ],
          },
        ],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) throw new Error('Groq rejected the API key. Check GROQ_API_KEY.');
      if (res.status === 429) throw new Error('Groq rate limit reached. Wait a moment and try again.');
      throw new Error(data?.error?.message || `Groq request failed (${res.status}).`);
    }
    return extractJson(data?.choices?.[0]?.message?.content ?? '');
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('The vision service took too long to respond.');
    if (e instanceof TypeError) throw new Error('Cannot reach Groq. Check your internet connection.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
