import { orbitHeading } from "@/data/orbit";
import type { Project } from "@/data/schema";
import { briefs, projectPaths, projectGroups } from "@/data/journey";
import { getAllWorkflows } from "@/data/workflowQueries";
import type { PlaneValue } from "@/data/schema";
import { getAllProjects, projectHref } from "@/data/queries";

/**
 * One row on /projects. Projects and server-built entries (ORBIT, from the
 * workflow data) share this shape so the client archive never imports
 * data/workflows.ts, which the repo keeps out of client bundles on purpose.
 */
export type ArchiveItem = {
  slug: string;
  number: string;
  stages: string[];
  label: string;
  href: string;
  title: string;
  subtitle?: string;
  summary: string;
  category: string[];
  status: string;
  kind: Project["kind"];
  order: number;
};

const PLANE_CATEGORY: Record<PlaneValue, string> = {
  ai: "AI",
  product: "Product",
  business: "Business",
};

export function getArchive(): ArchiveItem[] {
  const projects = getAllProjects().filter((p) => p.kind !== "work");
  const mezzala = projects.find((p) => p.slug === "mezzala");

  // Workflows already have a full page at /systems/[slug]. Show each as a row
  // linking there, built here (server) so data/workflows.ts stays out of the
  // client bundle. Sorted just after Mezzala.
  const workflowItems: ArchiveItem[] = getAllWorkflows().map((w) => ({
    slug: w.slug,
    number: w.id,
    stages: projectPaths[w.slug] ?? [],
    label: w.year,
    href: `/systems/${w.slug}`,
    title: w.slug === "orbit" ? orbitHeading : w.title,
    subtitle: w.subtitle,
    summary: w.summary,
    category: w.planes.map((plane) => PLANE_CATEGORY[plane]),
    status: w.status,
    kind: "built",
    order: (mezzala?.order ?? 0) + 0.5,
  }));

  const builds: ArchiveItem[] = projects.map((p) => ({
    slug: p.slug,
    number: p.id,
    stages: projectPaths[p.slug] ?? [],
    label: p.year,
    href: projectHref(p),
    title: p.title,
    subtitle: p.kind === "built" ? p.subtitle : (briefs[p.slug]?.role ?? p.subtitle),
    summary: briefs[p.slug]?.why ?? p.summary,
    category: p.category,
    status: p.slug === "adda-d2c" ? "Launched" : p.status,
    kind: p.kind,
    order: p.order,
  }));
  const items = [...builds, ...workflowItems].sort((a, b) => a.order - b.order);
  return projectGroups
    .flatMap((group) => items.filter((item) => item.kind === group.kind))
    .map((item, index) => ({ ...item, number: String(index + 1).padStart(2, "0") }));
}
