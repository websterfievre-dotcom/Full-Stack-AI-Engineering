// The browser sends the selected character ID and history.
// Model, prompt, temperature and token limit are controlled by the server.
export function createSystemPrompt(character) { return character.systemPrompt; }
export function buildPayload(character, messages) {
  return { characterId: character.id, messages };
}
export function isValidPayload(payload) {
  return typeof payload?.characterId === 'string' &&
    Array.isArray(payload?.messages) && payload.messages.length > 0 &&
    payload.messages.length <= 10 && payload.messages.at(-1)?.role === 'user' &&
    payload.messages.every(msg => ['user', 'assistant'].includes(msg?.role) &&
      typeof msg.content === 'string' && msg.content.trim() && msg.content.length <= 2000);
}
