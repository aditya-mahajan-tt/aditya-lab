"use client";

import { useState } from "react";
import { about, storyLinks } from "@/data/about";
import { progressionIcons } from "@/components/icons/ProgressionIcons";
import { Fill } from "@/components/ui/Placeholder";
import Link from "next/link";
import { MiniIdentityHub } from "./MiniIdentityHub";

/** The numbered planet sits beside the six decisions its markers point to. */
export function IdentityMap() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="mt-6 grid gap-x-12 gap-y-6 lg:grid-cols-[2fr_3fr]">
      <div className="mx-auto w-full max-w-[600px] lg:sticky lg:top-40 lg:self-start">
        <MiniIdentityHub active={active} />
      </div>
      <ol className="grid gap-x-10 sm:grid-cols-2">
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
                <h3 className="text-[length:var(--text-lg)]">{step.label}</h3>
                {Icon && (
                  <Icon className="ml-auto h-5 w-5 text-text-muted group-hover:text-accent" />
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                <Fill value={step.body} />
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5">
                {storyLinks[i] && (
                  <Link
                    className="inline-flex min-h-11 items-center text-sm text-accent hover:underline"
                    href={storyLinks[i].href}
                  >
                    {storyLinks[i].label} ↗
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
