"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { skillGroups } from "@/data/skills";
import { projectHref } from "@/data/queries";
import { Fill } from "@/components/ui/Placeholder";
import { Instrument } from "@/components/cosmos/Instrument";
import { cn } from "@/lib/utils/cn";

import { capabilityProjects } from "@/data/capabilities";
export function NeuralCore() {
  // The hero's 5 orbit-body capability nodes each link here with their own
  // `?capability=` (data/queries.ts's getHeroBodies) so clicking THINK vs.
  // GROW actually lands on a different pre-selected group instead of all 5
  // opening the same default (Diagnostic Report §03). Falls back to the
  // first group for any visitor who arrives without the param.
  const searchParams = useSearchParams();
  const requestedCapability = searchParams.get("capability");
  const initialActive = skillGroups.some((g) => g.id === requestedCapability)
    ? (requestedCapability as string)
    : (skillGroups[0]?.id ?? "THINK");

  const [active, setActive] = useState<string>(initialActive);
  const activeGroup = skillGroups.find((g) => g.id === active);
  const relatedProjects = capabilityProjects(active);
  return (
    <div className="grid items-center gap-6 lg:grid-cols-2">
      <div className="relative mx-auto w-full max-w-[540px]">
        <Instrument subject="neural-core" still />
        <svg
          viewBox="0 0 600 440"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full"
        >
          {skillGroups.map((g, i) => {
            const a = (2 * Math.PI * i) / skillGroups.length - Math.PI / 2;
            const x = Math.round(300 + 207 * Math.cos(a)),
              y = Math.round(222 + 189 * Math.sin(a));
            const lit = active === g.id;
            return (
              <g key={g.id}>
                <path
                  d={`M300 220 L${x} ${y}`}
                  stroke={lit ? "var(--color-accent)" : "var(--color-border-strong)"}
                  strokeWidth={lit ? 2 : 1}
                  strokeDasharray={lit ? undefined : "2 6"}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={lit ? 9 : 6}
                  className={lit ? "signal-glow" : ""}
                  fill={lit ? "var(--color-accent)" : "var(--color-text)"}
                />
                <text
                  x={x}
                  y={y + 32}
                  fill={lit ? "var(--color-accent)" : "var(--color-text)"}
                  stroke="var(--color-bg)"
                  strokeWidth={6}
                  paintOrder="stroke"
                  textAnchor="middle"
                  className="font-mono text-[17px]"
                >
                  {g.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div>
        <p className="prose-lab text-[length:var(--text-lg)] text-text-muted">
          How the five capability groups connect to real work.
        </p>
        <div role="group" aria-label="Select a capability" className="mt-8 flex flex-wrap gap-2">
          {skillGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setActive(group.id)}
              aria-pressed={active === group.id}
              className={cn(
                "min-h-11 rounded-sm border px-3 font-mono text-xs uppercase tracking-widest transition-colors duration-[var(--duration-fast)]",
                active === group.id
                  ? "border-accent text-accent"
                  : "border-border text-text-muted hover:border-border-strong hover:text-text",
              )}
            >
              {group.id}
            </button>
          ))}
        </div>

        {activeGroup && (
          <div aria-live="polite" className="mt-6 min-h-40">
            <p className="text-sm text-text-muted">
              <Fill value={activeGroup.description} />
            </p>
            {relatedProjects.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {relatedProjects.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={projectHref(p)}
                      className="label inline-flex min-h-11 items-center text-accent transition-colors duration-[var(--duration-fast)] hover:text-accent-dim"
                    >
                      <Fill value={p.title} /> →
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="label mt-4 text-text-faint">No linked project yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
