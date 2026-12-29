import Link from "next/link";
import { headlineParts } from "@/data/about";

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
        <p className="web-lead">
          I{" "}
          {headlineParts.map(({ text, highlight }, i) =>
            highlight ? (
              <strong key={text} className="whitespace-nowrap font-semibold text-accent">
                {text}
              </strong>
            ) : i === 0 ? (
              text.charAt(0).toLowerCase() + text.slice(1)
            ) : (
              text
            ),
          )}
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
    </section>
  );
}
