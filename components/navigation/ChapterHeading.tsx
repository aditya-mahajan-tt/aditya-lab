import { chapters, type Chapter } from "@/data/navigation";

export function ChapterHeading({ href }: { href: Chapter }) {
  const index = chapters.findIndex((chapter) => chapter.href === href);
  const chapter = chapters[index];
  if (!chapter) return null;
  return (
    <p className="chapter-caption label mb-4">
      <span className="text-accent">
        <span className="sr-only">Chapter </span>
        {String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
      </span>
      {chapter.description}
    </p>
  );
}
