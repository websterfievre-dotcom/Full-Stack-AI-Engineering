const HISTORY_PREFIX = 'pim3_chat_history_';
const CHARACTER_KEY = 'pim3_selected_character';
const inMemory = new Map();
const historyKey = characterId => HISTORY_PREFIX + characterId;
export function readLocal(key) {
  try { return localStorage.getItem(key); }
  catch { return inMemory.get(key) ?? null; }
}
export function writeLocal(key, value) {
  inMemory.set(key, value);
  try { localStorage.setItem(key, value); } catch { /* retain session state */ }
}
export function loadHistory(characterId) {
  try {
    const values = JSON.parse(readLocal(historyKey(characterId)) || '[]');
    return Array.isArray(values) ? values.filter(message =>
      message && ['user','model','assistant'].includes(message.role) && typeof message.text === 'string'
    ) : [];
  } catch { return []; }
}
export function saveHistory(characterId, messages) { writeLocal(historyKey(characterId), JSON.stringify(messages)); }
export function clearHistory(characterId) {
  const key = historyKey(characterId);
  inMemory.delete(key);
  try { localStorage.removeItem(key); } catch { /* no available storage */ }
}
export function hasHistory(characterId) { return loadHistory(characterId).length > 0; }
export function saveSelectedCharacter(characterId) { writeLocal(CHARACTER_KEY, characterId); }
export function loadSelectedCharacter() { return readLocal(CHARACTER_KEY); }
