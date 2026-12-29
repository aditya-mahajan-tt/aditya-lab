export type StationId =
  | "workstation"
  | "neural-core"
  | "automation-engine"
  | "strategy-wall"
  | "experiment-table"
  | "communication-terminal";

export type Station = {
  id: StationId;
  /** Position in the list, 0-5. Follows the How I Think loop. */
  order: number;
  label: string;
  /** The How I Think steps (data/thinking.ts) this station shows in use. */
  steps: string[];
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
 *
 * Read in order, the stations walk the eight-step loop once: every step has
 * exactly one station (checked in e2e/lab-environment.spec.ts).
 */
export const stations: Station[] = [
  {
    id: "automation-engine",
    order: 0,
    label: "Automation Engine",
    steps: ["OBSERVE"],
    route: "/systems#automation-heading",
    description: "What can AI handle, and where does a person review the result?",
    example:
      "Follow manual work from paper and phone calls into one shared system. Then step through plan, build, review, QA and deploy to see what gets checked before a change goes live.",
    built: true,
  },
  {
    id: "neural-core",
    order: 1,
    label: "Neural Core",
    steps: ["QUESTION"],
    route: "/systems#neural-heading",
    description: "Which projects show how I work? Follow each skill to a concrete example.",
    example:
      "At Accordion I asked why subscribers were leaving, then tested what would bring them back. Each skill here links to a project where I used it.",
    built: true,
  },
  {
    id: "strategy-wall",
    order: 2,
    label: "Strategy Wall",
    steps: ["UNDERSTAND", "FRAME"],
    route: "/systems#strategy-heading",
    description: "Who would I sell to first, and how would I reach them?",
    example:
      "For goSTOPS, our team asked companies what stopped them booking group trips during the monsoon. That shaped our recommendations on whom to approach.",
    built: true,
  },
  {
    id: "workstation",
    order: 3,
    label: "Workstation",
    steps: ["BUILD"],
    route: "/build",
    description: "How does this portfolio still work if the 3D scene fails?",
    example:
      "I kept the résumé, project links and contact details usable even when the browser can’t load the interactive map.",
    built: true,
  },
  {
    id: "experiment-table",
    order: 4,
    label: "Experiment Table",
    steps: ["TEST", "LEARN"],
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
    steps: ["ITERATE"],
    route: "/contact",
    description: "What should I look at next? Tell me about your problem.",
    example:
      "A new problem starts the loop again. You can reach me by email or LinkedIn, or ask the lab about a specific project.",
    built: true,
  },
];

/** The loop's step labels in order, without pulling data/thinking.ts and zod into the client. */
export const loopSteps = stations.flatMap((station) => station.steps);

export const stationForStep = (step: string) =>
  stations.find((station) => station.steps.includes(step));
