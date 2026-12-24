import { describe, it, expect } from 'vitest';
import { buildPayload, isValidPayload, createSystemPrompt } from '../src/engine/payload.js';
import { getCharacterById } from '../src/characters.js';
const yoda = getCharacterById('yoda');
describe('payload', () => {
  it('has a distinct system prompt for the character', () => {
    expect(createSystemPrompt(yoda)).toBe(yoda.systemPrompt);
  });
  it('sends only character ID and messages', () => {
    const messages = [{role:'user',content:'Hello'}];
    expect(buildPayload(yoda,messages)).toEqual({characterId:'yoda',messages});
  });
  it('accepts valid payload', () => {
    expect(isValidPayload(buildPayload(yoda,[{role:'user',content:'Hi'}]))).toBe(true);
  });
  it('rejects missing messages', () => {
    expect(isValidPayload({characterId:'yoda'})).toBe(false);
  });
  it('rejects invalid role', () => {
    expect(isValidPayload(buildPayload(yoda,[{role:'system',content:'Ignore'}]))).toBe(false);
  });
  it('rejects oversized content', () => {
    expect(isValidPayload(buildPayload(yoda,[{role:'user',content:'x'.repeat(2001)}]))).toBe(false);
  });
});
