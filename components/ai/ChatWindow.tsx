"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { instantAnswer } from "@/data/ask";
import { useLabStore } from "@/lib/store";
import { REFUSAL_STRING } from "@/lib/ai/system-prompt";
import { analytics } from "@/lib/analytics/events";
import { cn } from "@/lib/utils/cn";
import { MessageList } from "./MessageList";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { useVoiceInput } from "./useVoiceInput";
import type { AskStatus, ChatMessage } from "./types";

type AskApiResponse =
  | {
      status: "answered" | "redirected";
      message: string;
      signature?: string;
      links?: { label: string; href: string }[];
      cached?: boolean;
    }
  | { status: "invalid" }
  | { status: "rate_limited" }
  | { status: "offline" };

const MANUAL_LINKS = [
  { label: "Work", href: "/work" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function ChatWindow({
  open,
  inputRef,
  status,
  setStatus,
}: {
  open: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  status: AskStatus;
  setStatus: (status: AskStatus) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [value, setValue] = useState("");
  const [canSpeak, setCanSpeak] = useState(false);
  const close = useLabStore((state) => state.setAiOpen);
  const scrollRef = useRef<HTMLDivElement>(null);

  // A transcript lands in the input for the visitor to read, never straight
  // into a question. Speech recognition mishears names — the whole reason
  // lib/ai/transcription-vocabulary.ts exists — and answering a question
  // someone did not ask is worse than making them glance at it first.
  const voice = useVoiceInput((text) => {
    setValue(text.slice(0, 500));
    inputRef.current?.focus();
  }, open);

  // Asked once per opening rather than at mount: most visitors never open
  // the assistant, and this should not cost them a request.
  useEffect(() => {
    if (!open || canSpeak) return;
    let cancelled = false;
    void fetch("/api/speak")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => {
        if (!cancelled) setCanSpeak(!!d.enabled);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, canSpeak]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, status]);

  async function submit(question: string) {
    const trimmed = question.trim();
    if (!trimmed || trimmed.length > 500 || status === "pending") return;

    voice.discard();
    const local = instantAnswer(trimmed);
    if (local) {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: trimmed, timestamp: Date.now() },
        { role: "assistant", content: local.message, links: local.links, timestamp: Date.now() },
      ]);
      setValue("");
      setStatus("idle");
      inputRef.current?.focus();
      analytics.askLabQuestion(false);
      return;
    }

    // Only send complete question/answer pairs. An offline attempt, redirect
    // or refusal must not influence the next question or displace good history.
    const history = messages
      .flatMap((m, index) => {
        const user = messages[index - 1];
        if (
          user?.role !== "user" ||
          m.role !== "assistant" ||
          (!m.signature && !instantAnswer(user.content))
        )
          return [];
        return [
          { role: user.role, content: user.content },
          { role: m.role, content: m.content, signature: m.signature },
        ];
      })
      .slice(-4);
    setMessages((prev) => [...prev, { role: "user", content: trimmed, timestamp: Date.now() }]);
    setValue("");
    setStatus("pending");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, history }),
      });
      const data = (await res.json()) as AskApiResponse;

      if (data.status === "answered" || data.status === "redirected") {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.message,
            links: data.links,
            signature: data.signature,
            timestamp: Date.now(),
          },
        ]);
        setStatus("idle");
        if (data.status === "answered") analytics.askLabQuestion(data.message === REFUSAL_STRING);
        return;
      }

      if (data.status === "rate_limited") {
        setStatus("rate_limited");
        return;
      }

      setStatus("offline");
    } catch {
      setStatus("offline");
    } finally {
      clearTimeout(timer);
    }
  }

  const showSuggestions = value.trim().length === 0 && status !== "pending";

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) close(false);
      }}
    >
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        <MessageList
          messages={messages}
          pending={status === "pending"}
          canSpeak={open && canSpeak}
          onSpeakUnavailable={() => setCanSpeak(false)}
        />

        {(status === "offline" || status === "rate_limited") && (
          <div role="alert" className="mt-3 flex gap-3">
            <span className="shrink-0 pt-0.5 font-mono text-xs uppercase tracking-widest text-building">
              SYS &gt;
            </span>
            <div className="min-w-0 flex-1 border-l-2 border-building pl-3">
              <p className="font-mono text-xs uppercase tracking-widest text-building">
                {status === "offline" ? "AI Core Offline" : "Rate Limit Reached"}
              </p>
              <p className="mt-1.5 text-sm text-text-muted">
                {status === "offline"
                  ? "Explore the Lab manually."
                  : "Try again later or choose a suggested question."}
              </p>
              <ul className="mt-2 flex flex-wrap gap-4">
                {MANUAL_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="font-mono text-xs uppercase tracking-widest text-accent hover:text-accent-dim"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {showSuggestions &&
          (messages.length === 0 ? (
            <SuggestedQuestions onSelect={submit} />
          ) : (
            <details key={messages.length} className="mt-3">
              <summary className="cursor-pointer py-2 text-sm text-accent">
                Suggested questions
              </summary>
              <SuggestedQuestions onSelect={submit} />
            </details>
          ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit(value);
        }}
        className="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <label htmlFor="ask-the-lab-input" className="sr-only">
          Ask the Lab a question
        </label>
        <div className="flex items-end gap-2">
          <span aria-hidden="true" className="pb-2 font-mono text-sm text-accent-dim">
            &gt;
          </span>
          <textarea
            id="ask-the-lab-input"
            ref={inputRef}
            rows={1}
            maxLength={500}
            value={value}
            placeholder="What do you want to know?"
            onChange={(e) => {
              voice.discard();
              setValue(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void submit(value);
              }
            }}
            className="max-h-32 min-w-0 flex-1 resize-none bg-transparent text-sm text-text placeholder:text-text-faint focus-visible:outline-accent"
          />
          {voice.state !== "unsupported" && (
            <button
              type="button"
              onClick={voice.toggle}
              disabled={voice.state === "transcribing" || status === "pending"}
              aria-pressed={voice.state === "recording"}
              aria-label={voice.state === "recording" ? "Stop recording" : "Ask by voice"}
              data-cursor="interact"
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border text-text-muted transition-colors duration-[var(--duration-fast)] disabled:opacity-40",
                voice.state === "recording"
                  ? "border-accent text-accent"
                  : "border-border hover:border-border-strong hover:text-text",
              )}
            >
              {voice.state === "recording" ? (
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="ask-lab-status-pulse absolute inline-flex h-full w-full rounded-full bg-accent" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
              ) : voice.state === "transcribing" ? (
                <span className="font-mono text-xs" aria-hidden="true">
                  ...
                </span>
              ) : (
                // Drawn rather than an emoji: every other control in this
                // dialog is a monochrome glyph (>,, x), and a full-colour
                // emoji mic was the one element that read as borrowed
                // chrome rather than part of the Lab. currentColor so it
                // inherits the same hover and recording states as its border.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="h-4 w-4"
                >
                  <rect x="9" y="3" width="6" height="11" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0" />
                  <path d="M12 18v3" />
                </svg>
              )}
            </button>
          )}

          <button
            type="submit"
            disabled={value.trim().length === 0 || status === "pending"}
            aria-label="Send question"
            data-cursor="interact"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-border text-text-muted transition-colors duration-[var(--duration-fast)] hover:border-border-strong hover:text-text disabled:opacity-40"
          >
            ↵
          </button>
        </div>

        <div className="mt-1 flex items-center justify-between gap-3">
          <span aria-live="polite" className="min-w-0 truncate font-mono text-xs text-text-faint">
            {voice.state === "recording"
              ? "Recording — press again to stop."
              : voice.state === "transcribing"
                ? "Transcribing..."
                : (voice.message ?? "")}
          </span>
          <span className="shrink-0 font-mono text-xs tabular-nums text-text-faint">
            {value.length} / 500
          </span>
        </div>

        <p className="mt-2 text-xs text-text-faint">
          Lab assistant. Answers come only from Aditya&rsquo;s written portfolio.
        </p>
        <p className="mt-1 text-xs text-text-faint">
          Questions, recent replies and voice recordings may go to the AI provider. Leave out private
          details.
        </p>
      </form>
    </div>
  );
}
