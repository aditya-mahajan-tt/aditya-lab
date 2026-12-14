import { ConnectedWeb } from "@/components/hero/ConnectedWeb";
import Link from "next/link";
import type { Project } from "@/data/schema";
import { getProjectNeighbours, projectHref } from "@/data/queries";
import { Fill, filled } from "@/components/ui/Placeholder";
import { RevealText } from "@/components/effects/RevealText";
import { ProcessDiagram } from "@/components/systems/ProcessDiagram";

/** The nine-section case study body shared by /work/[slug] and /projects/[slug]. */
export function ProjectDetail({ project }: { project: Project }) {
  const { previous, next } = getProjectNeighbours(project.slug);

  /** The nine-section case study structure. Sections with no content are omitted. */
  const sections: Array<{ n: string; label: string; body?: string }> = [
    { n: "01", label: "CONTEXT", body: project.context },
    { n: "02", label: "PROBLEM", body: project.problem },
    { n: "03", label: "ROLE", body: project.role },
    { n: "04", label: "THINKING", body: project.thinking },
    { n: "05", label: "APPROACH", body: project.approach },
    { n: "06", label: "EXECUTION", body: project.execution },
    { n: "07", label: "OUTCOME", body: project.outcome },
    { n: "09", label: "REFLECTION", body: project.reflection },
  ];

  return (
    <article>
      <ConnectedWeb id={`project-${project.id}`} read="#case-study">
        <h1>
          <Fill value={project.title} />
        </h1>
        {project.subtitle && (
          <p className="web-scope">
            <Fill value={project.subtitle} />
          </p>
        )}
        <p className="web-lead">
          <Fill value={project.summary} />
        </p>
      </ConnectedWeb>
      <header id="case-study" className="scroll-mt-20 py-12 md:py-16">
        <div className="container-lab">
          <RevealText>
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h2 className="text-[length:var(--text-xl)]">{project.title}</h2>
                {project.links.filter((l) => filled(l.url)).length > 0 && (
                  <div className="mt-6">
                    <ul className="flex flex-wrap gap-4">
                      {project.links
                        .filter((l) => filled(l.url))
                        .map((l) => (
                          <li key={l.url}>
                            <Link
                              href={l.url}
                              data-cursor="open"
                              className="inline-flex min-h-11 items-center rounded-sm border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-text-muted hover:border-accent hover:text-accent"
                            >
                              {l.label} ↗
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
              {project.metrics && project.metrics.length > 0 && (
                <dl className="divide-y divide-border border-y border-border">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="grid grid-cols-[minmax(6rem,1fr)_2fr] items-center gap-4 py-4"
                    >
                      <dt className="col-start-2 text-sm">
                        {metric.label}
                        {metric.note && (
                          <span className="block text-text-muted">{metric.note}</span>
                        )}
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
          </RevealText>
        </div>
      </header>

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
        .map((section) => (
          <section
            key={section.n}
            className="case-section border-t border-border py-10"
            aria-labelledby={`s-${section.n}`}
          >
            <div className="container-lab">
              <RevealText>
                <p className="label mb-4">{section.label}</p>
                <h2 id={`s-${section.n}`} className="sr-only">
                  {section.label}
                </h2>
                <div className="prose-lab text-[length:var(--text-lg)] text-text-muted">
                  <Fill value={section.body!} as="p" />
                </div>
              </RevealText>
            </div>
          </section>
        ))}

      {project.learnings.length > 0 && (
        <section className="case-section border-t border-border py-10" aria-labelledby="s-08">
          <div className="container-lab">
            <RevealText>
              <p className="label mb-4">LEARNING</p>
              <h2 id="s-08" className="sr-only">
                Learning
              </h2>
              <ul className="prose-lab space-y-4 text-[length:var(--text-lg)] text-text-muted">
                {project.learnings.map((l, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="text-accent">—</span>
                    <Fill value={l} />
                  </li>
                ))}
              </ul>
            </RevealText>
          </div>
        </section>
      )}

      <nav aria-label="Project navigation" className="border-t border-border py-10">
        <div className="container-lab flex justify-between gap-6">
          {previous && previous.slug !== project.slug && (
            <Link
              href={projectHref(previous)}
              className="label flex min-h-11 items-center hover:text-accent"
            >
              ← Previous
            </Link>
          )}
          {next && next.slug !== project.slug && (
            <Link
              href={projectHref(next)}
              className="label ml-auto flex min-h-11 items-center hover:text-accent"
            >
              Next →
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
