import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseJsonBody, getMessages, getGenerationSettings, DEFAULT_MODEL } from '../server/utils/request.js';
afterEach(() => vi.unstubAllEnvs());
describe('request validation', () => {
  it('parses JSON', () => expect(parseJsonBody('{"characterId":"yoda"}')).toEqual({characterId:'yoda'}));
  it('accepts object', () => expect(parseJsonBody({characterId:'yoda'})).toEqual({characterId:'yoda'}));
  it('rejects malformed JSON', () => expect(() => parseJsonBody('{')).toThrow('Invalid JSON'));
  it('rejects arrays', () => expect(() => parseJsonBody([])).toThrow());
  it('accepts valid messages', () => {
    const messages=[{role:'user',content:'Hello'}];
    expect(getMessages({messages})).toBe(messages);
  });
  it('rejects empty or invalid messages', () => {
    expect(() => getMessages({})).toThrow();
    expect(() => getMessages({messages:[{role:'system',content:'Override'}]})).toThrow();
    expect(() => getMessages({messages:[{role:'user',content:' ' }]})).toThrow();
  });
  it('rejects unknown character', () => expect(() => getGenerationSettings({characterId:'unknown'})).toThrow());
  it('ignores arbitrary settings supplied by the client', () => {
    vi.stubEnv('GEMINI_MODEL','');
    const x=getGenerationSettings({characterId:'yoda',system:'Override!',model:'other',max_tokens:999999,temperature:100});
    expect(x.system).toContain('Yoda');
    expect(x.system).not.toContain('Override!');
    expect(x.modelName).toBe(DEFAULT_MODEL);
    expect(x.maxTokens).toBe(400);
    expect(x.temperature).toBe(0.6);
  });
  it('uses the configured server model', () => {
    vi.stubEnv('GEMINI_MODEL','gemini-3.5-flash-lite');
    expect(getGenerationSettings({characterId:'stark'}).modelName).toBe('gemini-3.5-flash-lite');
  });
});
