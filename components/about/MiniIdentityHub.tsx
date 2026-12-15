import Link from "next/link";
import { about } from "@/data/about";
import { Instrument } from "@/components/cosmos/Instrument";

const markers = [
  [87, 139],
  [273, 42],
  [496, 86],
  [487, 272],
  [308, 380],
  [76, 310],
] as const;

// The outer survey orbit remains in label space as the planet turns.
export function MiniIdentityHub({
  active = null,
  still = false,
}: {
  active?: number | null;
  still?: boolean;
}) {
  const path = "M 87 139 C 161 41 381 -2 496 86 S 480 302 377 356 S 41 394 58 222 Q 61 172 87 139";
  return (
    <div className="relative">
      <Instrument subject="identity" still={still} />
      <svg
        viewBox="0 0 600 440"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full"
      >
        <path d={path} fill="none" stroke="var(--color-border-strong)" strokeDasharray="2 6" />
        {markers.map(([x, y], i) => {
          const hot = i === active;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle
                data-testid={`identity-connector-${i}`}
                r={hot ? 21 : 17}
                stroke={hot ? "var(--color-accent)" : "var(--color-border-strong)"}
                strokeWidth="1.5"
                fill="var(--color-bg)"
                className={hot ? "signal-glow" : ""}
              />
              <text
                y="5"
                textAnchor="middle"
                className="font-mono text-[15px]"
                fill={hot ? "var(--color-accent)" : "var(--color-text)"}
              >
                0{i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      {markers.map(([x, y], i) => {
        const step = about.progression[i];
        if (!step) return null;
        return (
          <Link
            key={step.label}
            href={`${still ? "/about" : ""}#identity-${i + 1}`}
            className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
            aria-label={`Read stage ${i + 1}, ${step.label}`}
            style={{ left: `${x / 6}%`, top: `${y / 4.4}%` }}
          >
            <span className="rounded-full border border-transparent group-hover:border-accent group-focus-visible:border-accent group-hover:bg-bg group-focus-visible:bg-bg group-hover:text-accent group-focus-visible:text-accent inline-flex h-7 w-7 items-center justify-center font-mono text-xs text-transparent">
              0{i + 1}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
