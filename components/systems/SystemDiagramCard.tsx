import { FlightPath } from "./FlightPath";
import Link from "next/link";
import { Fill } from "@/components/ui/Placeholder";
import { getProject, projectHref } from "@/data/queries";

import type { SystemDiagram } from "@/data/schema";

export function SystemDiagramCard({
  diagram,
  animated = false,
}: {
  diagram: SystemDiagram;
  animated?: boolean;
}) {
  const relatedProject = diagram.relatedProjectSlug
    ? getProject(diagram.relatedProjectSlug)
    : undefined;
  const related =
    diagram.relatedLink ??
    (relatedProject
      ? { label: relatedProject.title, url: projectHref(relatedProject) }
      : undefined);

  return (
    <div>
      <p className="prose-lab max-w-[60ch] text-[length:var(--text-lg)] text-text-muted">
        <Fill value={diagram.description} />
      </p>

      <FlightPath title={diagram.title} steps={diagram.nodes} animated={animated} />
      {related && (
        <Link
          href={related.url}
          className="label mt-6 inline-flex min-h-11 items-center gap-2 text-accent transition-colors duration-[var(--duration-fast)] hover:text-accent-dim"
        >
          {relatedProject ? "SEE THE CASE STUDY: " : "SEE MORE: "}
          <Fill value={related.label} /> →
        </Link>
      )}
    </div>
  );
}
