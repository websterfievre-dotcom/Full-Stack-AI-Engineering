export interface AuthenticatedAccount {
  uid: string;
  email?: string;
  email_verified?: boolean;
}
export interface SummaryTask { title: string; description?: string; completed: boolean }
export interface EmailDependencies {
  authenticate: (token: string) => Promise<AuthenticatedAccount>;
  loadTasks: (uid: string) => Promise<SummaryTask[]>;
  reserveQuota: (uid: string) => Promise<boolean>;
  send: (to: string, subject: string, message: string) => Promise<void>;
}
export async function handleSummary(method: string | undefined, authorization: string | undefined, deps: EmailDependencies) {
  if (method !== "POST") return { status: 405, body: { error: "Method not allowed" } };
  const bearer = authorization?.match(/^Bearer (\S+)$/i);
  if (!bearer) return { status: 401, body: { error: "Sign in first." } };
  let account: AuthenticatedAccount;
  try { account = await deps.authenticate(bearer[1]); }
  catch { return { status: 401, body: { error: "Session invalid or expired." } }; }
  if (!account.email || !account.email_verified) {
    return { status: 403, body: { error: "Verify your email address before requesting a summary." } };
  }
  try {
    if (!await deps.reserveQuota(account.uid)) return { status: 429, body: { error: "Email limit reached. Try later." } };
    const tasks = await deps.loadTasks(account.uid);
    const summary = tasks.map(t => `- [${t.completed ? "x" : " "}] ${t.title}${t.description ? "\n  " + t.description : ""}`).join("\n");
    if (summary.length > 250000) return { status: 413, body: { error: "Too many tasks for a single email." } };
    await deps.send(account.email, "Your task summary", `Here is your task summary:\n\n${summary || "You do not have any tasks yet."}`);
    return { status: 200, body: { success: true } };
  } catch {
    return { status: 502, body: { error: "The email could not be sent. Check SES and Firebase configuration." } };
  }
}
