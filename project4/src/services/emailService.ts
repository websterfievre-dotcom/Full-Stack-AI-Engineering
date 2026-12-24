export async function sendTaskSummary(idToken: string): Promise<void> {
  const response = await fetch("/api/send-email", {
    method: "POST",
    headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.error === "string" ? error.error : "The email could not be sent.");
  }
}
