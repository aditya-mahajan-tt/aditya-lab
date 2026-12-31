"use client";

import { useId, useState } from "react";
import { useLabStore } from "@/lib/store";
import { layoutSerpentine, layoutVertical, edgePoints, boundingViewBox } from "./diagramLayout";

export type Step = { label: string; detail?: string };

export function FlightPath({
  steps,
  title,
  animated = false,
}: {
  steps: Step[];
  title: string;
  animated?: boolean;
}) {
  const id = useId();
  const [chosen, choose] = useState<number | null>(null);
  const [preview, show] = useState<number | null>(null);
  const stopped = useLabStore((s) => s.reducedMotion || s.paused);
  const active = preview ?? chosen;
  if (steps.length < 2) return null;
  const hasDetails = steps.some((s) => s.detail);
  function diagram(vertical: boolean) {
    const nodeW = vertical ? 292 : 176,
      nodeH = vertical ? 54 : 106;
    const positions = vertical
      ? layoutVertical(steps.length, { nodeW, nodeH, rowSpacing: 70 })
      : layoutSerpentine(steps.length, {
          nodeW,
          nodeH,
          colSpacing: 184,
          rowSpacing: 160,
          maxCols: 6,
        });
    const { minX, minY, width, height } = boundingViewBox(positions, nodeW, nodeH, 6);
    const arrow = id + (vertical ? "v" : "h");
    return (
      <figure className={vertical ? "mx-auto max-w-[460px] lg:hidden" : "hidden lg:block"}>
        <svg
          viewBox={`${minX} ${minY} ${width} ${height}`}
          aria-label={`${title}: ${steps.map((s) => s.label).join(" → ")}.`}
          className="mx-auto w-full"
          style={{ maxWidth: width * 1.35 }}
        >
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path
                d="M1 1 L8 5 L1 9"
                fill="none"
                stroke="var(--color-text-muted)"
                strokeWidth="1.6"
              />
            </marker>
          </defs>
          {positions.slice(1).map((end, i) => {
            const start = positions[i]!;
            const { x1, x2, y1, y2 } = edgePoints(start, end, 62, vertical ? 46 : 106);
            const dx = vertical ? -nodeW / 2 + 32 : 0,
              dy = vertical ? 0 : -16;
            return (
              <line
                key={i}
                x1={x1 + dx}
                y1={y1 + dy}
                x2={x2 + dx}
                y2={y2 + dy}
                stroke={active === i ? "var(--color-accent)" : "var(--color-border-strong)"}
                strokeWidth={1.5}
                markerEnd={`url(#${arrow})`}
              >
                {animated && !stopped && (
                  <animate
                    attributeName="stroke-opacity"
                    values="0.55;1;0.55"
                    dur="4s"
                    begin={`${i * 0.6}s`}
                    repeatCount="indefinite"
                  />
                )}
              </line>
            );
          })}
          {positions.map(({ x, y }, i) => {
            const step = steps[i]!;
            const cx = vertical ? x - nodeW / 2 + 32 : x,
              cy = vertical ? y : y - 16;
            const hot = active === i;
            const select = () => {
              if (step.detail) choose(i);
            };
            return (
              <g
                key={step.label}
                tabIndex={step.detail ? 0 : undefined}
                role={step.detail ? "button" : undefined}
                aria-label={step.detail ? `${step.label} — show detail` : undefined}
                aria-pressed={step.detail ? chosen === i : undefined}
                className={step.detail ? "cursor-pointer" : undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") show(i);
                }}
                onPointerLeave={() => show((active) => (active === i ? null : active))}
                onFocus={() => show(i)}
                onBlur={() => show((active) => (active === i ? null : active))}
                onClick={select}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select();
                  }
                  if (e.key === "Escape") {
                    choose(null);
                    show(null);
                  }
                }}
              >
                <rect
                  x={x - nodeW / 2}
                  y={y - nodeH / 2}
                  width={nodeW}
                  height={nodeH}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={vertical ? 21 : 28}
                  stroke={hot ? "var(--color-accent)" : "var(--color-text-faint)"}
                  strokeDasharray={i === 0 ? "5 3" : i === steps.length - 1 ? undefined : "1 4"}
                  fill="none"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={vertical ? 16 : 21}
                  stroke={hot ? "var(--color-accent)" : "var(--color-border-strong)"}
                  fill={hot ? "var(--color-accent-glow)" : "var(--color-bg)"}
                  className={hot ? "signal-glow" : ""}
                />
                <circle
                  cx={cx + (vertical ? 15 : 20)}
                  cy={cy - (vertical ? 15 : 20)}
                  r={3}
                  fill={hot ? "var(--color-accent)" : "var(--color-text)"}
                />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  className="font-mono text-[13px]"
                  fill={hot ? "var(--color-accent)" : "var(--color-text)"}
                >
                  {String(i + 1).padStart(2, "0")}
                </text>
                <text
                  x={vertical ? cx + 44 : x}
                  y={vertical ? cy + 5 : cy + 55}
                  textAnchor={vertical ? "start" : "middle"}
                  className="font-mono text-[14px] tracking-[0.04em]"
                  fill={hot ? "var(--color-accent)" : "var(--color-text)"}
                >
                  {step.label}
                </text>
              </g>
            );
          })}
        </svg>
        {hasDetails && (
          <figcaption
            className="mt-4 min-h-16 border-t border-border pt-4 text-sm text-text-muted"
            aria-live="polite"
          >
            {active !== null && steps[active]?.detail ? (
              <>
                <span className="mr-3 font-mono text-xs text-accent">{steps[active].label}</span>
                {steps[active].detail}
              </>
            ) : vertical ? (
              "Tap or tab to a stage for detail."
            ) : (
              "Select a stage to keep its details open."
            )}
          </figcaption>
        )}
      </figure>
    );
  }
  return (
    <div className="my-6">
      {diagram(false)}
      {diagram(true)}
      {hasDetails && (
        <noscript>
          <ol className="space-y-3">
            {steps.map((s) => (
              <li key={s.label}>
                <strong>{s.label}</strong> {s.detail}
              </li>
            ))}
          </ol>
        </noscript>
      )}
    </div>
  );
}
