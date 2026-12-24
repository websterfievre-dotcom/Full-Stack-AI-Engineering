import { isRateLimitError } from '../server/utils/errors.js';
import { prepareContents } from '../server/utils/gemini.js';
import { parseJsonBody, getMessages, getGenerationSettings } from '../server/utils/request.js';
import { createChatResponse } from '../server/utils/response.js';
import { normalizeReply } from '../src/utils.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  let messages, settings;
  try {
    const payload = parseJsonBody(req.body);
    messages = getMessages(payload);
    settings = getGenerationSettings(payload);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith('tu_api_key')) {
    return res.status(503).json({ error: 'Gemini is not configured. Add GEMINI_API_KEY on the server.' });
  }
  try {
    const body = {
      systemInstruction: { parts: [{ text: settings.system }] },
      contents: prepareContents(messages),
      generationConfig: { temperature: settings.temperature, maxOutputTokens: settings.maxTokens },
    };
    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(settings.modelName) + ':generateContent',
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body), signal: AbortSignal.timeout(25000) }
    );
    if (!upstream.ok) {
      if (upstream.status === 429) {
        res.setHeader('Retry-After', '8');
        return res.status(429).json({ error: 'Gemini rate limit reached. Try again in a few seconds.', retryAfterSeconds: 8 });
      }
      // Avoid logging or returning provider error bodies, which can contain secrets.
      return res.status(502).json({ error: 'Gemini could not respond. Check the configured model and API access.' });
    }
    const data = await upstream.json();
    const candidate = data.candidates?.[0];
    const text = normalizeReply((candidate?.content?.parts ?? [])
      .filter(part => !part.thought && typeof part.text === 'string')
      .map(part => part.text).join(''));
    return res.status(200).json(createChatResponse({
      text, payload: body, metadata: data.usageMetadata, finishReason: candidate.finishReason,
    }));
  } catch (error) {
    if (isRateLimitError(error)) return res.status(429).json({ error: 'Gemini rate limit reached.', retryAfterSeconds: 8 });
    return res.status(502).json({ error: 'Could not get a response from Gemini. Please try again.' });
  }
}
