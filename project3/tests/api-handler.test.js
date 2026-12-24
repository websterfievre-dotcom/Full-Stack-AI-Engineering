import { it, expect, vi, afterEach } from 'vitest';
import handler from '../api/chat.js';
const body={characterId:'yoda',messages:[{role:'user',content:'Hello'}]};
function response() {
  const res={code:0,body:null,headers:{}};
  res.setHeader=(name,value)=>{res.headers[name]=value};
  res.status=code=>{res.code=code;return res};
  res.json=value=>{res.body=value;return res};
  return res;
}
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs()});
it('validates without calling the provider',async()=>{
  const fetchMock=vi.fn();vi.stubGlobal('fetch',fetchMock);const res=response();
  await handler({method:'POST',body:{...body,characterId:'wrong'}},res);
  expect(res.code).toBe(400);expect(fetchMock).not.toHaveBeenCalled();
});
it('requires a server key',async()=>{
  vi.stubEnv('GEMINI_API_KEY','');const res=response();
  await handler({method:'POST',body},res);expect(res.code).toBe(503);
});
it('calls Gemini server-side and parses usage',async()=>{
  vi.stubEnv('GEMINI_API_KEY','fake-test-key');vi.stubEnv('GEMINI_MODEL','gemini-3.5-flash-lite');
  const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'Hello, Padawan.'}]},finishReason:'STOP'}],usageMetadata:{promptTokenCount:10,candidatesTokenCount:5}})});
  vi.stubGlobal('fetch',fetchMock);const res=response();
  await handler({method:'POST',body:{...body,system:'EVIL',max_tokens:999999}},res);
  expect(res.code).toBe(200);expect(res.body.content[0].text).toBe('Hello, Padawan.');
  expect(res.body.usage).toEqual({input_tokens:10,output_tokens:5,estimated:false});
  const [url,options]=fetchMock.mock.calls[0];expect(url).toContain('gemini-3.5-flash-lite:generateContent');
  expect(options.headers['x-goog-api-key']).toBe('fake-test-key');
  const sent=JSON.parse(options.body);
  expect(sent.systemInstruction.parts[0].text).toContain('Yoda');
  expect(sent.systemInstruction.parts[0].text).not.toContain('EVIL');
  expect(sent.generationConfig.maxOutputTokens).toBe(400);
  expect(JSON.stringify(res.body)).not.toContain('fake-test-key');
});
it('handles provider rate limit and hides upstream errors',async()=>{
  vi.stubEnv('GEMINI_API_KEY','fake-test-key');
  const fake=vi.fn().mockResolvedValueOnce({ok:false,status:429}).mockResolvedValueOnce({ok:false,status:403});
  vi.stubGlobal('fetch',fake);
  const first=response(),second=response();
  await handler({method:'POST',body},first);expect(first.code).toBe(429);
  await handler({method:'POST',body},second);expect(second.code).toBe(502);
  expect(JSON.stringify(second.body)).not.toContain('fake-test-key');
});
it('rejects GET requests',async()=>{const res=response();await handler({method:'GET'},res);expect(res.code).toBe(405)});
