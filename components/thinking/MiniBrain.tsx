import { buildBrainMesh } from "./brainMesh";

/**
 * Thumbnail of the /thinking brain for the Lab stations page. Same geometry as
 * ThinkingFramework (brainMesh.ts), with the current station's steps lit.
 * Static on purpose: the lit region is the message. The station list carries
 * the same information as text, so the SVG is aria-hidden.
 */
export function MiniBrain({ stepCount, active }: { stepCount: number; active: number[] }) {
  if (stepCount < 2) return null;
  const mesh = buildBrainMesh(stepCount);

  return (
    <svg viewBox="60 24 580 424" aria-hidden="true" focusable="false" className="w-full">
      {[mesh.cerebellumPath, mesh.stemPath, mesh.outlinePath].map((d) => (
        <path
          key={d}
          d={d}
          fill="var(--color-surface)"
          stroke="var(--color-text-muted)"
          strokeWidth={4}
          strokeLinejoin="round"
        />
      ))}
      {mesh.edges.map((e) => {
        const a = mesh.nodes[e.a]!;
        const b = mesh.nodes[e.b]!;
        const lit = e.section !== null && active.includes(e.section);
        return (
          <line
            key={`${e.a}-${e.b}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={lit ? "var(--color-accent)" : "var(--color-text-muted)"}
            strokeOpacity={lit ? 0.8 : 0.2}
            strokeWidth={lit ? 3 : 2}
          />
        );
      })}
      {mesh.hubs.map((h, i) => {
        const lit = active.includes(i);
        return (
          <circle
            key={h.node}
            data-mini-hub={lit ? "lit" : "idle"}
            cx={h.x}
            cy={h.y}
            r={lit ? 20 : 12}
            fill={lit ? "var(--color-accent)" : "var(--color-text-muted)"}
            stroke="var(--color-bg)"
            strokeWidth={5}
          />
        );
      })}
    </svg>
  );
}
