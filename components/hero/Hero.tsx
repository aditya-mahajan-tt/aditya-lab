import Link from "next/link";
import { journey } from "@/data/journey";
import { Earth } from "./Earth";
import { site } from "@/data/site";
import { getStoryGraph } from "@/data/webGraph";
import { hero } from "@/data/hero";
import { CoreStage } from "./CoreStage";

export function Hero() {
  const graph = getStoryGraph();
  return (
    <section className="journey" aria-labelledby="hero-heading">
      <CoreStage graph={graph}>
        <h1 id="hero-heading">
          {site.author.split(" ").map((part, i) => (
            <span key={part}>
              {i > 0 ? " " : ""}
              {part}
            </span>
          ))}
        </h1>
        <p className="web-scope">{hero.disciplines}</p>
        <p className="web-lead">{journey.lead}</p>
        <div className="web-background">
          <Link className="earth" href="/about" data-tour="earth">
            <Earth /> {journey.personal}
          </Link>
          <Link href="/about#education">{journey.education}</Link>
        </div>
        <div className="web-actions">
          {graph.points[0] && (
            <Link className="web-feature" href={graph.points[0].href}>
              {hero.caseStudy}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M3 13 13 3M4 3h9v9" />
              </svg>
            </Link>
          )}
          <Link data-projects href="/projects">
            {hero.projects}
          </Link>
        </div>
      </CoreStage>
    </section>
  );
}
