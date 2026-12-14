import Link from "next/link";
import { about } from "@/data/about";
import { site } from "@/data/site";
import { getWebGraph } from "@/data/webGraph";
import { hero } from "@/data/hero";
import { CoreStage } from "./CoreStage";
import { TourTrigger } from "@/components/tour/TourTrigger";

export function Hero() {
  const graph = getWebGraph();
  return (
    <section aria-labelledby="hero-heading">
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
        <p className="web-lead">
          I {about.heroHeadline.charAt(0).toLowerCase() + about.heroHeadline.slice(1)}
        </p>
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
      <div className="container-lab flex min-h-14 items-center justify-between">
        <Link
          href="#lab"
          data-enter
          className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-text-muted hover:text-accent"
        >
          {hero.enter} ↓
        </Link>
        <TourTrigger />
      </div>
    </section>
  );
}
