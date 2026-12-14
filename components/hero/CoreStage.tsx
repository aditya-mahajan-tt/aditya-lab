"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { hero, type Filter, type WebGraph } from "@/data/hero";
import type { Renderer } from "./renderWeb";
import { useLabStore } from "@/lib/store";
import { analytics } from "@/lib/analytics/events";
import { OrbitalBodyList } from "./OrbitalBodyList";

export function CoreStage({
  graph,
  children,
  detail = false,
}: {
  graph: WebGraph;
  children: ReactNode;
  detail?: boolean;
}) {
  const { points, space, edges } = graph;
  const [filter, choose] = useState<Filter>("all");
  const [expanded, expand] = useState(false);
  const [hover, setHover] = useState(-1);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const render = useRef<Renderer | null>(null);
  const quality = useLabStore((s) => s.quality);
  const paused = useLabStore((s) => s.paused);
  const reduced = useLabStore((s) => s.reducedMotion);
  const mode = useLabStore((s) => s.transit);
  const setPaused = useLabStore((s) => s.setPaused);
  const setMode = useLabStore((s) => s.setTransit);
  const match = points.map((p) => filter === "all" || p.planes.includes(filter));
  const state = { hover, expanded, paused: paused || reduced, filter, match };
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
    render.current?.update(state);
  });
  useEffect(() => {
    setReady(true);
    const el = field.current;
    if (!el || quality === "low" || !points.length) return;
    let cancelled = false;
    function fail() {
      if (cancelled) return;
      render.current?.destroy();
      render.current = null;
      setFailed(true);
    }
    setFailed(false);
    import("./renderWeb")
      .then(({ mountWeb }) => {
        if (cancelled) return;
        render.current = mountWeb(el, space, edges, fail);
        render.current.update(latest.current);
      })
      .catch(fail);
    return () => {
      cancelled = true;
      render.current?.destroy();
      render.current = null;
    };
  }, [quality, space, edges, points.length]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      const store = useLabStore.getState();
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        store.menuOpen ||
        store.aiOpen ||
        store.commandPaletteOpen ||
        store.tourOpen ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      const rect = stage.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > innerHeight) return;
      if (e.key === "Escape") {
        if (expanded) expand(false);
        else choose("all");
      }
      const k = Object.keys(hero.filterLabels)[Number(e.key) - 1] as Filter | undefined;
      if (k) choose(k);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [expanded]);
  const current = points[hover];
  const visible = points.filter((_, i) => match[i]);
  const linkRows = edges.filter(([a, b]) => a === 0 && match[b]).map(([, i]) => points[i]!);
  return (
    <div
      ref={stage}
      className="cosmos"
      data-expanded={expanded}
      data-detail={detail}
      data-mounted={ready}
    >
      <div className="web-main">
        <div
          className="web-intro"
          hidden={expanded}
          onClick={(e) => {
            if ((e.target as Element).closest("[data-projects]"))
              analytics.heroCtaClick("explore_work");
          }}
        >
          {children}
          {detail && linkRows.length > 0 && (
            <details className="web-connected">
              <summary>
                {hero.related} ({linkRows.length})
              </summary>
              {linkRows.map((p) => (
                <Link href={p.href} key={p.id}>
                  {p.label}
                  <small>{p.planes.filter((k) => points[0]?.planes.includes(k)).join(" · ")}</small>
                </Link>
              ))}
            </details>
          )}
        </div>
        <div className="web-field" ref={field} data-tour="core">
          <div className="core-dom" role="group" aria-label={hero.title}>
            <svg className="web-fallback" aria-hidden="true" viewBox="-470 -360 940 720">
              {edges.map(([a, b]) => (
                <line
                  key={a + "-" + b}
                  x1={space[a]![0]}
                  y1={space[a]![1]}
                  x2={space[b]![0]}
                  y2={space[b]![1]}
                  stroke={a === 0 ? "var(--color-accent)" : "currentColor"}
                  opacity={match[a] && match[b] ? 0.62 : 0.12}
                />
              ))}
            </svg>
            {points.map((p, i) => {
              const [x, y] = space[i]!;
              const events = {
                onPointerEnter: () => setHover(i),
                onPointerLeave: () => setHover(-1),
                onFocus: () => setHover(i),
                onBlur: () => setHover(-1),
              };
              return (
                <Link
                  {...events}
                  prefetch={false}
                  className="web-node"
                  href={p.href}
                  key={p.id}
                  aria-label={p.label + ", " + p.planes.join(", ")}
                  aria-current={detail && i === 0 ? "page" : undefined}
                  hidden={!match[i]}
                  data-skill={p.ring === "inner"}
                  data-labeled={filter !== "all" || i < 3}
                  style={{
                    left: "calc(50% + " + x + " * var(--web-unit))",
                    top: "calc(50% + " + y + " * var(--web-unit))",
                  }}
                  onClick={(e) => {
                    if (detail && i === 0 && expanded) {
                      e.preventDefault();
                      expand(false);
                    }
                  }}
                >
                  <i aria-hidden="true" />
                  <span>{hero.shortNames[p.id] ?? p.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <div className="web-rail">
        <OrbitalBodyList bodies={visible} />
        <div className="web-hint">
          {failed ? (
            hero.error
          ) : current ? (
            current.label + " — " + current.detail
          ) : paused || reduced || quality === "low" ? (
            hero.tap
          ) : (
            <>
              <span>{hero.hint}</span>
              <span>{hero.tap}</span>
            </>
          )}
        </div>
        {ready && (
          <button
            className="web-expand"
            aria-expanded={expanded}
            onClick={() => {
              expand(!expanded);
              stage.current?.scrollIntoView({ block: "start", behavior: "instant" });
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              stroke="currentColor"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={expanded ? "M3 3L17 17M3 17L17 3" : "M7 3H3V7M13 3H17V7M3 13V17H7M13 17H17V13"}
              />
            </svg>
            {expanded ? hero.close : hero.open}
          </button>
        )}
      </div>
      {ready && (
        <div className="web-tools">
          <div role="group" aria-label="Filter destinations">
            {(Object.keys(hero.filterLabels) as Filter[]).map((k) => (
              <button
                key={k}
                aria-pressed={k === filter}
                onClick={() => {
                  choose(k);
                  setHover(-1);
                }}
              >
                {hero.filterLabels[k]}{" "}
                <small>{points.filter((p) => k === "all" || p.planes.includes(k)).length}</small>
              </button>
            ))}
          </div>
          {!reduced && (
            <div role="group" aria-label="Travel effect">
              {(Object.keys(hero.modes) as Array<keyof typeof hero.modes>).map((m) => (
                <button
                  disabled={paused}
                  key={m}
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                >
                  {hero.modes[m]}
                </button>
              ))}
              <button
                className="web-pause"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? hero.play : hero.pause}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  aria-hidden="true"
                  fill="currentColor"
                >
                  <path d={paused ? "M4 2 15 9 4 16Z" : "M5 3H8V15H5ZM11 3H14V15H11Z"} />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
