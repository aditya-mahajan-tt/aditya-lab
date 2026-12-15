import { buildBrainMesh } from "./brainMesh";

/**
 * Decorative, non-interactive thumbnail of the /thinking brain for the home
 * page's THINKING section. Same geometry as ThinkingFramework (brainMesh.ts),
 * idle state only: a few blinking neurons and one signal on the hub loop.
 * Both are hidden under prefers-reduced-motion by the .brain-blink /
 * .framework-pulse rules in globals.css. The section's text and link carry
 * all the information, so the whole SVG is aria-hidden.
 */
export function MiniBrain({ stepCount }: { stepCount: number }) {
  if (stepCount < 2) return null;
  const mesh = buildBrainMesh(stepCount);

  return (
    <svg viewBox="60 24 580 424" aria-hidden="true" focusable="false" className="w-full">
      <path
        d={mesh.cerebellumPath}
        fill="var(--color-surface)"
        stroke="var(--color-border-strong)"
        strokeWidth={1.4}
      />
      <path
        d={mesh.stemPath}
        fill="var(--color-surface)"
        stroke="var(--color-border-strong)"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <path
        d={mesh.outlinePath}
        fill="var(--color-surface)"
        stroke="var(--color-border-strong)"
        strokeWidth={1.4}
      />
      {mesh.gyriPaths.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--color-border)" strokeWidth={1.2} />
      ))}
      <image
        aria-hidden="true"
        href="/atlas/brain.webp"
        x="60"
        y="24"
        width="580"
        height="424"
        className="brain-dust"
      />
      {mesh.edges.map((e) => {
        const a = mesh.nodes[e.a]!;
        const b = mesh.nodes[e.b]!;
        return (
          <line
            key={`${e.a}-${e.b}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="var(--color-text-muted)"
            strokeOpacity={0.22}
            strokeWidth={1}
          />
        );
      })}
      {mesh.nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={1.7} fill="var(--color-text)" />
      ))}
      {mesh.blinkNodes.map((ni, k) => {
        const n = mesh.nodes[ni]!;
        const dur = `${(2.4 + (k % 3) * 0.5).toFixed(1)}s`;
        const begin = `${((k * 0.83) % 3).toFixed(2)}s`;
        return (
          <circle
            key={ni}
            className="brain-blink"
            cx={n.x}
            cy={n.y}
            r={2.6}
            fill="var(--color-accent)"
            opacity={0}
          >
            <animate
              attributeName="opacity"
              values="0;1;0"
              dur={dur}
              begin={begin}
              repeatCount="indefinite"
            />
          </circle>
        );
      })}
      {mesh.ringPath && (
        <>
          <path
            d={mesh.ringPath}
            fill="none"
            stroke="var(--color-border-strong)"
            strokeWidth={1.2}
            strokeDasharray="2 5"
          />
          <circle r={6} fill="var(--color-accent)" className="framework-pulse">
            <animateMotion dur="14s" repeatCount="indefinite" path={mesh.ringPath} />
          </circle>
        </>
      )}
      {mesh.hubs.map((h) => (
        <circle
          key={h.node}
          cx={h.x}
          cy={h.y}
          r={6}
          fill="var(--color-accent)"
          stroke="var(--color-bg)"
          strokeWidth={1.6}
        />
      ))}
    </svg>
  );
}
