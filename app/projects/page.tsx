import { ChapterHeading } from "@/components/navigation/ChapterHeading";
import { SurveyHeader } from "@/components/cosmos/SurveyHeader";
import { journey } from "@/data/journey";
import type { Metadata } from "next";
import { ProjectArchive } from "@/components/projects/ProjectArchive";
import { getArchive } from "@/components/projects/archiveItem";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Things built and shipped, and case studies across strategy, product, AI and automation.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <section className="py-12 md:py-16">
      <div className="container-lab">
        <SurveyHeader subject="archive">
          <ChapterHeading href="/projects" />
          <h1 className="text-[length:var(--text-3xl)]">Projects</h1>
          <p className="prose-lab mt-4 max-w-[48ch] text-text-muted">{journey.projects}</p>
        </SurveyHeader>
        <ProjectArchive items={getArchive()} />
      </div>
    </section>
  );
}
