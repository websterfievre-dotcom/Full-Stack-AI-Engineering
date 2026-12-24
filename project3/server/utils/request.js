import { getCharacterById } from '../../src/characters.js';
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
function badRequest(message) {
  return Object.assign(new Error(message), { status: 400 });
}
export function parseJsonBody(body) {
  let payload;
  try { payload = typeof body === 'string' ? JSON.parse(body || '{}') : body ?? {}; }
  catch { throw badRequest('Invalid JSON'); }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) throw badRequest('JSON object required');
  return payload;
}
export function getMessages(payload) {
  const messages = payload?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 10) {
    throw badRequest('Send 1–10 messages');
  }
  if (messages.some(m => !m || !['user','assistant'].includes(m.role) ||
      typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2000) ||
      messages.at(-1).role !== 'user') {
    throw badRequest('Invalid message history');
  }
  return messages;
}
export function getGenerationSettings(payload) {
  const character = getCharacterById(payload?.characterId);
  if (!character) throw badRequest('Unknown character');
  return {
    system: character.systemPrompt + ' This is fictional roleplay. Do not claim to be the real character. Keep responses safe, brief and in the language of the user.',
    modelName: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
    temperature: character.temperature ?? 0.7,
    maxTokens: 400,
  };
}
