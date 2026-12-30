"use client";

import { useEffect, useRef } from "react";
import { gsap, ensureScrollTrigger } from "@/animations/gsap";
import { duration, ease, prefersReducedMotion } from "@/animations/tokens";
import { useLabStore } from "@/lib/store";

type Options = {
  y?: number;
  delay?: number;
};

/** Animate only incoming sections. Never hide already-visible server HTML or
 * leave a section waiting for an optional JS chunk to become readable. */
export function useScrollReveal<T extends HTMLElement>({ y = 24, delay = 0 }: Options = {}) {
  const ref = useRef<T>(null);
  const stopped = useLabStore((s) => s.paused || s.reducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (!el || stopped || prefersReducedMotion() || el.getBoundingClientRect().top < innerHeight)
      return;

    let cancelled = false;
    let tween: gsap.core.Tween | undefined;
    function finish() {
      tween?.progress(1);
      tween?.scrollTrigger?.kill();
    }
    ensureScrollTrigger()
      .then(() => {
        if (cancelled || el.getBoundingClientRect().top < innerHeight) return;
        tween = gsap.from(el, {
          opacity: 0,
          y,
          immediateRender: false,
          duration: duration.slow,
          ease: ease.out,
          delay,
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            once: true,
            fastScrollEnd: true,
          },
        });
        el.addEventListener("focusin", finish, { once: true });
      })
      .catch(() => {
        /* No plugin: keep the unmodified HTML. */
      });

    return () => {
      cancelled = true;
      el.removeEventListener("focusin", finish);
      tween?.scrollTrigger?.kill();
      tween?.revert();
    };
  }, [y, delay, stopped]);

  return ref;
}
