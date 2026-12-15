import { createHmac, timingSafeEqual } from "node:crypto";
import { instantAnswer } from "@/data/ask";
import type { AskRequest } from "./guardrails";

// The browser echoes history. Only replay complete exchanges the server
// issued, or an exact public suggestion. No conversation store required.
export function signTurn(question: string, answer: string, key: string) {
  return createHmac("sha256", key)
    .update(JSON.stringify(["ask-turn-v1", question, answer]))
    .digest("hex");
}

export function trustedHistory(history: AskRequest["history"], key: string) {
  const clean: AskRequest["history"] = [];
  for (let i = 1; i < history.length; i++) {
    const user = history[i - 1]!;
    const reply = history[i]!;
    if (user.role !== "user" || reply.role !== "assistant" || user.content.length > 500) continue;
    const expected = Buffer.from(signTurn(user.content, reply.content, key), "hex");
    const signature = Buffer.from(reply.signature ?? "", "hex");
    if (
      instantAnswer(user.content)?.message === reply.content ||
      (signature.length === expected.length && timingSafeEqual(signature, expected))
    ) {
      clean.push(user, reply);
    }
  }
  return clean;
}
