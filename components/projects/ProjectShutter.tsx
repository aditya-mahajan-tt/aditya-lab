"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/data/schema";
import { projectHref } from "@/data/queries";
import { isPlaceholder } from "@/data/schema";
import { Fill } from "@/components/ui/Placeholder";
import { useMagnetic } from "@/lib/utils/useMagnetic";
import { analytics } from "@/lib/analytics/events";
import { duration, prefersReducedMotion } from "@/animations/tokens";

/**
 * Stage k of n on a rising staircase, in the trace's 100×88 viewBox. Each
 * stage owns an equal column with its node at the column's left edge, so the
 * label beneath can wrap inside the column instead of colliding.
 */
const stagePoints = (n: number) =>
  Array.from({ length: n }, (_, k) => ({
    x: (k * 100) / n,
    y: n === 1 ? 80 : 80 - (k * 72) / (n - 1),
  }));

function stairsPath(n: number): string {
  if (n === 0) return "M0 60 L100 60"; // no process: a flat line
  const p = stagePoints(n);
  const d = p.map((b, k) => {
    const a = p[k - 1];
    return a ? `L${a.x + (b.x - a.x) * 0.72} ${a.y} L${b.x} ${b.y}` : `M${b.x} ${b.y}`;
  });
  return `${d.join(" ")} L100 ${p[n - 1]?.y ?? 80}`; // last stage runs flat to the edge
}

/**
 * Homepage "Selected projects": four strips share one row. One is open; the
 * rest fold to a spine (ID, name, a ghost of the process trace). Opening a
 * strip draws its process as a rising trace whose stage nodes light as the
 * line reaches them. All motion is CSS keyed off data-active (globals.css,
 * "PROJECT SHUTTER"), so with JS off the first strip is open and every strip
 * is still a plain link.
 *
 * Mouse hover and keyboard focus open a strip; click then navigates. On touch
 * the first tap opens, the second navigates.
 */
export function ProjectShutter({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const [fromId, setFromId] = useState(projects[0]?.id ?? "");

  const open = (i: number) => {
    if (i === active) return;
    setFromId(projects[active]?.id ?? "");
    setActive(i);
  };

  return (
    <ul className="shutter mt-10">
      {projects.map((project, i) => (
        <li key={project.slug} className="shutter-item" data-active={i === active}>
          <Strip project={project} isOpen={i === active} fromId={fromId} onOpen={() => open(i)} />
        </li>
      ))}
    </ul>
  );
}

function Strip({
  project,
  isOpen,
  fromId,
  onOpen,
}: {
  project: Project;
  isOpen: boolean;
  fromId: string;
  onOpen: () => void;
}) {
  const { triggerRef, targetRef } = useMagnetic<HTMLAnchorElement, HTMLSpanElement>();
  const idRef = useTickingId(project.id, fromId, isOpen);
  const stages = project.process ?? [];
  const n = stages.length;
  const path = stairsPath(n);
  const tags = (project.tools.length ? project.tools : project.category).slice(0, 4);
  const showOutcome = n === 0 && project.outcome && !isPlaceholder(project.outcome);

  return (
    <Link
      ref={triggerRef}
      href={projectHref(project)}
      data-cursor="view"
      className="shutter-strip"
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onOpen()}
      onClick={(e) => {
        if (!isOpen) {
          e.preventDefault();
          onOpen();
          return;
        }
        analytics.projectOpen(project.slug);
      }}
    >
      <div className="shutter-spine">
        <div className="flex items-center justify-between gap-3">
          <span className="label">{project.id}</span>
          <span className="shutter-dot" data-status={project.status} aria-hidden="true" />
        </div>
        <h3 className="shutter-spine-title">
          <Fill value={project.title} />
        </h3>
        <div className="shutter-spine-foot" aria-hidden="true">
          <svg className="shutter-ghost" viewBox="0 0 100 88" preserveAspectRatio="none">
            <path d={path} />
          </svg>
          <span className="label">{project.year}</span>
        </div>
      </div>

      <div className="shutter-panel">
        <div className="flex items-center justify-between gap-4">
          <span className="label">
            PROJECT_<span ref={idRef}>{project.id}</span> · {project.year}
          </span>
          <span className="label inline-flex items-center gap-2">
            <span className="shutter-dot" data-status={project.status} aria-hidden="true" />
            {project.status}
          </span>
        </div>
        <h3 className="mt-5 text-[length:var(--text-xl)] tracking-[-0.025em]">
          <Fill value={project.title} />
        </h3>
        {project.subtitle && <p className="mt-1 text-sm text-text-muted">{project.subtitle}</p>}
        <p className="mt-4 max-w-[60ch] text-sm leading-[var(--leading-body)] text-text-muted">
          <Fill value={project.summary} />
        </p>

        {n > 0 && (
          <div className="shutter-trace" aria-hidden="true">
            <svg viewBox="0 0 100 88" preserveAspectRatio="none">
              <path className="shutter-trace-base" d={path} />
            </svg>
            <svg className="shutter-trace-live" viewBox="0 0 100 88" preserveAspectRatio="none">
              <path d={path} />
            </svg>
            {stagePoints(n).map((pt, k) => {
              const stage = stages[k]!; // stagePoints(n) has exactly one point per stage
              // --at: where along the draw this node is reached (the reveal is linear in x)
              const style = { left: `${pt.x}%`, "--at": pt.x / 100 } as CSSProperties;
              return (
                <span key={stage.label}>
                  <span className="shutter-node" style={{ ...style, top: `${pt.y}px` }} />
                  <span className="shutter-stage" style={{ ...style, width: `${100 / n}%` }}>
                    {String(k + 1).padStart(2, "0")} {stage.label}
                  </span>
                </span>
              );
            })}
          </div>
        )}
        {n > 0 && (
          <ol className="sr-only">
            {stages.map((s) => (
              <li key={s.label}>{s.label}</li>
            ))}
          </ol>
        )}

        {showOutcome && (
          <p className="shutter-outcome">
            <span className="label mb-2 block">OUTCOME</span>
            <Fill value={project.outcome!} />
          </p>
        )}

        <div className="shutter-foot">
          <span className="label truncate">{tags.join(" · ")}</span>
          <span ref={targetRef} className="shrink-0 font-mono text-xs uppercase tracking-widest text-accent">
            Explore →
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * On open, the PROJECT_ number counts from the previous project's ID to this
 * one's over --duration-fast. Writes the DOM directly: no re-render per frame.
 */
function useTickingId(id: string, fromId: string, isOpen: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isOpen) return;
    const a = Number(fromId);
    const b = Number(id);
    if (fromId === id || Number.isNaN(a) || Number.isNaN(b) || prefersReducedMotion()) {
      el.textContent = id;
      return;
    }
    const start = performance.now();
    const total = duration.fast * 1000;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      el.textContent = String(Math.round(a + (b - a) * t)).padStart(id.length, "0");
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = id;
    };
  }, [id, fromId, isOpen]);
  return ref;
}
