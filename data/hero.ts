import { tagline } from "./positioning";
import type { HeroBody } from "./queries";
import type { PlaneValue } from "./schema";

export const hero = {
  disciplines: tagline,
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
  transitions: "Page transition",
  modes: { bang: "Big Crunch / Bang", jump: "Quantum jump" },
  sections: {
    all: "All",
    work: "Work",
    projects: "Projects",
    skills: "Skills",
    experiments: "Experiments",
  },
  filterLabels: { all: "All", ai: "AI", product: "Product", business: "Business" },
};
export type Filter = keyof typeof hero.sections | PlaneValue;
export function belongsTo(point: HeroBody, filter: Filter) {
  switch (filter) {
    case "all":
      return true;
    case "work":
      return point.href.startsWith("/work");
    case "projects":
      return point.href.startsWith("/projects/") || point.href.startsWith("/systems/");
    case "skills":
      return point.ring === "inner";
    case "experiments":
      return point.href.startsWith("/experiments/");
    default:
      return point.planes.includes(filter);
  }
}
export type Transit = keyof typeof hero.modes;
export type Position = [number, number, number];
export type Edge = [number, number];

export type WebGraph = {
  points: HeroBody[];
  space: Position[];
  edges: Edge[];
  story?: {
    points: HeroBody[];
    space: Position[];
    edges: Edge[];
    stops: typeof import("./journey").journey.nodes;
  };
};
