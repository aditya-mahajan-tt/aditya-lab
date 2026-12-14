import Link from "next/link";
import { hero } from "@/data/hero";
import type { HeroBody } from "@/data/queries";

export function OrbitalBodyList({ bodies }: { bodies: HeroBody[] }) {
  return (
    <details className="node-index">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-widest hover:text-accent">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10" />
        </svg>
        {hero.index} ({bodies.length})
      </summary>
      <div className="mt-3 border-t border-border py-4">
        <h2 className="sr-only">{hero.title}</h2>
        <ul className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-3">
          {bodies.map((body) => (
            <li key={body.id}>
              <Link
                prefetch={false}
                href={body.href}
                className="flex min-h-11 items-center justify-between gap-3 border-b border-border text-sm normal-case tracking-normal hover:text-accent"
              >
                {body.label}
                <span className="text-right text-xs uppercase text-text-muted">
                  {body.planes.join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
