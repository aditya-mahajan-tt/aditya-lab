import { ProjectExplainer } from "./ProjectExplainer";
import { ProjectEvidence } from "./ProjectEvidence";
import { briefs } from "@/data/journey";
import { ConnectedWeb } from "@/components/hero/ConnectedWeb";
import Link from "next/link";
import type { Project } from "@/data/schema";
import { ProjectNavigation } from "./ProjectNavigation";
import { Fill, filled } from "@/components/ui/Placeholder";
import { HashTarget } from "@/components/effects/HashTarget";
import { RevealText } from "@/components/effects/RevealText";
import { ProcessDiagram } from "@/components/systems/ProcessDiagram";

/** The nine-section case study body shared by /work/[slug] and /projects/[slug]. */
export function ProjectDetail({ project }: { project: Project }) {
  const brief = briefs[project.slug];
  const work = project.kind === "work";
  const isMezzala = project.slug === "mezzala";
  const paired = !isMezzala && !work && !!brief;

  /** The nine-section case study structure. Sections with no content are omitted. */
  const sections: Array<{ n: string; label: string; body?: string | string[] }> = [
    { n: "01", label: "CONTEXT", body: project.context },
    { n: "02", label: "PROBLEM", body: project.problem },
    { n: "03", label: "ROLE", body: project.role },
    { n: "04", label: "THINKING", body: project.thinking },
    { n: "05", label: "APPROACH", body: project.approach },
    { n: "06", label: "EXECUTION", body: project.execution },
    { n: "07", label: "OUTCOME", body: project.outcome },
    { n: "08", label: "LEARNING", body: project.learnings.length ? project.learnings : undefined },
    { n: "09", label: "REFLECTION", body: project.reflection },
  ];

  return (
    <article>
      <HashTarget />
      <header className="container-lab py-8 md:py-14">
        <Link
          href={work ? "/work" : "/projects"}
          className="inline-flex items-center min-h-11 text-sm text-accent hover:underline"
        >
          ← {work ? "Work" : "Projects"}
        </Link>
        <div
          className={
            project.slug === "turbotork"
              ? "mt-5 grid items-center gap-10 md:grid-cols-2 lg:gap-20"
              : "mt-5"
          }
        >
          <div className={isMezzala ? "explainer-intro" : paired ? "lab-pair" : "max-w-[68ch]"}>
            <div>
              <p className="label mb-4">
                {brief?.role ?? project.subtitle} · {project.year}
              </p>
              <h1 className="text-[length:var(--text-3xl)]">{project.title}</h1>
              <p className="mt-5 text-[length:var(--text-lg)]">{brief?.why ?? project.summary}</p>
            </div>
            {isMezzala && <ProjectExplainer slug="mezzala" />}
            <div>
              {brief && (
                <>
                  <h2
                    className={
                      paired ? "editorial-heading flex items-center gap-3" : "label mt-7 text-accent"
                    }
                  >
                    {paired && (
                      <span
                        className="signal-glow size-2 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    {brief.label}
                  </h2>
                  <p className="mt-3 text-text-muted">{brief.evidence}</p>
                </>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {project.links
                  .filter((l) => filled(l.url))
                  .map((l) => (
                    <a
                      href={l.url}
                      key={l.url}
                      className="inline-flex min-h-11 items-center rounded-sm bg-accent px-5 font-medium text-bg hover:bg-text"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                {work && (
                  <Link
                    href="/systems#agent-pipeline"
                    className="inline-flex min-h-11 items-center text-accent hover:underline"
                  >
                    See the AI workflow →
                  </Link>
                )}
              </div>
            </div>
          </div>
          {project.slug === "turbotork" && <ProjectEvidence slug={project.slug} />}
        </div>
      </header>
      {isMezzala && (
        <div className="container-lab border-t border-border py-10">
          <ProjectEvidence slug={project.slug} />
        </div>
      )}
      {/* Native disclosures can acquire an open attribute before hydration.
          Keep that browser-owned state when a visitor opens one immediately. */}
      <details
        suppressHydrationWarning
        className="case-more border-t border-border"
        id="case-study"
      >
        <summary className="container-lab flex min-h-16 items-center justify-between py-4 text-[length:var(--text-lg)] hover:text-accent">
          Read the full case study
        </summary>
        <div className="container-lab pb-10">
          <div className="grid gap-8 lg:grid-cols-2">
            <p className="prose-lab">
              <Fill value={project.summary} />
            </p>
            {project.metrics && project.metrics.length > 0 && (
              <dl className="divide-y divide-border border-y border-border">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="grid grid-cols-[minmax(6rem,1fr)_2fr] items-center gap-4 py-4"
                  >
                    <dt className="col-start-2 text-sm">
                      {metric.label}
                      {metric.note && <span className="block text-text-muted">{metric.note}</span>}
                    </dt>
                    <dd className="col-start-1 row-start-1 font-mono text-[length:var(--text-xl)] text-accent">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
            <div>
              <dt className="label">Year</dt>
              <dd className="mt-1 font-mono text-sm">{project.year}</dd>
            </div>
            <div>
              <dt className="label">Status</dt>
              <dd className="mt-1 font-mono text-sm">{project.status}</dd>
            </div>
            <div>
              <dt className="label">Categories</dt>
              <dd className="mt-1 font-mono text-sm">{project.category.join(" / ")}</dd>
            </div>
            {project.tools.length > 0 && (
              <div>
                <dt className="label">Tools</dt>
                <dd className="mt-1 font-mono text-sm">{project.tools.join(" · ")}</dd>
              </div>
            )}
          </dl>
        </div>

        {project.process && project.process.length > 0 && (
          <section className="border-t border-border py-12" aria-label="Process">
            <div className="container-lab">
              <RevealText>
                <p className="label mb-6">PROCESS</p>
                <ProcessDiagram steps={project.process} />
              </RevealText>
              {/* Real accessible content, for screen readers and JS off. ProcessDiagram
                now renders a real diagram at every breakpoint (a vertical stack below
                `md`, the serpentine layout at `md` and up) rather than being hidden
                below `md`, so this stays screen-reader-only everywhere — otherwise it
                would duplicate the mobile diagram's content visibly. */}
              <ol className="sr-only mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs uppercase tracking-widest">
                {project.process.map((step, i) => (
                  <li key={step.label} className="flex items-center gap-3">
                    <span className="text-text">{step.label}</span>
                    {i < project.process!.length - 1 && <span className="text-text-faint">→</span>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {sections
          .filter((s) => s.body !== undefined)
          .map(({ n, label, body }, index) => (
            <section
              key={n}
              id={label.toLowerCase()}
              className="case-section border-t border-border py-10"
              aria-labelledby={`s-${n}`}
            >
              <div className="container-lab">
                <RevealText>
                  <h2 id={`s-${n}`} className="editorial-heading mb-4 flex items-baseline gap-3">
                    <span className="label text-accent">{String(index + 1).padStart(2, "0")}</span>
                    {label.charAt(0) + label.slice(1).toLowerCase()}
                  </h2>
                  <div
                    className={
                      label === "OUTCOME" || label === "PROBLEM"
                        ? "prose-lab text-[length:var(--text-lg)]"
                        : "prose-lab text-text-muted"
                    }
                  >
                    {Array.isArray(body) ? (
                      <ul className="space-y-4">
                        {body.map((text, i) => (
                          <li className="flex gap-4" key={i}>
                            <span className="text-accent">—</span>
                            <Fill value={text} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Fill value={body!} as="p" />
                    )}
                  </div>
                </RevealText>
              </div>
            </section>
          ))}
      </details>
      <details suppressHydrationWarning className="case-more border-t border-border">
        <summary className="container-lab flex min-h-16 items-center justify-between py-4 text-[length:var(--text-lg)] hover:text-accent">
          Explore related work on the map
        </summary>
        <ConnectedWeb id={`project-${project.id}`}>
          <h2 className="text-[length:var(--text-2xl)]">{project.title}</h2>
        </ConnectedWeb>
      </details>
      {work ? (
        <nav
          aria-label="Work navigation"
          className="container-lab flex flex-wrap justify-between gap-4 border-t border-border py-8"
        >
          <Link
            href="/work#job-accordion"
            className="inline-flex min-h-11 items-center hover:text-accent"
          >
            ← My role at Accordion
          </Link>
          <Link
            href="/projects/mezzala"
            className="inline-flex min-h-11 items-center text-accent hover:underline"
          >
            Next project · Mezzala →
          </Link>
        </nav>
      ) : (
        <ProjectNavigation slug={project.slug} />
      )}
    </article>
  );
}
