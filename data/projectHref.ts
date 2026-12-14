import type { Project } from "./schema";
/** The one place a project URL is built: roles live under /work, everything else under /projects. */
export const projectHref = (p: Pick<Project, "kind" | "slug">): string =>
  p.kind === "work" ? `/work/${p.slug}` : `/projects/${p.slug}`;
