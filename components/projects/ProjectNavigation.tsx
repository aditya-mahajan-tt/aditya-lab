import Link from "next/link";
import { getArchive } from "./archiveItem";

export function ProjectNavigation({ slug }: { slug: string }) {
  const items = getArchive();
  const i = items.findIndex((item) => item.slug === slug);
  if (i < 0) return null;
  const previous = items[i - 1],
    next = items[i + 1];
  return (
    <nav aria-label="Project navigation" className="border-t border-border py-8">
      <div className="container-lab flex flex-wrap justify-between gap-4">
        <Link
          href={previous?.href ?? "/projects"}
          className="inline-flex min-h-11 items-center hover:text-accent"
        >
          ← {previous?.title ?? "All projects"}
        </Link>
        <Link
          href={next?.href ?? "/projects"}
          className="inline-flex min-h-11 items-center text-accent hover:underline"
        >
          {next ? "Next · " + next.title : "All projects"} →
        </Link>
      </div>
    </nav>
  );
}
