import { PathSelector } from "@/components/ui/PathSelector";
import { orbitHeading } from "@/data/orbit";
import { OrbitPaths } from "@/components/systems/OrbitPaths";
import { ProjectExplainer } from "@/components/projects/ProjectExplainer";
import { ProjectNavigation } from "@/components/projects/ProjectNavigation";
import { SurveyHeader } from "@/components/cosmos/SurveyHeader";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getAllWorkflows, getWorkflow } from "@/data/workflowQueries";
import { stripDraftMarker } from "@/data/schema";
import { Fill } from "@/components/ui/Placeholder";
import { RevealText } from "@/components/effects/RevealText";
import { StatusChip } from "@/components/experiments/StatusChip";
import { WorkflowDiagram } from "@/components/systems/WorkflowDiagram";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllWorkflows().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const w = getWorkflow(slug);
  if (!w) return {};
  return {
    title: w.slug === "orbit" ? orbitHeading : w.title,
    description: stripDraftMarker(w.summary),
    alternates: { canonical: `/systems/${w.slug}` },
  };
}

function Section({ n, label, children }: { n: string; label: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-14" aria-labelledby={`s-${n}`}>
      <div className="container-lab">
        <RevealText>
          <h2 id={`s-${n}`} className="editorial-heading mb-6 flex items-baseline gap-4">
            <span className="label text-accent">{n}</span>
            {label}
          </h2>
        </RevealText>
        {children}
      </div>
    </section>
  );
}

export default async function WorkflowPage({ params }: Params) {
  const { slug } = await params;
  const w = getWorkflow(slug);
  if (!w) notFound();

  const runsOn = w.integrations.find((i) => i.access === "runs on");

  return (
    <article>
      <header className="py-8 md:py-14">
        <div className="container-lab">
          <Link
            className="inline-flex min-h-11 items-center text-sm text-accent hover:underline"
            href="/projects"
          >
            ← Projects
          </Link>
          <div className="explainer-intro mt-5">
            <RevealText>
              <p className="label mb-4">
                WORKFLOW_{w.id} · {w.year}
              </p>
              <h1 className="text-[length:var(--text-3xl)]">
                <Fill value={w.slug === "orbit" ? orbitHeading : w.title} />
              </h1>
              {w.subtitle && (
                <p className="mt-2 text-[length:var(--text-lg)] text-text-muted">{w.subtitle}</p>
              )}
            </RevealText>
            {w.slug === "orbit" && <ProjectExplainer slug={w.slug} />}
            <RevealText>
              <p className="prose-lab mt-4 md:mt-8 text-[length:var(--text-lg)]">
                <Fill value={w.summary} />
              </p>
              <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
                <div>
                  <dt className="label">Status</dt>
                  <dd className="mt-1">
                    <StatusChip status={w.status} />
                  </dd>
                </div>
                {runsOn && (
                  <div>
                    <dt className="label">Runs on</dt>
                    <dd className="mt-1 font-mono text-sm">{runsOn.name}</dd>
                  </div>
                )}
              </dl>
            </RevealText>
          </div>
        </div>
      </header>

      <Section n="01" label="Why I built it">
        <SurveyHeader subject="strategy-wall">
          <RevealText>
            <p className="prose-lab text-[length:var(--text-lg)] text-text-muted">
              <Fill value={w.why} />
            </p>
          </RevealText>
        </SurveyHeader>
      </Section>

      <Section n="02" label="How it runs">
        {w.slug === "orbit" && <OrbitPaths workflow={w} />}
        <details className="lab-disclosure mt-4" id="technical-flow">
          <summary>Explore all {w.nodes.length} steps and connections</summary>
          <WorkflowDiagram workflow={w} />
        </details>
      </Section>

      <Section n="03" label="What the checks prevent">
        <PathSelector
          name="checks"
          legend="Checks by task"
          options={Array.from(new Set(w.checks.map((c) => c.task)), (task) => ({
            label: task,
            content: (
              <dl className="grid gap-x-12 md:grid-cols-2">
                {w.checks
                  .filter((c) => c.task === task)
                  .map((c) => (
                    <div
                      key={c.rule}
                      className="grid content-start gap-2 border-t border-border py-5"
                    >
                      <dt className="text-[length:var(--text-lg)]">{c.rule}</dt>
                      <dd className="prose-lab text-text-muted">
                        <Fill value={c.prevents} />
                      </dd>
                    </div>
                  ))}
              </dl>
            ),
          }))}
        />
      </Section>

      <Section n="04" label={`What ${w.title} can access`}>
        {Array.from(new Set(w.integrations.map((i) => i.access)), (access) => {
          const tools = w.integrations.filter((i) => i.access === access);
          return (
            <details key={access} className="lab-disclosure border-t border-border py-2">
              <summary className="w-full">
                <span className="grid flex-1 items-baseline gap-2 py-2 md:grid-cols-[12rem_1fr]">
                  <span className="label text-accent">{access}</span>
                  <span className="text-base text-text">
                    {tools.map((i) => i.name).join(" · ")}
                  </span>
                </span>
              </summary>
              <dl className="grid gap-4 py-4">
                {tools.map((i) => (
                  <div key={i.name} className="grid gap-2 md:grid-cols-[12rem_1fr]">
                    <dt>{i.name}</dt>
                    <dd className="prose-lab text-text-muted">
                      <Fill value={i.note} />
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          );
        })}
      </Section>

      <Section n="05" label="Design principles">
        <RevealText>
          <ul className="grid gap-x-12 gap-y-8 lg:grid-cols-3">
            {w.principles.map((p) => (
              <li key={p.title}>
                <h3 className="text-[length:var(--text-lg)]">{p.title}</h3>
                <p className="prose-lab mt-2 text-text-muted">
                  <Fill value={p.body} />
                </p>
              </li>
            ))}
          </ul>
        </RevealText>
      </Section>

      <Section n="06" label="Where it stops">
        <RevealText>
          <ul className="prose-lab space-y-4 text-[length:var(--text-lg)] text-text-muted">
            {w.limits.map((l, i) => (
              <li key={i} className="flex gap-4">
                <span className="text-accent">—</span>
                <Fill value={l} />
              </li>
            ))}
          </ul>
        </RevealText>
      </Section>

      {w.reflection && (
        <Section n="07" label="Reflection">
          <RevealText>
            <p className="prose-lab text-[length:var(--text-lg)] text-text-muted">{w.reflection}</p>
          </RevealText>
        </Section>
      )}

      <ProjectNavigation slug={w.slug} />
    </article>
  );
}
