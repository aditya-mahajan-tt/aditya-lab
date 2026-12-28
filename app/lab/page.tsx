import { hero } from "@/data/hero";
import Link from "next/link";
import { CoreStage } from "@/components/hero/CoreStage";
import { LabEnvironmentStage } from "@/components/lab/LabEnvironmentStage";
import { ProjectShutter } from "@/components/projects/ProjectShutter";
import { getFeaturedProjects } from "@/data/queries";
import { getWebGraph } from "@/data/webGraph";
import { journey } from "@/data/journey";

export const metadata = {
  title: journey.labTitle,
  description: journey.labIntro,
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  const featured = getFeaturedProjects().filter((p) => p.kind !== "work");
  return (
    <>
      <CoreStage graph={getWebGraph()}>
        <h1>{journey.labTitle}</h1>
        <p className="web-lead mt-6">{journey.labIntro}</p>
        <div className="web-actions">
          <Link className="web-feature" href="/work/turbotork">
            {hero.caseStudy}
          </Link>
          <Link href="/projects" data-projects>
            {hero.projects}
          </Link>
          <a href="#stations">Explore stations ↓</a>
        </div>
      </CoreStage>
      <section
        id="stations"
        className="section border-t border-border"
        aria-labelledby="lab-env-heading"
      >
        <LabEnvironmentStage />
      </section>
      {featured.length > 0 && (
        <section className="section container-lab" aria-labelledby="projects-heading">
          <h2 id="projects-heading" className="text-[length:var(--text-2xl)]">
            Selected projects
          </h2>
          <ProjectShutter projects={featured} />
        </section>
      )}
    </>
  );
}
