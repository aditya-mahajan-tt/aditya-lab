"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLabStore } from "@/lib/store";
import { Canvas } from "@react-three/fiber";
import { dprFor, type FallbackReason, type QualityTier } from "@/lib/quality";
import type { Subject } from "@/components/cosmos/cloud";
import { LabEnvironmentScene } from "./scene/LabEnvironmentScene";

/**
 * The Lab environment's entry point into `three/` (ARCHITECTURE.md §2),
 * mirroring three/LabCanvas — a second, independent Canvas rather than a
 * second scene bolted onto the hero's, since the two mount at different
 * scroll positions and must be free to fail independently (a dead hero
 * context should not take the Lab stations down with it, and vice versa).
 */
type Props = {
  tier: Exclude<QualityTier, "low">;
  subject: Subject;
  onReady: () => void;
  onFailure: (reason: FallbackReason) => void;
  onTierChange?: (tier: QualityTier) => void;
};

export default function LabEnvironmentCanvas({
  tier: initialTier,
  subject,
  onReady,
  onFailure,
  onTierChange,
}: Props) {
  const [tier, setTier] = useState<Exclude<QualityTier, "low">>(initialTier);
  const covered = useLabStore((s) => s.aiOpen || s.menuOpen || s.commandPaletteOpen || s.tourOpen);
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTier(initialTier);
  }, [initialTier]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setVisible(entry.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Context loss does not bubble. Listen above the canvas in capture phase
  // so the handler survives station changes and the first-frame handoff.
  useEffect(() => {
    const root = containerRef.current;
    function lost(event: Event) {
      event.preventDefault();
      onFailure("context-lost");
    }
    root?.addEventListener("webglcontextlost", lost, true);
    return () => root?.removeEventListener("webglcontextlost", lost, true);
  }, [onFailure]);

  const handleDowngrade = useCallback(
    (next: QualityTier) => {
      if (next === "low") return;
      setTier(next);
      onTierChange?.(next);
    },
    [onTierChange],
  );

  return (
    <div ref={containerRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        frameloop={visible && !covered ? "always" : "never"}
        dpr={dprFor(tier)}
        orthographic
        camera={{ position: [0, 0, 1000], near: 0.1, far: 2000 }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
        }}
      >
        <LabEnvironmentScene
          tier={tier}
          key={subject}
          subject={subject}
          onReady={onReady}
          onDowngrade={handleDowngrade}
          onGiveUp={onFailure}
        />
      </Canvas>
    </div>
  );
}
