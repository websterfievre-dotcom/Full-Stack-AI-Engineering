import { describe, it, expect, vi } from "vitest";
import { handleSummary, type EmailDependencies } from "../server/emailHandler";
function fixture() {
  const deps: EmailDependencies = {
    authenticate: vi.fn(async () => ({uid:"owner",email:"owner@example.test",email_verified:true})),
    loadTasks: vi.fn(async () => [{title:"Write test",description:"Unit test",completed:false}]),
    reserveQuota: vi.fn(async () => true),
    send: vi.fn(async () => {}),
  };
  return deps;
}
describe("authenticated task email",()=>{
  it("rejects requests without authentication",async()=>{
    const deps=fixture();expect((await handleSummary("POST",undefined,deps)).status).toBe(401);expect(deps.send).not.toHaveBeenCalled();
  });
  it("rejects invalid tokens",async()=>{
    const deps=fixture();deps.authenticate=vi.fn(async()=>{throw new Error("invalid")});
    expect((await handleSummary("POST","Bearer invalid",deps)).status).toBe(401);
    expect(deps.loadTasks).not.toHaveBeenCalled();
  });
  it("rejects unverified addresses",async()=>{
    const deps=fixture();deps.authenticate=vi.fn(async()=>({uid:"x",email:"unverified@example.test",email_verified:false}));
    expect((await handleSummary("POST","Bearer token",deps)).status).toBe(403);
    expect(deps.send).not.toHaveBeenCalled();
  });
  it("queries only the verified UID and sends to its verified email",async()=>{
    const deps=fixture();expect((await handleSummary("POST","Bearer token",deps)).status).toBe(200);
    expect(deps.authenticate).toHaveBeenCalledWith("token");
    expect(deps.loadTasks).toHaveBeenCalledWith("owner");
    expect(deps.send).toHaveBeenCalledWith("owner@example.test","Your task summary",expect.stringContaining("Write test"));
  });
  it("respects quota",async()=>{
    const deps=fixture();deps.reserveQuota=vi.fn(async()=>false);
    expect((await handleSummary("POST","Bearer token",deps)).status).toBe(429);
    expect(deps.send).not.toHaveBeenCalled();
  });
  it("handles SES failure without leaking error",async()=>{
    const deps=fixture();deps.send=vi.fn(async()=>{throw new Error("secret")});
    const result=await handleSummary("POST","Bearer token",deps);
    expect(result.status).toBe(502);expect(JSON.stringify(result.body)).not.toContain("secret");
  });
  it("rejects other methods",async()=>expect((await handleSummary("GET",undefined,fixture())).status).toBe(405));
});
