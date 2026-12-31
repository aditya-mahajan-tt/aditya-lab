"use client";

import { useEffect, useRef } from "react";
import { useLabStore } from "@/lib/store";

// The disk is a static texture. Only a small transparent field of grains moves.
// It never reads the map canvas or shares state with the flight controller.
export function GravityDust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useLabStore((s) => s.quality === "low" || s.reducedMotion);
  const paused = useLabStore(
    (s) => s.paused || s.aiOpen || s.tourOpen || s.commandPaletteOpen || s.menuOpen,
  );
  const elapsed = useRef(0);
  useEffect(() => {
    const el = canvas.current;
    if (!el || still || paused || !window.IntersectionObserver) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    // Keep the streams in place across pause/resume and opening the dialog.
    let seed = 473;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const stars = Array.from({ length: 320 }, (_, i) => ({
      start: rand(),
      speed: 0.055 + rand() * 0.055,
      spread: (rand() + rand() - 1) * 0.48,
      size: rand() ** 3,
      arm: i % 3,
    }));
    const colors = getComputedStyle(el);
    const accent = colors.getPropertyValue("--color-accent");
    const white = colors.getPropertyValue("--color-text");
    let frame = 0,
      last = 0,
      visible = false;
    const trigger = el.closest(".chat-launcher");
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 32 || !ctx) return;
      const pulling = trigger?.matches(":hover, :focus-visible");
      elapsed.current += Math.min(now - last, 67) * (pulling ? 0.002 : 0.001);
      last = now;
      ctx.clearRect(0, 0, 480, 435);
      for (const [i, s] of stars.entries()) {
        const t = (s.start + elapsed.current * s.speed) % 1,
          q = 1 - t;
        const radius = 24 + 212 * (1 - t ** 1.55);
        const angle =
          -2.32 +
          0.24 * s.arm +
          s.spread * (0.26 + q * 0.62) -
          0.17 * Math.sin(q * 5 + s.arm) +
          1.93 * t ** 6;
        const x = (255 + Math.cos(angle) * radius) * 1.5;
        const y = (260 + Math.sin(angle) * radius * (0.75 + s.arm * 0.11)) * 1.5;
        const opacity = Math.min(1, t * 6, q * 10) * (0.17 + 0.65 * s.size);
        const width = 0.75 + s.size * 1.85;
        ctx.fillStyle = i % 5 === 0 ? accent : white;
        ctx.globalAlpha = opacity;
        ctx.fillRect(x, y, width, width);
        if (s.size > 0.78) {
          ctx.globalAlpha = opacity * 0.16;
          ctx.fillRect(x - 1.5, y - 1.5, width + 3, width + 3);
        }
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [still, paused]);
  return still ? null : <canvas ref={canvas} width={480} height={435} />;
}
