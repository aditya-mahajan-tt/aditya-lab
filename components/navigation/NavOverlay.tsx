"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menuGroups } from "@/data/navigation";
import { returnHome } from "@/components/navigation/returnHome";
import { useLabStore } from "@/lib/store";
import { useFocusTrap } from "@/lib/utils/useFocusTrap";
import { useBodyScrollLock } from "@/lib/utils/useBodyScrollLock";

/**
 * The expanded menu overlay (PLAN.md Phase 3). Built on native <details>/
 * <summary> rather than a JS-only toggle: with JavaScript disabled the
 * browser still opens it and every route link still works — see CLAUDE.md
 * §2/§3 progressive enhancement. With JavaScript, it gains a real focus
 * trap, Escape-to-close, body scroll lock, and stays in sync with the
 * command palette so the two overlays are never open together.
 */
export function NavOverlay() {
  const menuOpen = useLabStore((s) => s.menuOpen);
  const setMenuOpen = useLabStore((s) => s.setMenuOpen);
  const paused = useLabStore((s) => s.paused);
  const setPaused = useLabStore((s) => s.setPaused);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const panelId = useId();

  useBodyScrollLock(menuOpen);

  const panelRef = useFocusTrap<HTMLDivElement>({
    active: menuOpen,
    onEscape: () => {
      if (detailsRef.current) detailsRef.current.open = false;
    },
  });

  // The native element is the source of truth for "open" — mirror it into the store.
  useEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    const handleToggle = () => setMenuOpen(el.open);
    el.addEventListener("toggle", handleToggle);
    return () => el.removeEventListener("toggle", handleToggle);
  }, [setMenuOpen]);

  // Reflect store changes back onto the element (e.g. opening the palette closes this).
  useEffect(() => {
    const el = detailsRef.current;
    if (el && el.open !== menuOpen) el.open = menuOpen;
  }, [menuOpen]);

  // Never let the overlay survive a route change.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (detailsRef.current) detailsRef.current.open = false;
  }, [pathname]);

  return (
    <details ref={detailsRef} className="group relative">
      <summary
        aria-controls={panelId}
        data-tour="menu"
        className="relative z-[var(--z-palette)] flex min-h-11 cursor-pointer list-none items-center rounded-sm border border-border px-3 font-mono text-xs uppercase tracking-widest text-text-muted transition-colors duration-[var(--duration-fast)] marker:hidden hover:border-border-strong hover:text-text [&::-webkit-details-marker]:hidden"
      >
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>

      <div
        id={panelId}
        ref={panelRef}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as Element).closest("a")) {
            if (detailsRef.current) detailsRef.current.open = false;
          }
        }}
        className="hidden group-open:block fixed inset-0 z-[var(--z-overlay)] overflow-y-auto bg-bg/97 backdrop-blur-md"
      >
        <nav
          aria-label="Full site"
          className="container-lab grid gap-5 pt-16 pb-10 md:grid-cols-3 md:gap-10 md:pt-[15vh]"
        >
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="label mb-3 text-accent">{group.title}</p>
              <ul className="grid grid-cols-2 gap-x-3 md:block">
                {group.items.map((item) => (
                  <li key={item.href} className="border-t border-border">
                    <Link
                      href={item.href}
                      onNavigate={item.href === "/" ? returnHome : undefined}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex min-h-11 flex-col justify-center gap-1 font-mono text-sm tracking-wide hover:text-accent aria-[current=page]:text-accent md:py-4 md:text-base"
                    >
                      <span>{item.label}</span>
                      <span className="hidden font-sans text-sm tracking-normal text-text-muted md:inline">
                        {item.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {menuOpen && (
            <button
              type="button"
              className="min-h-11 justify-self-start font-mono text-xs uppercase text-text-muted hover:text-accent motion-reduce:hidden"
              onClick={() => setPaused(!paused)}
            >
              {paused ? "Resume motion" : "Pause motion"}
            </button>
          )}
        </nav>
      </div>
    </details>
  );
}
