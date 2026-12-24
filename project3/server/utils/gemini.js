// Adapter from the provider-independent chat contract to Gemini's GenerateContent API.
export function toGeminiContents(messages) {
  return messages.filter(msg => msg?.role === 'user' || msg?.role === 'assistant')
    .map(msg => ({ role: msg.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(msg.content ?? '') }] }));
}
export function prepareContents(messages) {
  const contents = toGeminiContents(messages);
  // A recently trimmed conversation may start with a model reply.
  while (contents[0]?.role === 'model') contents.shift();
  const merged = [];
  for (const turn of contents) {
    if (merged.at(-1)?.role === turn.role) merged.at(-1).parts.push(...turn.parts);
    else merged.push(turn);
  }
  return merged;
}
