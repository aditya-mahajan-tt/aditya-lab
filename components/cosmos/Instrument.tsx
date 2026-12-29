"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CanvasBoundary } from "@/components/hero/CanvasBoundary";
import { analytics } from "@/lib/analytics/events";
import {
  detectCapability,
  resolveTier,
  type FallbackReason,
  type QualityTier,
} from "@/lib/quality";
import { useLabStore } from "@/lib/store";
import type { Subject } from "./cloud";

/** Starting WebGL blocks the main thread, so let a page transition finish first. The print covers the wait. */
function transitEnd() {
  if (!document.querySelector(".web-transit")) return Promise.resolve();
  return new Promise<void>((done) =>
    window.addEventListener("lab:transit-end", () => done(), { once: true }),
  );
}

const Live = dynamic(() => import("@/three/LabEnvironmentCanvas"), { ssr: false });

export function Instrument({ subject, still = false }: { subject: Subject; still?: boolean }) {
  const preference = useLabStore((s) => s.quality);
  const stopped = useLabStore((s) => s.reducedMotion || s.paused);
  const root = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Exclude<QualityTier, "low"> | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const node = root.current;
    if (!node || still || stopped || preference === "low" || !window.IntersectionObserver) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        transitEnd().then(async () => {
          if (cancelled) return;
          const cap = await detectCapability();
          if (cancelled) return;
          useLabStore.getState().setWebglAvailable(cap.webgl);
          const result = resolveTier(cap, preference);
          if (result.tier && result.tier !== "low") setTier(result.tier);
        });
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
      setTier(null);
      setReady(false);
    };
  }, [preference, still, stopped]);
  function fallback(reason: FallbackReason) {
    setTier(null);
    setReady(false);
    analytics.webglFallback(reason);
  }
  return (
    <div className="instrument" ref={root} aria-hidden="true">
      {!ready && (
        // Already encoded at twice the stage resolution by scripts/print-atlas.mjs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          loading="lazy"
          decoding="async"
          src={`/atlas/${subject}.webp`}
          alt=""
          width={1200}
          height={880}
          className="absolute inset-0 w-full"
        />
      )}
      {tier && (
        <div className="absolute inset-0" style={{ opacity: ready ? 1 : 0 }}>
          <CanvasBoundary onError={() => fallback("runtime-error")}>
            <Live
              subject={subject}
              tier={tier}
              onReady={() => setReady(true)}
              onFailure={fallback}
            />
          </CanvasBoundary>
        </div>
      )}
    </div>
  );
}
