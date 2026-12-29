import { SurveyHeader } from "@/components/cosmos/SurveyHeader";
import { journey } from "@/data/journey";
import type { Metadata } from "next";
import Link from "next/link";
import { getProject, getWorkEntries, projectHref } from "@/data/queries";
import { formatRange } from "@/lib/utils/formatDate";

export const metadata: Metadata = {
  title: "Work",
  description: "Where I have worked and what I owned there.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  // Newest first. Entries flagged onWork: false stay on the About timeline only.
  const jobs = getWorkEntries();

  return (
    <section className="py-12 md:py-16">
      <div className="container-lab">
        <SurveyHeader subject="work">
          <h1 className="text-[length:var(--text-3xl)]">Work</h1>
          <p className="prose-lab mt-4 text-text-muted">
            {journey.work}{" "}
            <Link
              className="inline-flex items-center min-h-11 text-accent hover:underline"
              href="/projects"
            >
              Projects
            </Link>
            .
          </p>
        </SurveyHeader>
        <ul className="mt-12 divide-y divide-border border-y border-border">
          {jobs.map((job) => {
            const caseStudy = getProject(job.id);
            return (
              <li key={job.id} className="py-10">
                <article aria-labelledby={`job-${job.id}`}>
                  <p className="label">{formatRange(job.start, job.end)}</p>
                  <h2
                    id={`job-${job.id}`}
                    className="scroll-mt-28 mt-3 text-[length:var(--text-xl)]"
                  >
                    {job.company}
                  </h2>
                  <p className="mt-1 text-text-muted">
                    {job.role}
                    {job.location && ` · ${job.location}`}
                  </p>

                  <p className="prose-lab mt-5">{journey.jobs[job.id]}</p>
                  {job.highlights.length > 0 && (
                    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                      {job.highlights.map((h) => (
                        <div key={h.label}>
                          <dt className="font-mono text-[length:var(--text-lg)] text-accent">
                            {h.value}
                          </dt>
                          <dd className="mt-1 max-w-[16rem] text-sm text-text-muted">{h.label}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <details suppressHydrationWarning className="job-more mt-4">
                    <summary className="inline-flex cursor-pointer min-h-11 items-center text-sm text-accent hover:underline">
                      Responsibilities and tools
                    </summary>
                    <ul className="prose-lab mt-6 space-y-3 text-text-muted">
                      {job.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-4">
                          <span className="text-accent" aria-hidden="true">
                            —
                          </span>
                          {bullet}
                        </li>
                      ))}
                    </ul>

                    {job.tools.length > 0 && (
                      <p className="label mt-6">Tools: {job.tools.join(" · ")}</p>
                    )}
                  </details>
                  {job.id === "accordion" && (
                    <Link
                      className="inline-flex min-h-11 items-center text-accent hover:underline"
                      href="/work/turbotork"
                    >
                      Next, why I co-founded Turbotork →
                    </Link>
                  )}
                  {caseStudy && caseStudy.kind === "work" && (
                    <Link
                      href={projectHref(caseStudy)}
                      data-cursor="view"
                      className="mt-6 inline-flex min-h-11 items-center rounded-sm border border-accent px-4 font-mono text-xs uppercase tracking-widest text-accent hover:bg-accent hover:text-bg"
                    >
                      Read the case study →
                    </Link>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
