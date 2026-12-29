"use client";

import Link from "next/link";
import { returnHome } from "@/components/navigation/returnHome";
import { useLabStore } from "@/lib/store";
import { NavOverlay } from "@/components/navigation/NavOverlay";
import { CommandPalette } from "@/components/navigation/CommandPalette";
import type { CommandItem } from "@/lib/search";
import { usePathname } from "next/navigation";
import { activeSection } from "@/data/navigation";
import { JourneyNav } from "@/components/navigation/JourneyNav";
import { hero } from "@/data/hero";
import { site } from "@/data/site";
import { analytics } from "@/lib/analytics/events";

export function Header({ commandItems = [] }: { commandItems?: CommandItem[] }) {
  const pathname = usePathname();
  const active = activeSection(pathname);
  const paused = useLabStore((s) => s.paused || s.tourOpen);
  return (
    <header className="site-header sticky top-0 z-[var(--z-header)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 border-b border-border bg-bg/80 backdrop-blur-md"
      />

      <nav aria-label="Primary" className="primary-bar relative">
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

        <JourneyNav active={active} paused={paused} />
        <div className="web-nav-links flex items-center gap-2">
          <Link
            href="/contact"
            data-tour="contact"
            aria-current={active === "/contact" ? "page" : undefined}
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
