/**
 * The homepage tour (components/tour/SiteTour). Copy lives here, not in the
 * component (CLAUDE.md §9). `target` is a `data-tour` attribute value; a step
 * whose target is missing or hidden at start (the ⌘K button below `md`) is
 * dropped for that visitor rather than shown pointing at nothing.
 */
export type TourStep = {
  target: string;
  title: string;
  body: string;
};

export const tourPrompt = {
  chip: "New here? Take a short tour to see what this lab can do.",
  start: "Start tour",
  dismiss: "Not now",
  trigger: "Take a short tour",
};

export const tourSteps: TourStep[] = [
  {
    target: "core",
    title: "The lab at a glance",
    body: "Each galaxy links to a project, a skill or an experiment. Choose AI, Product or Business to trace the connections, or browse the index by name.",
  },
  {
    target: "ask",
    title: "Ask the Lab",
    body: "Ask a question about Aditya's work. Answers come from this site's own content.",
  },
  {
    target: "palette",
    title: "Jump anywhere",
    body: "Press ⌘K (Ctrl+K on Windows) to search every page and project.",
  },
  {
    target: "menu",
    title: "Every section",
    body: "Work, projects, systems, experiments, thinking, about, contact and the resume are all in the menu.",
  },
  {
    target: "lab",
    title: "Walk through the lab",
    body: "Six stations, each also its own page. Explore them here or open one directly.",
  },
  {
    target: "work",
    title: "Where I've worked",
    body: "My roles and what I owned in each. Open one for the details or its case study.",
  },
  {
    target: "contact",
    title: "Say hello",
    body: "Start a conversation whenever you are ready.",
  },
];
