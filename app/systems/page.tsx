import { systemsSections } from "@/data/navigation";
import { skillGroups } from "@/data/skills";
import { capabilityProjects } from "@/data/capabilities";
import { projectHref } from "@/data/projectHref";
import { SurveyHeader } from "@/components/cosmos/SurveyHeader";
import type { Metadata } from "next";
import { Suspense } from "react";
import { RevealText } from "@/components/effects/RevealText";
import Link from "next/link";
import { StatusChip } from "@/components/experiments/StatusChip";
import { AgentPipeline } from "@/components/systems/AgentPipeline";
import { AutomationEngine } from "@/components/systems/AutomationEngine";
import { NeuralCore } from "@/components/systems/NeuralCore";
import { StrategyWall } from "@/components/systems/StrategyWall";
import { getAllWorkflows } from "@/data/workflowQueries";
import { orbitHeading, orbitIntro } from "@/data/orbit";
import { systemsCopy } from "@/data/systems";
import { OrbitPaths } from "@/components/systems/OrbitPaths";

export const metadata: Metadata = {
  title: "Systems",
  description:
    "Interactive diagrams of how I actually work — automation, strategy and capability, grounded in real projects.",
  alternates: { canonical: "/systems" },
};

export default function SystemsPage() {
  return (
    <>
      <section className="editorial-intro">
        <div className="container-lab">
          <SurveyHeader subject="automation-engine" compact>
            <RevealText>
              <p className="label mb-4">01 — SYSTEMS</p>
              <h1 className="max-md:max-w-[68%] text-[length:var(--text-3xl)]">
                {systemsCopy.title}
              </h1>
              <p className="prose-lab mt-4 text-text-muted">{systemsCopy.intro}</p>
              <nav aria-label="Systems sections" className="mt-4 flex flex-wrap gap-x-4 md:gap-x-6">
                {systemsSections.map((item) => (
                  <a
                    key={item.href}
                    href={item.href.replace("/systems", "")}
                    className="inline-flex min-h-11 items-center text-xs sm:text-sm text-accent hover:underline"
                  >
                    {item.label} ↓
                  </a>
                ))}
              </nav>
            </RevealText>
          </SurveyHeader>
        </div>
      </section>

      <section className="lab-band" aria-labelledby="workflows-heading">
        <div className="container-lab">
          <p id="workflows-heading" className="label">
            02 — WORKFLOWS
          </p>
          {getAllWorkflows().map((w) => (
            <article key={w.slug}>
              <div className="my-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <h2 className="text-[length:var(--text-2xl)]">
                  {w.slug === "orbit" ? orbitHeading : w.title}
                </h2>
                <StatusChip status={w.status} />
              </div>
              <p className="prose-lab mb-4 text-text-muted">
                {w.slug === "orbit" ? orbitIntro : w.summary}
              </p>
              {w.slug === "orbit" && <OrbitPaths workflow={w} showDetails />}
              <Link href={`/systems/${w.slug}`} className="lab-link mt-3">
                Full technical diagram and write-up →
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="lab-band" aria-labelledby="automation-heading">
        <div className="container-lab">
          <div className="lab-pair">
            <div>
              <p className="label">03 — AUTOMATION</p>
              <h2 id="automation-heading" className="lab-title">
                {systemsCopy.automation}
              </h2>
              <p className="text-text-muted">{systemsCopy.operations}</p>
              <Link href="/work/turbotork" className="lab-link mt-3">
                Explore Turbotork →
              </Link>
            </div>
            <AgentPipeline />
          </div>
          <details className="lab-disclosure mt-3">
            <summary>Automation Engine · explore the six stages</summary>
            <AutomationEngine />
          </details>
        </div>
      </section>
      <section className="lab-band" aria-labelledby="strategy-heading">
        <div className="container-lab">
          <div className="lab-pair">
            <div>
              <p className="label">04 — STRATEGY</p>
              <h2 id="strategy-heading" className="lab-title">
                {systemsCopy.strategy}
              </h2>
              <p className="text-text-muted">{systemsCopy.research}</p>
              <Link className="lab-link mt-3" href="/projects/gostops-gtm">
                Read the goSTOPS case study →
              </Link>
            </div>
            <div>
              <p className="label mb-5">Audience / Offer</p>
              <dl className="space-y-5">
                {systemsCopy.offers.map(([audience, offer], index) => (
                  <div key={audience} className="grid items-baseline gap-1 sm:grid-cols-2 sm:gap-6">
                    <dt className={index === 0 ? "text-accent" : undefined}>
                      {index === 0 && <span className="sr-only">Primary audience · </span>}
                      {audience}
                    </dt>
                    <dd className="text-sm text-text-muted">{offer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <details className="lab-disclosure mt-3">
            <summary>Strategy Wall · explore the launch plan</summary>
            <StrategyWall />
          </details>
        </div>
      </section>
      <section className="lab-band" aria-labelledby="neural-heading">
        <div className="container-lab">
          <p className="label">05 — CAPABILITY</p>
          <h2 id="neural-heading" className="lab-title">
            {systemsCopy.skills}
          </h2>
          <div>
            {/* NeuralCore reads `?capability=` via useSearchParams, which Next
                requires to be wrapped in Suspense so the rest of the (static)
                page isn't forced into fully dynamic rendering. */}
            <Suspense
              fallback={
                <div className="divide-y divide-border">
                  {skillGroups.map((group) => (
                    <details key={group.id}>
                      <summary className="flex min-h-11 cursor-pointer items-center font-mono text-sm text-accent">
                        {group.id} +
                      </summary>
                      <p className="text-text-muted">{group.description}</p>
                      <div className="flex flex-wrap gap-x-4 md:gap-x-6">
                        {capabilityProjects(group.id).map((p) => (
                          <Link
                            className="inline-flex min-h-11 items-center underline"
                            key={p.slug}
                            href={projectHref(p)}
                          >
                            {p.title}
                          </Link>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              }
            >
              <NeuralCore />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
