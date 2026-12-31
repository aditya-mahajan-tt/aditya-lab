"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { askLabel } from "@/data/ask";
import { useLabStore } from "@/lib/store";
import { GravityDust } from "./GravityDust";
import { analytics } from "@/lib/analytics/events";

/** The "persistent contact-adjacent entry point" from AI_SPEC.md §6. */
export function OpenAskTheLabButton() {
  const setOpen = useLabStore((s) => s.setAiOpen);

  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={() => {
        setOpen(true);
        analytics.askLabOpen("contact");
      }}
      data-cursor="interact"
      className="mt-4 flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent transition-colors duration-[var(--duration-fast)] hover:text-accent-dim"
    >
      Open the full conversation →
    </button>
  );
}

// Keep a real destination while React loads, including when scripts are disabled.
export function AskLauncher() {
  const home = usePathname() === "/";
  const setOpen = useLabStore((s) => s.setAiOpen);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const label = (
    <>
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
      <span>{askLabel}</span>
      <span className="ask-gravity" aria-hidden="true">
        {home && ready && <GravityDust />}
      </span>
    </>
  );
  if (!ready) {
    return (
      <a href="/contact#ask-the-lab-heading" className="chat-launcher">
        {label}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        setOpen(true);
        analytics.askLabOpen("widget");
      }}
      aria-label={`Open ${askLabel}`}
      data-tour="ask"
      className="chat-launcher"
      aria-haspopup="dialog"
    >
      {label}
    </button>
  );
}
