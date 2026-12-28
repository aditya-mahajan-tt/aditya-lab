import type { HeroBody } from "./queries";
import type { PlaneValue } from "./schema";

export const hero = {
  disciplines: "AI × Product × Business",
  caseStudy: "Turbotork case study",
  projects: "Explore Projects",
  contact: "Contact",
  enter: "Enter the Lab",
  index: "Index",
  title: "What I work on, by discipline",
  open: "Expand map",
  close: "Close map",
  error: "Live map unavailable. All destinations are still linked.",
  hint: "Move to fly · Drag to rotate",
  tap: "Tap a star to explore",
  pause: "Pause motion",
  play: "Play motion",
  back: "Back to full map",
  related: "Connected work",
  read: "Read full case study",
  shortNames: { "experiment-001": "AI Lead Gen" } as Record<string, string>,
  modes: { bang: "Big Crunch / Bang", jump: "Quantum jump" },
  filterLabels: { all: "All", ai: "AI", product: "Product", business: "Business" },
};
export type Filter = "all" | PlaneValue;
export type Transit = keyof typeof hero.modes;
export type Position = [number, number, number];
export type Edge = [number, number];

export type WebGraph = {
  points: HeroBody[];
  space: Position[];
  edges: Edge[];
  highlights?: Record<string, { target: string; title: string; detail: string; kind: string }>;
};
