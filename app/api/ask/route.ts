import { NextRequest, NextResponse } from "next/server";
import { getKnowledge, selectKnowledge } from "@/lib/ai/knowledge";
import { buildSystemPrompt, REFUSAL_STRING } from "@/lib/ai/system-prompt";
import {
  AskRequestSchema,
  FRIENDLY_REDIRECT,
  findUngrounded,
  isPromptInjection,
  sanitizeAnswer,
} from "@/lib/ai/guardrails";
import { contact, instantAnswer, resume } from "@/data/ask";
import { signTurn, trustedHistory } from "@/lib/ai/history";
import { checkRateLimit, getClientIp } from "@/lib/ai/rate-limit";
import { recordSpend, spendCapExceeded } from "@/lib/ai/spend-cap";
import { getCached, setCached } from "@/lib/ai/cache";
import { callGroq, type ChatMessage } from "@/lib/ai/groq-client";
import { stripUnknownInternalPaths, suggestLinks } from "@/lib/ai/link-suggestions";
import { logQuestion } from "@/lib/ai/log";
import { isInjectionByClassifier } from "@/lib/ai/prompt-guard";

/**
 * "Ask the Lab" (AI_SPEC.md, PLAN.md Phase 10). Server-route-only access to
 * the AI provider — no key ever reaches the browser (ARCHITECTURE.md §7).
 *
 * Deliberately buffers the full model response and runs the grounding
 * check (guardrails.ts) BEFORE it ever reaches the client, rather than
 * forwarding a live token stream. AI_SPEC.md §6 asks for streaming, but its
 * own §4 output guardrail can only run on a complete answer — letting
 * ungrounded tokens paint the screen for even a moment, then retracting
 * them, is a worse failure than a slightly less "live" feel. CLAUDE.md §3's
 * "never invent personal facts" outranks the streaming request; the client
 * still shows a "thinking" state for the wait, and Groq is fast enough
 * (its whole appeal) that the difference is marginal in practice.
 */
export const runtime = "nodejs";

const privateTopic =
  /\b(salar(?:y|ies)|compensation|ctc|visa|immigration|notice period|availability|personal (?:phone|address)|references?)\b|\b(?:earliest|potential|possible) start date\b|\b(?:can|could|would|will) (?:he|aditya|you) (?:start|join)\b|\b(?:he|aditya) available\b/i;

function navigation(question: string) {
  const q = question
    .toLowerCase()
    .replace(/[?.!]+$/, "")
    .trim();
  if (
    /^(?:(?:can i |could i |where can i )?(?:get|see|view|download|find|show|send|share)(?: me)? )?(?:(?:his|aditya['’]s|the|your) )?(?:resume|résumé|cv)(?: link)?$/.test(
      q,
    )
  ) {
    return { message: "You can view or download Aditya’s résumé here.", links: [resume] };
  }
  if (
    /^(?:(?:how (?:can|do) i )?(?:reach|contact|email|get in touch with)(?: him| aditya)?|(?:what is |what['’]s )?(?:his|aditya['’]s) (?:email(?: address)?|linkedin|github|contact details))$/.test(
      q,
    )
  ) {
    return {
      message: "Aditya’s email and social profiles are on the contact page.",
      links: [contact],
    };
  }
}

function answerLinks(answer: string, question: string) {
  const links = suggestLinks(answer, question);
  if (links.length) return links;
  if (/\b(resume|cv)\b|résumé/i.test(question)) return [resume];
  if (/\b(contact|email|linkedin|github)\b/i.test(question)) return [contact];
  if (
    /\b(education|study|studied|college|university|degree|school|background|skills)\b/i.test(
      question,
    )
  ) {
    return [{ label: "About Aditya", href: "/about" }];
  }
  return [];
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  const parsed = AskRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ status: "invalid" }, { status: 400 });
  const { question, history } = parsed.data;
  const key = process.env.AI_PROVIDER_API_KEY;
  const local = instantAnswer(question) ?? navigation(question);
  if (local) return NextResponse.json({ status: "answered", ...local });

  function redirect(message: string) {
    logQuestion({ question, outcome: "blocked", latencyMs: Date.now() - start });
    return NextResponse.json({ status: "redirected", message, links: [contact] });
  }

  if (isPromptInjection(question)) return redirect(FRIENDLY_REDIRECT);
  if (privateTopic.test(question)) return redirect("Please ask Aditya directly about that.");

  const useCache = history.length === 0;
  function reply(message: string, cached = false) {
    const refused = message === REFUSAL_STRING;
    return NextResponse.json({
      status: "answered",
      message,
      cached,
      links: refused
        ? [{ label: "Browse the work", href: "/work" }, contact]
        : answerLinks(message, question),
      ...(key && !refused ? { signature: signTurn(question, message, key) } : {}),
    });
  }

  const cached = useCache ? getCached(question) : null;
  if (cached) {
    logQuestion({ question, outcome: "cached", latencyMs: Date.now() - start });
    return reply(cached, true);
  }

  if (!key || spendCapExceeded()) {
    logQuestion({ question, outcome: "offline", latencyMs: Date.now() - start });
    return NextResponse.json({ status: "offline" });
  }
  if (!checkRateLimit(getClientIp(req.headers)).allowed) {
    logQuestion({ question, outcome: "rate_limited", latencyMs: Date.now() - start });
    return NextResponse.json({ status: "rate_limited" }, { status: 429 });
  }
  if (await isInjectionByClassifier(question)) return redirect(FRIENDLY_REDIRECT);

  const cleanHistory = trustedHistory(history, key);
  const context = cleanHistory.slice(-2).map((h) => h.content);
  const knowledge = selectKnowledge(question, context);
  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt(knowledge.text) },
    ...cleanHistory.map(({ role, content }) => ({ role, content })),
    { role: "user", content: question },
  ];

  try {
    const result = await callGroq(messages, start + 10_000);
    const answer = stripUnknownInternalPaths(sanitizeAnswer(result.text));
    const ungrounded = findUngrounded(answer, getKnowledge().text, knowledge.metricEvidence);
    // A model refusal is still a refusal when a curly quote or a suggestion
    // follows it. Never turn a transient miss into a day-long cache entry.
    const refused =
      !/\p{L}/u.test(answer) ||
      answer.length > 1200 ||
      ungrounded.length > 0 ||
      /\bi (?:don['’]t|do not) have that in aditya['’]s portfolio|primary reference|portfolio knowledge/i.test(
        answer,
      );
    recordSpend(result.totalTokens);
    if (!refused && useCache) setCached(question, answer);
    logQuestion({
      question,
      outcome: refused ? "refused" : "answered",
      latencyMs: Date.now() - start,
      totalTokens: result.totalTokens,
      model: result.model,
      failedOver: result.failedOver,
      sections: knowledge.ids,
      ungrounded,
    });
    return reply(refused ? REFUSAL_STRING : answer);
  } catch (err) {
    console.error("[ask-the-lab] Groq call failed:", err);
    logQuestion({ question, outcome: "offline", latencyMs: Date.now() - start });
    return NextResponse.json({ status: "offline" });
  }
}
