"use client";

import { useMemo, useState } from "react";
import type { Experiment } from "@/data/schema";

import { useScrollReveal } from "@/lib/utils/useScrollReveal";
import { Fill } from "@/components/ui/Placeholder";
import { StatusChip } from "@/components/experiments/StatusChip";
import { TrackedLink } from "@/components/analytics/TrackedLink";

const ALL = "ALL";

/**
 * PLAN.md Phase 14 — filter the experiment table by status. Mirrors
 * ProjectArchive.tsx's category filter exactly: unfiltered list is
 * server-rendered so it works with JS disabled (e2e/smoke.spec.ts), the
 * filter is a progressive enhancement on top.
 */
export function StatusFilter({ experiments }: { experiments: Experiment[] }) {
  const statuses = useMemo(() => [...new Set(experiments.map((e) => e.status))], [experiments]);
  const [active, setActive] = useState<string>(ALL);
  const gridRef = useScrollReveal<HTMLUListElement>();

  const filtered = active === ALL ? experiments : experiments.filter((e) => e.status === active);

  return (
    <>
      <div role="group" aria-label="Filter by status" className="mt-10 flex flex-wrap gap-x-6">
        <button
          type="button"
          onClick={() => setActive(ALL)}
          aria-pressed={active === ALL}
          className="lab-tab font-mono text-xs tracking-widest"
        >
          ALL
        </button>
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActive(status)}
            aria-pressed={active === status}
            className="lab-tab font-mono text-xs tracking-widest"
          >
            {status}
          </button>
        ))}
      </div>

      <p className="label mt-6" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "EXPERIMENT" : "EXPERIMENTS"}
      </p>

      <ul ref={gridRef} className="mt-6 divide-y divide-border border-y border-border">
        {filtered.map((experiment) => (
          <li key={experiment.slug}>
            <TrackedLink
              href={`/experiments/${experiment.slug}`}
              data-cursor="view"
              event="experiment_open"
              eventProps={{ slug: experiment.slug }}
              className="group grid items-baseline gap-6 py-8 md:grid-cols-[1fr_2fr_auto]"
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="label">EXPERIMENT_{experiment.id}</span>
                <StatusChip status={experiment.status} />
              </div>
              <div>
                <h2 className="editorial-heading group-hover:text-accent">
                  <Fill value={experiment.title} />
                </h2>
                <p className="mt-3 text-sm text-text-muted">
                  <Fill value={experiment.summary} />
                </p>
              </div>
              <span className="text-sm text-accent">Explore →</span>
            </TrackedLink>
          </li>
        ))}
      </ul>
    </>
  );
}
