"use client";

import { useEffect, useState } from "react";
import { projectGroups } from "@/data/journey";
import type { ArchiveItem } from "./archiveItem";
import { ProjectShutter } from "./ProjectShutter";
import { ProjectArchiveRow } from "./ProjectArchiveRow";

export function ProjectArchive({ items }: { items: ArchiveItem[] }) {
  const [active, setActive] = useState("all");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <>
      {ready && (
        <div
          role="group"
          aria-label="Filter projects by type"
          className="mt-6 flex flex-wrap gap-x-6 border-y border-border"
        >
          {[{ kind: "all", title: "All" }, ...projectGroups].map(({ kind, title }) => (
            <button
              key={kind}
              type="button"
              onClick={() => setActive(kind)}
              aria-pressed={active === kind}
              className="min-h-12 min-w-11 border-b-2 border-transparent text-sm text-text-muted hover:text-text aria-pressed:border-accent aria-pressed:text-accent"
            >
              {title}{" "}
              <span className="font-mono text-xs">
                {items.filter((p) => kind === "all" || p.kind === kind).length}
              </span>
            </button>
          ))}
        </div>
      )}
      {projectGroups.map(({ kind, title, intro }) => {
        if (active !== "all" && active !== kind) return null;
        const rows = items.filter((p) => p.kind === kind);
        if (!rows.length) return null;
        return (
          <section key={kind} aria-labelledby={`group-${kind}`} className="mt-10">
            <h2 id={`group-${kind}`} className="text-[length:var(--text-xl)]">
              {title}
            </h2>
            <p className="mt-2 text-text-muted">{intro}</p>
            {kind === "built" ? (
              <ProjectShutter projects={rows} />
            ) : (
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {rows.map((item) => (
                  <li key={item.slug}>
                    <ProjectArchiveRow item={item} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
