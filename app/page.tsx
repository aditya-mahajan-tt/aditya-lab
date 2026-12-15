import Link from "next/link";
import { about } from "@/data/about";
import { thinking } from "@/data/thinking";
import { getFeaturedProjects, getWorkEntries, workHref } from "@/data/queries";
import { formatRange } from "@/lib/utils/formatDate";
import { Fill } from "@/components/ui/Placeholder";
import { Instrument } from "@/components/cosmos/Instrument";
import { Hero } from "@/components/hero/Hero";
import { LabEnvironmentStage } from "@/components/lab/LabEnvironmentStage";
import { RevealText } from "@/components/effects/RevealText";
import { MagneticLink } from "@/components/effects/MagneticButton";
import { ProjectShutter } from "@/components/projects/ProjectShutter";
import { MiniBrain } from "@/components/thinking/MiniBrain";
import { MiniIdentityHub } from "@/components/about/MiniIdentityHub";

/**
 * PLAN.md Phase 5. The homepage stands alone: hero, then a compressed
 * version of the whole site (work, thinking, about, contact) below the
 * fold — a visitor never has to leave "/" to get the gist of everything.
 */
export default function HomePage() {
  const jobs = getWorkEntries();
  const featured = getFeaturedProjects().filter((p) => p.kind !== "work");

  return (
    <>
      <Hero />

      <div id="lab">
        <section
          className="section border-t border-border"
          aria-labelledby="lab-env-heading"
          data-tour="lab"
        >
          <LabEnvironmentStage />
        </section>

        <section
          className="section border-t border-border"
          aria-labelledby="work-heading"
          data-tour="work"
        >
          <div className="container-lab">
            <RevealText>
              <h2 id="work-heading" className="text-[length:var(--text-2xl)]">
                Where I&rsquo;ve worked
              </h2>
            </RevealText>

            <ul className="mt-8 divide-y divide-border border-y border-border">
              {jobs.map((job) => {
                const hasCaseStudy = !workHref(job).startsWith("/work#");
                return (
                  <li key={job.id} className="flex flex-col justify-between gap-3 py-8">
                    <div className="grid items-start gap-5 lg:grid-cols-[1fr_1fr]">
                      <div>
                        <p className="label">{formatRange(job.start, job.end)}</p>
                        <h3 className="mt-3 text-[length:var(--text-xl)]">{job.company}</h3>
                        <p className="mt-1 text-sm text-text-muted">
                          {job.role}
                          {job.location && ` · ${job.location}`}
                        </p>
                      </div>
                      {job.highlights.length > 0 && (
                        <dl className="grid gap-6 sm:grid-cols-2">
                          {job.highlights.slice(0, 2).map((h) => (
                            <div key={h.label}>
                              <dt className="font-mono text-[length:var(--text-2xl)] text-text">
                                {h.value}
                              </dt>
                              <dd className="mt-1 max-w-[16rem] text-sm text-text-muted">
                                {h.label}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                    <Link
                      href={workHref(job)}
                      data-cursor="interact"
                      className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-accent hover:underline"
                    >
                      {hasCaseStudy ? "Read the case study →" : "Details →"}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/work"
              data-cursor="interact"
              className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-accent hover:underline"
            >
              All work →
            </Link>
          </div>
        </section>

        <section className="section border-t border-border" aria-labelledby="projects-heading">
          <div className="container-lab">
            <RevealText>
              <h2 id="projects-heading" className="text-[length:var(--text-2xl)]">
                Selected projects
              </h2>
            </RevealText>

            <ProjectShutter projects={featured} />
          </div>
        </section>

        <section className="section border-t border-border" aria-labelledby="thinking-heading">
          <div className="container-lab lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-center lg:gap-16">
            <RevealText>
              <h2 id="thinking-heading" className="text-[length:var(--text-2xl)]">
                {thinking.heading}
              </h2>
              <p className="prose-lab mt-4 text-text-muted">
                <Fill value={thinking.intro} />
              </p>
              <Link
                href="/thinking"
                data-cursor="interact"
                className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-accent hover:underline"
              >
                See the framework →
              </Link>
            </RevealText>
            {/* Decorative thumbnail, the full version lives on its page. */}
            <RevealText className="mx-auto mt-8 w-full max-w-[400px] lg:mt-0" delay={0.1}>
              <MiniBrain stepCount={thinking.steps.length} />
            </RevealText>
          </div>
        </section>

        <section className="section border-t border-border" aria-labelledby="about-heading">
          <div className="container-lab lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-center lg:gap-16">
            <RevealText>
              <h2 id="about-heading" className="text-[length:var(--text-2xl)]">
                Who I am
              </h2>
              <p className="prose-lab mt-4 text-text-muted">
                <Fill value={about.shortBio} />
              </p>
              <Link
                href="/about"
                data-cursor="interact"
                className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-accent hover:underline"
              >
                Full background →
              </Link>
            </RevealText>
            {/* Decorative thumbnail, the full version lives on its page. */}
            <RevealText className="mx-auto mt-8 w-full max-w-[400px] lg:mt-0" delay={0.1}>
              <MiniIdentityHub still />
            </RevealText>
          </div>
        </section>

        <section
          className="section border-t border-border"
          aria-labelledby="contact-heading"
          data-tour="contact"
        >
          <div className="container-lab grid items-center md:grid-cols-[1fr_32%]">
            <RevealText>
              <h2 id="contact-heading" className="text-[length:var(--text-3xl)]">
                Let&rsquo;s build something.
              </h2>
              <MagneticLink
                href="/contact"
                data-cursor="interact"
                className="mt-8 inline-flex min-h-11 items-center rounded-sm border border-accent px-6 py-3 font-mono text-xs uppercase tracking-widest text-accent transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-bg"
              >
                Start a conversation
              </MagneticLink>
            </RevealText>
            <div className="hidden md:block">
              <Instrument subject="communication-terminal" still />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
