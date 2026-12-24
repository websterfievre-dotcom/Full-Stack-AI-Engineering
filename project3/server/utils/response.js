/*
 * response.js — Response shape compatible with src/engine/normalizer.js
 *
 * Regardless of which AI provider responds behind the scenes, we always return
 * the same shape so the frontend does not need to change if, in the future,
 * Gemini is replaced by another provider.
 */
export function createChatResponse({ text, payload, metadata, finishReason }) {
  return {
    id: `msg_gemini_${Date.now()}`,
    type: "message",
    role: "assistant",
    content: [
      {
        type: "text",
        text,
      },
    ],
    stop_reason: finishReason === "MAX_TOKENS" ? "max_tokens" : "end_turn",
    usage: {
      input_tokens: metadata?.promptTokenCount ?? estimateTokens(JSON.stringify(payload)),
      output_tokens: metadata?.candidatesTokenCount ?? estimateTokens(text),
      estimated: metadata?.promptTokenCount == null || metadata?.candidatesTokenCount == null,
    },
  };
}

function estimateTokens(text) {
  return Math.max(1, Math.ceil(String(text).length / 4));
}
