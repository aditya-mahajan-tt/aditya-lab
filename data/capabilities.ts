import { getAllProjects } from "./queries";
/**
 * Which real project categories (data/projects.ts) each capability group
 * connects to. This organises existing tags — it invents no new facts.
 */
const CAPABILITY_CATEGORIES: Record<string, string[]> = {
  THINK: ["Strategy", "Segmentation"],
  BUILD: ["Product", "Creative"],
  AUTOMATE: ["Automation"],
  INTELLIGENCE: ["AI"],
  GROW: ["Marketing", "Growth"],
};

export function capabilityProjects(capability: string) {
  return getAllProjects().filter((p) =>
    (CAPABILITY_CATEGORIES[capability] ?? []).some((cat) => p.category.includes(cat)),
  );
}
