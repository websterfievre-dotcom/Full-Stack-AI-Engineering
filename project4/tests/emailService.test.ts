import { afterEach, it, expect, vi } from "vitest";
import { sendTaskSummary } from "../src/services/emailService";
afterEach(()=>vi.unstubAllGlobals());
it("sends token only; never a recipient or arbitrary message",async()=>{
 const mock=vi.fn(async()=>({ok:true}));vi.stubGlobal("fetch",mock);
 await sendTaskSummary("test-token");
 expect(mock).toHaveBeenCalledWith("/api/send-email",expect.objectContaining({
   headers:{Authorization:"Bearer test-token","Content-Type":"application/json"},
   body:"{}",
 }));
});
it("shows controlled error on failed function",async()=>{
 vi.stubGlobal("fetch",vi.fn(async()=>({ok:false,json:async()=>({error:"SES unavailable"})})));
 await expect(sendTaskSummary("test-token")).rejects.toThrow("SES unavailable");
});
