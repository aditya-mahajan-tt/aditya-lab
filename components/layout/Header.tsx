"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { returnHome } from "@/components/navigation/returnHome";
import { useLabStore } from "@/lib/store";
import { useHideOnScroll } from "@/lib/utils/useHideOnScroll";
import { NavOverlay } from "@/components/navigation/NavOverlay";
import { CommandPalette } from "@/components/navigation/CommandPalette";
import type { CommandItem } from "@/lib/search";
import { usePathname } from "next/navigation";
import { primaryLinks, activeSection } from "@/data/navigation";
import { hero } from "@/data/hero";
import { site } from "@/data/site";
import { analytics } from "@/lib/analytics/events";

/**
 * PLAN.md Phase 3. Wordmark, MENU (the full-screen overlay in NavOverlay)
 * and ⌘K (the CommandPalette) — hides on scroll down, reveals on scroll up.
 * Stays put while either overlay is open so the open trigger never scrolls
 * away from under the user.
 *
 * The blur backdrop lives on a decorative sibling, not on <header> itself,
 * and the hide/reveal animates `top` rather than `transform`: both
 * `backdrop-filter` and `transform` establish a new containing block for
 * `position: fixed` descendants, which would trap NavOverlay's full-screen
 * panel inside the header's own (short) box instead of the viewport.
 */
export function Header({ commandItems = [] }: { commandItems?: CommandItem[] }) {
  const active = activeSection(usePathname());
  const menuOpen = useLabStore((s) => s.menuOpen);
  const commandPaletteOpen = useLabStore((s) => s.commandPaletteOpen);
  const tourOpen = useLabStore((s) => s.tourOpen);
  // The tour points at header buttons, so the header must not slide away mid-tour.
  const hidden = useHideOnScroll(menuOpen || commandPaletteOpen || tourOpen);

  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeaderHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      ref={headerRef}
      style={{ top: hidden ? -headerHeight : 0 }}
      className="sticky z-[var(--z-header)] transition-[top] duration-[var(--duration-medium)] ease-[var(--ease-out-lab)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 border-b border-border bg-bg/80 backdrop-blur-md"
      />

      <nav
        aria-label="Primary"
        className="relative flex items-center justify-between px-[4.6vw] py-3"
      >
        <Link
          href="/"
          onNavigate={returnHome}
          className="flex min-h-11 items-center font-mono text-[10px] sm:text-sm uppercase tracking-wide sm:tracking-widest text-text transition-colors duration-[var(--duration-fast)] hover:text-accent"
        >
          <svg
            width="48"
            height="34"
            viewBox="0 0 52 34"
            fill="none"
            aria-hidden="true"
            className="mr-2 w-7 sm:mr-3 sm:w-12"
          >
            <ellipse
              cx="26"
              cy="17"
              rx="25"
              ry="7"
              transform="rotate(-23 26 17)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle className="fill-accent" cx="43" cy="5" r="4" />
          </svg>
          Aditya Lab
        </Link>

        <div className="web-nav-links flex items-center gap-2">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active === item.href ? "location" : undefined}
              className="mr-5 hidden min-h-11 items-center font-mono text-xs uppercase tracking-widest hover:text-accent aria-[current=location]:text-accent lg:flex"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="mr-0 flex min-h-11 min-w-11 items-center font-mono text-[10px] uppercase hover:text-accent sm:mr-4 sm:text-xs sm:tracking-widest"
          >
            {hero.contact}
          </Link>
          {/* CLAUDE.md §2: the resume is one tap from every page, not buried in the menu. */}
          <a
            href={site.resumePath}
            onClick={() => analytics.resumeClick()}
            className="flex min-h-11 min-w-11 items-center font-mono text-[10px] uppercase hover:text-accent sm:mr-3 sm:text-xs sm:tracking-widest"
          >
            Resume{" "}
            <span aria-hidden="true" className="ml-2 hidden sm:inline">
              ↗
            </span>
          </a>
          <NavOverlay />
          <CommandPalette items={commandItems} />
        </div>
      </nav>
    </header>
  );
}
