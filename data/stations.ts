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
  example: string;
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
    description: "How does this portfolio still work if the 3D scene fails?",
    example:
      "I kept the résumé, project links and contact details usable even when the browser can’t load the interactive map.",
    built: true,
  },
  {
    id: "neural-core",
    order: 1,
    label: "Neural Core",
    route: "/systems#neural-heading",
    description: "Which projects show how I work? Follow each skill to a concrete example.",
    example:
      "At Accordion I ran tests to understand why subscribers left. At Turbotork I built the first version of the product and hired the engineers who helped expand it.",
    built: true,
  },
  {
    id: "automation-engine",
    order: 2,
    label: "Automation Engine",
    route: "/systems#automation-heading",
    description: "What can AI handle, and where does a person review the result?",
    example:
      "At Turbotork I split engineering tasks into five steps. An approved plan guides the build, and the team can review the change before it goes live.",
    built: true,
  },
  {
    id: "strategy-wall",
    order: 3,
    label: "Strategy Wall",
    route: "/systems#strategy-heading",
    description: "Who would I sell to first, and how would I reach them?",
    example:
      "For goSTOPS, our team asked companies what stopped them booking group trips during the monsoon. That shaped our recommendations on whom to approach.",
    built: true,
  },
  {
    id: "experiment-table",
    order: 4,
    label: "Experiment Table",
    route: "/experiments",
    description: "What happened when I tried automating the search for customers?",
    example:
      "My prototype found leads and drafted messages. It saved time, but deciding which leads were worth pursuing still took human judgment.",
    built: true,
  },
  {
    id: "communication-terminal",
    order: 5,
    label: "Communication Terminal",
    route: "/contact",
    description: "Working on a similar problem? Tell me about it.",
    example:
      "I’m interested in product, AI and entrepreneurship. You can reach me by email or LinkedIn, or ask the lab about a specific project.",
    built: true,
  },
];
