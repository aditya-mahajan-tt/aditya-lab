import { useId } from "react";

const ANGLES_DEG = [-90, -30, 30, 90, 150, 210];
const RADIUS = 175;

/**
 * Decorative, non-interactive thumbnail of IdentityMap (the /about hub) for
 * the home page's ABOUT section: the same rings, connectors and "SYSTEM
 * ONLINE / ADITYA" hub, with each stage reduced to a dot and its label.
 * Ring rotation uses IdentityMap's classes (same 600-unit stage, so the
 * 300px transform-origin holds) and is frozen by the reduced-motion rule
 * in globals.css. aria-hidden: the section's text and link carry the content.
 */
export function MiniIdentityHub({ labels }: { labels: string[] }) {
  const glowId = useId();

  return (
    <svg viewBox="-140 76 730 448" aria-hidden="true" focusable="false" className="w-full overflow-visible">
      <defs>
        <radialGradient id={glowId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="var(--color-accent-dim)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--color-surface)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="map-ring-rotate">
        <circle cx={300} cy={300} r={150} fill="none" stroke="var(--color-border)" strokeWidth={1.4} />
      </g>
      <g className="map-ring-rotate-reverse">
        <circle cx={300} cy={300} r={120} fill="none" stroke="var(--color-border-strong)" strokeWidth={1.4} strokeDasharray="2 8" />
      </g>
      <circle cx={300} cy={300} r={130} fill={`url(#${glowId})`} />

      {labels.slice(0, ANGLES_DEG.length).map((label, i) => {
        const rad = (ANGLES_DEG[i]! * Math.PI) / 180;
        const cos = Math.cos(rad);
        const x = 300 + RADIUS * cos;
        const y = 300 + RADIUS * Math.sin(rad);
        const side = Math.abs(cos) < 0.1 ? "middle" : cos > 0 ? "start" : "end";
        const tx = side === "middle" ? x : x + (cos > 0 ? 18 : -18);
        const ty = side === "middle" ? y + (y < 300 ? -22 : 38) : y + 6;
        return (
          <g key={label}>
            <line x1={300} y1={300} x2={x} y2={y} stroke="var(--color-border-strong)" strokeWidth={1.4} />
            <circle cx={x} cy={y} r={7} fill="var(--color-bg)" stroke="var(--color-border-strong)" strokeWidth={1.6} />
            <text
              x={tx}
              y={ty}
              textAnchor={side}
              fill="var(--color-text-faint)"
              className="font-mono text-[19px] uppercase tracking-[0.12em]"
            >
              {label}
            </text>
          </g>
        );
      })}

      <circle cx={300} cy={300} r={84} fill="var(--color-surface-raised)" stroke="var(--color-accent-dim)" strokeWidth={1.6} />
      <text x={300} y={288} textAnchor="middle" fill="var(--color-accent)" className="font-mono text-[14px] uppercase tracking-[0.14em]">
        System online
      </text>
      <text x={300} y={322} textAnchor="middle" fill="var(--color-text)" className="font-mono text-[28px] font-semibold">
        ADITYA
      </text>
    </svg>
  );
}
