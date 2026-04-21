/**
 * Shared Groq API utility for all AI features in Wanderlust.
 * Centralises auth, request formatting, JSON parsing, and error handling.
 */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

/**
 * Call the Groq LLM and return parsed JSON.
 * @param {string} systemPrompt — sets the AI's persona / constraints
 * @param {string} userPrompt   — the actual question / task
 * @param {object} [opts]       — optional overrides
 * @param {number} [opts.temperature=0.7]
 * @param {boolean} [opts.jsonMode=true] — request structured JSON output
 * @returns {Promise<object>} parsed response data
 */
export async function callGroq(systemPrompt, userPrompt, opts = {}) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey || apiKey.includes('your_groq_api_key_here')) {
    throw new Error('Missing Groq API Key. Add VITE_GROQ_API_KEY to .env.local');
  }

  const { temperature = 0.7, jsonMode = true } = opts;

  const body = {
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature,
  };

  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API ${res.status}: ${errText}`);
  }

  const json = await res.json();
  let text = json.choices[0].message.content;

  if (jsonMode) {
    // Strip markdown fences if present
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  }

  return text;
}

/**
 * Call Groq for plain-text (non-JSON) responses, e.g. the Copilot chat.
 */
export async function callGroqText(systemPrompt, userPrompt, opts = {}) {
  return callGroq(systemPrompt, userPrompt, { ...opts, jsonMode: false });
}
