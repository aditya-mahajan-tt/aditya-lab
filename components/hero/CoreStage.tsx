"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { hero, belongsTo, type Filter, type WebGraph } from "@/data/hero";
import type { Renderer } from "./renderWeb";
import { useLabStore } from "@/lib/store";
import { analytics } from "@/lib/analytics/events";
import { Earth } from "./Earth";
import { TourTrigger } from "@/components/tour/TourTrigger";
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
  const { story, space, edges } = graph;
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
  const touring = useLabStore((s) => s.tourOpen);
  const reduced = useLabStore((s) => s.reducedMotion);
  const mode = useLabStore((s) => s.transit);
  const setPaused = useLabStore((s) => s.setPaused);
  const setMode = useLabStore((s) => s.setTransit);
  const guided = !!story && !expanded;
  const points = guided ? story.points : graph.points;
  const filters = story ? hero.sections : hero.filterLabels;
  const match = graph.points.map((p, i) =>
    guided ? i < story.points.length : belongsTo(p, filter),
  );
  // A shared link can open the full map. The native index remains available
  // to readers with scripts disabled.
  useEffect(() => {
    if (!story) return;
    const sync = () => {
      expand(location.hash === "#map");
      setHover(-1);
      choose("all");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [story]);

  const toggleMap = useCallback(
    (open: boolean) => {
      if (story) {
        const url = new URL(location.href);
        url.hash = open ? "map" : "";
        history.replaceState(history.state, "", url);
      }
      setHover(-1);
      choose("all");
      expand(open);
    },
    [story],
  );
  const state = { guided, hover, expanded, paused: paused || reduced || touring, filter, match };
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
    render.current?.update(state);
  });
  useEffect(() => {
    setReady(true);
    const el = field.current;
    if (!el || quality === "low" || !graph.points.length) return;
    let cancelled = false;
    function fail() {
      if (cancelled) return;
      render.current?.destroy();
      render.current = null;
      setFailed(true);
    }
    setFailed(false);
    function load(element: HTMLDivElement) {
      import("./renderWeb")
        .then(({ mountWeb }) => {
          if (cancelled) return;
          render.current = mountWeb(element, space, edges, fail, story);
          render.current.update(latest.current);
        })
        .catch(fail);
    }
    // Defer the optional renderer until a collapsed project map is opened.
    const disclosure = el.closest("details");
    function onToggle() {
      if (!disclosure?.open) return;
      disclosure.removeEventListener("toggle", onToggle);
      if (el) load(el);
    }
    if (!disclosure || disclosure.open) load(el);
    else disclosure.addEventListener("toggle", onToggle);
    return () => {
      disclosure?.removeEventListener("toggle", onToggle);
      cancelled = true;
      render.current?.destroy();
      render.current = null;
    };
  }, [quality, space, edges, graph.points.length, story]);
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
      if (!rect || !rect.height || rect.bottom < 0 || rect.top > innerHeight) return;
      if (e.key === "Escape") {
        setHover(-1);
        choose("all");
        if (expanded) toggleMap(false);
      }
      const k = Object.keys(filters)[Number(e.key) - 1] as Filter | undefined;
      if (k && !guided) choose(k);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [expanded, guided, filters, toggleMap]);
  const current = points[hover];
  const hint = guided ? story.stops[hover] : undefined;
  const drawing = guided ? story : graph;
  const visible = points.filter((_, i) => match[i]);
  const linkRows = edges.filter(([a, b]) => a === 0 && match[b]).map(([, i]) => points[i]!);
  return (
    <div
      ref={stage}
      id={story ? "map" : undefined}
      className="cosmos"
      data-guided={guided}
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
                  <small key="planes">
                    {p.planes.filter((k) => points[0]?.planes.includes(k)).join(" · ")}
                  </small>
                </Link>
              ))}
            </details>
          )}
        </div>
        <div className="web-field" ref={field} data-tour="core">
          <div className="core-dom" role="group" aria-label={hero.title}>
            <svg
              className="web-fallback"
              aria-hidden="true"
              viewBox="-470 -360 940 720"
              preserveAspectRatio="none"
            >
              {drawing.edges
                .filter(([a, b]) => !guided || (match[a] && match[b]))
                .map(([a, b]) => (
                  <line
                    key={a + "-" + b}
                    x1={drawing.space[a]![0]}
                    y1={drawing.space[a]![1]}
                    x2={drawing.space[b]![0]}
                    y2={drawing.space[b]![1]}
                    stroke={a === 0 ? "var(--color-accent)" : "currentColor"}
                    opacity={match[a] && match[b] ? 0.62 : 0.12}
                  />
                ))}
            </svg>
            {graph.points.map((original, i) => {
              const p = points[i] ?? original;
              const [x, y] = drawing.space[i] ?? space[i]!;
              const stop = guided ? story.stops[i] : undefined;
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
                  key={original.id}
                  data-tour={stop?.target}
                  data-up={stop && y < -94 ? "" : undefined}
                  aria-label={
                    stop
                      ? [stop.kind, stop.title, stop.detail, stop.secondTitle, stop.secondDetail]
                          .filter(Boolean)
                          .join(", ")
                      : p.label + ", " + p.planes.join(", ")
                  }
                  aria-current={detail && i === 0 ? "page" : undefined}
                  hidden={!match[i]}
                  data-skill={p.ring === "inner"}
                  data-labeled={!!stop || filter !== "all" || i < 3}
                  style={{
                    // Match the SVG viewBox even when the renderer never loads.
                    left: 50 + (100 * x) / 940 + "%",
                    top: 50 + (100 * y) / 720 + "%",
                  }}
                  onClick={(e) => {
                    if (stop) analytics.storyOpen(stop.target);
                    if (detail && i === 0 && expanded) {
                      e.preventDefault();
                      expand(false);
                    }
                  }}
                >
                  {stop?.target === "earth" ? (
                    <i key="earth" className="earth" aria-hidden="true">
                      <Earth />
                    </i>
                  ) : (
                    <i key="marker" aria-hidden="true" />
                  )}
                  <span key="label">
                    {stop?.title ?? hero.shortNames[p.id] ?? p.label}
                    {stop && stop.target !== "earth" && <small>{stop.detail}</small>}
                    {stop?.secondTitle && (
                      <>
                        <b>{stop.secondTitle}</b>
                        <small>{stop.secondDetail}</small>
                      </>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <div className="web-rail">
        {guided && ready ? (
          <TourTrigger />
        ) : (
          <OrbitalBodyList bodies={guided ? graph.points : visible} />
        )}
        <div className="web-hint">
          {failed ? (
            hero.error
          ) : current ? (
            hint ? (
              hint.kind + " · " + hint.title + " — " + hint.detail
            ) : (
              current.label + " — " + current.detail
            )
          ) : !ready || paused || reduced || quality === "low" ? (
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
              toggleMap(!expanded);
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
          {guided ? (
            <div className="story-tools">
              <Link
                href="/lab"
                className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase hover:text-accent"
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  fill="none"
                >
                  <path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z" />
                </svg>
                Lab stations
              </Link>
            </div>
          ) : (
            <div role="group" aria-label="Filter destinations">
              {(Object.entries(filters) as [Filter, string][]).map(([k, label]) => (
                <button
                  key={k}
                  aria-pressed={k === filter}
                  onClick={() => {
                    choose(k);
                    setHover(-1);
                  }}
                >
                  {label} <small>{points.filter((p) => belongsTo(p, k)).length}</small>
                </button>
              ))}
            </div>
          )}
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
