export type StationId =
  | "workstation"
  | "neural-core"
  | "automation-engine"
  | "strategy-wall"
  | "experiment-table"
  | "communication-terminal";

export type Station = {
  id: StationId;
  /** Position around the ring, 0-5, in visit order (PLAN.md Phase 13). */
  order: number;
  label: string;
  route: string;
  description: string;
  /** True once the station has its own 3D object — PLAN.md/objects/stations. */
  built: boolean;
};

/**
 * The six Lab stations (PLAN.md Phase 13), each already reachable as a
 * normal route (CLAUDE.md §3.5) — this data only adds the 3D layer's spatial
 * arrangement and copy on top of pages that work without it.
 */
export const stations: Station[] = [
  {
    id: "workstation",
    order: 0,
    label: "Workstation",
    route: "/build",
    description: "See the stack and design decisions behind this site.",
    built: true,
  },
  {
    id: "neural-core",
    order: 1,
    label: "Neural Core",
    route: "/systems#neural-heading",
    description: "Trace five capabilities back to the projects that used them.",
    built: true,
  },
  {
    id: "automation-engine",
    order: 2,
    label: "Automation Engine",
    route: "/systems#automation-heading",
    description: "Follow an input through enrichment, AI and a decision.",
    built: true,
  },
  {
    id: "strategy-wall",
    order: 3,
    label: "Strategy Wall",
    route: "/systems#strategy-heading",
    description: "Follow a launch from market selection to channel strategy.",
    built: true,
  },
  {
    id: "experiment-table",
    order: 4,
    label: "Experiment Table",
    route: "/experiments",
    description: "Explore prototypes, tests and what broke.",
    built: true,
  },
  {
    id: "communication-terminal",
    order: 5,
    label: "Communication Terminal",
    route: "/contact",
    description: "Send a message or ask the lab a question.",
    built: true,
  },
];
