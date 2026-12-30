"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useLabStore } from "@/lib/store";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnouncement(document.title), 100);
    return () => clearTimeout(timer);
  }, [pathname]);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let begin: typeof import("./transit").beginTransit | undefined;
    let mounted = true;
    function sync() {
      useLabStore.getState().setReducedMotion(motion.matches);
      if (motion.matches) {
        stop?.();
        return;
      }
      if (!begin)
        import("./transit")
          .then((module) => {
            if (!mounted || motion.matches) return;
            begin = module.beginTransit;
            module.warmTransit();
          })
          .catch(() => {});
    }
    sync();
    function navigate(e: MouseEvent) {
      skip();
      const { paused, quality, transit, tourOpen } = useLabStore.getState();
      if (
        !begin ||
        tourOpen ||
        paused ||
        quality === "low" ||
        motion.matches ||
        e.button !== 0 ||
        e.altKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.metaKey
      )
        return;
      const a = (e.target as Element).closest("a");
      if (
        !(a instanceof HTMLAnchorElement) ||
        a.target ||
        a.hasAttribute("download") ||
        a.origin !== location.origin ||
        a.pathname === location.pathname ||
        /\.|^\/(contact|resume)(\/|$)/.test(a.pathname)
      )
        return;
      try {
        stop = begin(transit);
      } catch {
        /* Canvas is optional. The link still navigates. */
      }
    }
    function skip() {
      stop?.();
      stop = undefined;
    }
    motion.addEventListener("change", sync);
    document.addEventListener("click", navigate, true);
    document.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchstart", skip, { passive: true });
    window.addEventListener("popstate", skip);
    window.addEventListener("pagehide", skip);
    return () => {
      mounted = false;
      skip();
      motion.removeEventListener("change", sync);
      document.removeEventListener("click", navigate, true);
      document.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      window.removeEventListener("popstate", skip);
      window.removeEventListener("pagehide", skip);
    };
  }, []);
  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      {children}
    </>
  );
}
