import { navigation } from "@/data/navigation";
import {
  getAllProjects,
  getAllExperiments,
  getProject,
  getWorkEntries,
  projectHref,
  workHref,
} from "@/data/queries";
import { isPlaceholder } from "@/data/schema";

import { ASK_THE_LAB_COMMAND_HREF, matchCommands, type CommandItem } from "./commandMatch";
export { ASK_THE_LAB_COMMAND_HREF, type CommandGroup, type CommandItem } from "./commandMatch";
/** Falls back to the artifact id while a title is still a content placeholder. */
const titleOf = (title: string, fallback: string) => (isPlaceholder(title) ? fallback : title);

function buildIndex(): CommandItem[] {
  const routes: CommandItem[] = navigation.map((item) => ({
    id: `route-${item.href}`,
    group: "Navigate",
    label: item.label,
    detail: item.description,
    href: item.href,
  }));

  const askTheLab: CommandItem = {
    id: "ask-the-lab",
    group: "AI",
    label: "Ask the Lab",
    detail: "Ask a question about Aditya",
    href: ASK_THE_LAB_COMMAND_HREF,
  };

  const projects: CommandItem[] = getAllProjects().map((p) => ({
    id: `project-${p.slug}`,
    group: p.kind === "work" ? "Work" : "Projects",
    label: titleOf(p.title, `PROJECT_${p.id}`),
    detail: p.category.join(" / "),
    href: projectHref(p),
  }));

  const jobs: CommandItem[] = getWorkEntries()
    .filter((job) => getProject(job.id)?.kind !== "work")
    .map((job) => ({
      id: `work-${job.id}`,
      group: "Work",
      label: job.company.replace(/ \(.*/, ""),
      detail: job.role,
      href: workHref(job),
    }));

  const experiments: CommandItem[] = getAllExperiments().map((e) => ({
    id: `experiment-${e.slug}`,
    group: "Experiments",
    label: titleOf(e.title, `EXPERIMENT_${e.id}`),
    detail: e.type,
    href: `/experiments/${e.slug}`,
  }));

  return [askTheLab, ...routes, ...projects, ...jobs, ...experiments];
}

/** Built once per module load — the corpus is static build-time content. */
export const commandIndex = buildIndex();

export function searchCommands(query: string, limit = 8, extra: CommandItem[] = []) {
  return matchCommands([...commandIndex, ...extra], query, limit);
}
