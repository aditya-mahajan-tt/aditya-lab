"use client";

import { useEffect, useState } from "react";
import { useLabStore } from "@/lib/store";

/** Load pointer effects only on devices that can use them. A failed chunk
 * leaves the native pointer and untransformed buttons fully functional. */
export function usePointerMotion() {
  const paused = useLabStore((s) => s.paused || s.reducedMotion);
  const [engine, setEngine] = useState<typeof import("gsap").gsap | null>(null);

  useEffect(() => {
    if (paused) return;
    const media = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let mounted = true;
    function sync() {
      if (!media.matches) {
        setEngine(null);
        return;
      }
      import("@/animations/gsap")
        .then(({ gsap }) => {
          if (mounted && media.matches) setEngine(gsap);
        })
        .catch(() => {});
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      mounted = false;
      media.removeEventListener("change", sync);
    };
  }, [paused]);

  return paused ? null : engine;
}
