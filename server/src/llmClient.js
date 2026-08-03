const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

/**
 * Single entry point for talking to any LLM provider — pass in whichever API key/model/URL fits.
 * The request shape is auto-detected from the base URL: api.anthropic.com gets Anthropic's distinct
 * shape, everything else (OpenAI, OpenRouter, Groq, local Ollama, ...) uses the shared
 * OpenAI-compatible chat-completions shape.
 */
export async function callLlm({ apiKey, model, baseUrl, prompt }) {
  const resolvedBaseUrl = (baseUrl || DEFAULT_BASE_URL).trim();
  if (/(^|\.)anthropic\.com/i.test(resolvedBaseUrl)) {
    return callAnthropic({ apiKey, model, prompt });
  }
  return callOpenAiCompatible({ apiKey, model, prompt, baseUrl: resolvedBaseUrl });
}

// Anthropic uses its own request/response shape (x-api-key header, /v1/messages, content blocks).
async function callAnthropic({ apiKey, model, prompt }) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Provider error (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  return { text: data?.content?.[0]?.text ?? '' };
}

// Covers OpenAI itself and any OpenAI-compatible chat-completions endpoint (OpenRouter, Groq, local Ollama, etc).
async function callOpenAiCompatible({ apiKey, model, prompt, baseUrl }) {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 200,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Provider error (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  return { text: data?.choices?.[0]?.message?.content ?? '' };
}
