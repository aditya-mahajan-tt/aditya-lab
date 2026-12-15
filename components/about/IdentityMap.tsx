"use client";

import { type ReactNode, useState } from "react";
import { about } from "@/data/about";
import { progressionIcons } from "@/components/icons/ProgressionIcons";
import { Fill } from "@/components/ui/Placeholder";
import Link from "next/link";
import { MiniIdentityHub } from "./MiniIdentityHub";
import type { SkillGroup } from "@/data/schema";

/**
 * Which capability groups each identity stage cross-links to — a
 * categorisation of content that already exists (data/about.ts,
 * data/skills.ts), not new information. Keyed by stage label.
 */
const STAGE_CAPABILITY: Record<string, Array<SkillGroup["id"]>> = {
  CURIOUS: ["THINK"],
  BUILDER: ["BUILD"],
  MARKETER: ["GROW"],
  "PRODUCT THINKER": ["THINK", "BUILD"],
  "AI EXPLORER": ["INTELLIGENCE"],
  "STILL EXPERIMENTING": ["GROW"],
};

export function IdentityMap({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <>
      <div className="grid items-center gap-6 lg:grid-cols-2">
        {children}
        <div className="mx-auto w-full max-w-[600px]">
          <MiniIdentityHub active={active} />
        </div>
      </div>
      <h2 className="sr-only">Identity progression</h2>
      <ol className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {about.progression.map((step, i) => {
          const Icon = progressionIcons[i];
          return (
            <li
              key={step.label}
              id={`identity-${i + 1}`}
              data-testid={`identity-stage-${i}`}
              tabIndex={0}
              className={`group scroll-mt-28 border-t py-6 target:border-accent ${active === i ? "border-accent" : "border-border-strong"}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <h3 className="font-mono text-sm tracking-widest">{step.label}</h3>
                {Icon && (
                  <Icon className="ml-auto h-5 w-5 text-text-muted group-hover:text-accent" />
                )}
              </div>
              <p className="mt-4 leading-relaxed text-text-muted">
                <Fill value={step.body} />
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5">
                {STAGE_CAPABILITY[step.label]?.map((tag) => (
                  <Link
                    key={tag}
                    className="inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-accent hover:underline"
                    href={`/systems?capability=${tag}#neural-heading`}
                  >
                    {tag} ↗
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
