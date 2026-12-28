"use client";

import { useEffect, useRef, useState } from "react";
import { useLabStore } from "@/lib/store";
import { useBodyScrollLock } from "@/lib/utils/useBodyScrollLock";
import { analytics } from "@/lib/analytics/events";
import { cn } from "@/lib/utils/cn";
import { ChatWindow } from "./ChatWindow";
import type { AskStatus } from "./types";

/**
 * "Ask the Lab" (PLAN.md Phase 10, AI_SPEC.md §6). Mounted once (in the root layout) and controlled entirely through
 * `useLabStore`'s `aiOpen` flag, so the command palette and the
 * contact-adjacent entry point can both open it without mounting their own
 * copy — same reasoning as CommandPalette's global ⌘K listener.
 *
 * Built on native <dialog> for the same reason as CommandPalette: it gets
 * a real focus trap, Escape-to-close and top-layer stacking for free.
 */
export function AskTheLab() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const open = useLabStore((s) => s.aiOpen);
  const setOpen = useLabStore((s) => s.setAiOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [status, setStatus] = useState<AskStatus>("idle");
  const degraded = status === "offline" || status === "rate_limited";

  useBodyScrollLock(open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      // Must run after showModal(), not in ChatWindow's own effect: React
      // commits child effects before parent effects, and showModal() itself
      // moves focus (to the dialog or its first autofocusable descendant),
      // so focusing the input any earlier gets silently overridden.
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      setOpen(false);
      previouslyFocused.current?.focus();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [setOpen]);

  return (
    <>
      {ready && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            analytics.askLabOpen("widget");
          }}
          aria-label="Open Ask the Lab"
          data-tour="ask"
          data-cursor="interact"
          className="chat-launcher"
          aria-haspopup="dialog"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M5 17a9 9 0 1 1 4 3l-6 1z" />
            <path d="M8 10h8M8 14h5" />
          </svg>
          <span className="hidden md:inline">Ask the Lab</span>
        </button>
      )}

      <dialog
        ref={dialogRef}
        aria-label="Ask the Lab"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
        className="m-0 h-full max-h-full w-full max-w-full border-none bg-transparent p-0 open:flex backdrop:bg-bg/80 backdrop:backdrop-blur-sm md:items-end md:justify-end md:p-5"
      >
        <div className="flex h-full w-full max-w-xl flex-col border border-border-strong bg-surface-raised md:h-[min(740px,90dvh)] md:rounded-md">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="label">ASK THE LAB</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  {!degraded && (
                    <span className="ask-lab-status-pulse absolute inline-flex h-full w-full rounded-full bg-accent" />
                  )}
                  <span
                    className={cn(
                      "relative inline-flex h-1.5 w-1.5 rounded-full",
                      degraded ? "bg-building" : "bg-accent",
                    )}
                  />
                </span>
                <span className={cn("label", degraded ? "text-building" : "text-accent-dim")}>
                  {status === "offline"
                    ? "Offline"
                    : status === "rate_limited"
                      ? "Limited"
                      : "Online"}
                </span>
              </span>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close Ask the Lab"
                data-cursor="interact"
                className="flex h-11 w-11 items-center justify-center text-text-faint transition-colors duration-[var(--duration-fast)] hover:text-text"
              >
                ✕
              </button>
            </div>
          </div>

          {ready && (
            <ChatWindow open={open} inputRef={inputRef} status={status} setStatus={setStatus} />
          )}
        </div>
      </dialog>
    </>
  );
}
