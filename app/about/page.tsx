import type { Metadata } from "next";
import Link from "next/link";
import { journey } from "@/data/journey";
import { education } from "@/data/education";
import { formatRange } from "@/lib/utils/formatDate";
import { about, interests } from "@/data/about";
import { skillGroups } from "@/data/skills";
import type { SkillGroup } from "@/data/schema";
import { Fill } from "@/components/ui/Placeholder";
import { RevealText } from "@/components/effects/RevealText";
import { IdentityMap } from "@/components/about/IdentityMap";
import { MilestoneTimeline } from "@/components/about/MilestoneTimeline";
import { capabilityIcons } from "@/components/icons/CapabilityIcons";

export const metadata: Metadata = {
  title: "About",
  description: "Who I am, how I got here, and what I can actually do.",
  alternates: { canonical: "/about" },
};

type SkillDepthValue = SkillGroup["items"][number]["depth"];

/** data/skills.ts's SkillDepth has two real-world values today (`comfortable`,
 * `working knowledge` — `strong` is unused). Visual weight only, never the
 * printed word (design spec §3.5) — but see the sr-only span below, since
 * color alone isn't a valid signal per DESIGN_SYSTEM.md's contrast rules. */
const depthWeight: Record<SkillDepthValue, string> = {
  comfortable: "text-text",
  "working knowledge": "text-text-muted",
  strong: "text-text",
};

export default function AboutPage() {
  return (
    <>
      <section className="section">
        <div className="container-lab">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="label mb-4">About me</p>
              <h1 className="text-[length:var(--text-3xl)]">Hi, I&rsquo;m Aditya.</h1>
              <p className="prose-lab mt-5 text-[length:var(--text-lg)]">{journey.bio}</p>
              <p className="prose-lab mt-5 text-text-muted">{interests}</p>
            </div>
            <div className="border-l border-accent-dim pl-6 self-center">
              <h2 className="text-[length:var(--text-xl)]">{journey.personalTitle}</h2>
              <p className="prose-lab mt-4 text-text-muted">{journey.personalStory}</p>
              <Link
                href="/projects/mezzala"
                className="mt-3 inline-flex min-h-11 items-center text-accent hover:underline"
              >
                See Mezzala ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="education" className="container-lab scroll-mt-20 border-t border-border py-12">
        <p className="label mb-3">Education</p>
        <h2 className="text-[length:var(--text-2xl)]">{journey.educationTitle}</h2>
        <p className="prose-lab mt-4 text-text-muted">{journey.educationBridge}</p>
        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {[...education].reverse().map((school) => (
            <li key={school.id} className="relative border-t border-border-strong pt-6">
              <span className="absolute -top-1 left-0 size-2 rounded-full bg-accent" />
              <p className="label">
                {formatRange(school.start, school.end)} · {school.location}
              </p>
              <h3 className="mt-3 text-[length:var(--text-lg)]">{school.institution}</h3>
              <p className="mt-2 text-sm text-text-muted">{school.program}</p>
              {school.highlights.slice(0, 1).map((h) => (
                <p key={h.label} className="mt-4 text-sm">
                  <strong className="text-accent">{h.value}</strong> {h.label}
                </p>
              ))}
            </li>
          ))}
        </ol>
        <Link
          href="/projects"
          className="mt-6 inline-flex min-h-11 items-center text-accent hover:underline"
        >
          Explore my projects →
        </Link>
      </section>
      <section className="section border-t border-border">
        <div className="container-lab">
          <IdentityMap>
            <RevealText>
              <h2 id="about-heading" className="text-[length:var(--text-2xl)]">
                How I got here
              </h2>
              <Link
                className="mt-4 inline-flex min-h-11 items-center text-accent hover:underline"
                href="/thinking"
              >
                How I approach problems →
              </Link>
            </RevealText>
          </IdentityMap>
          <RevealText className="mt-10">
            <details>
              <summary className="label inline-flex min-h-11 cursor-pointer items-center text-accent marker:hidden [&::-webkit-details-marker]:hidden">
                Read the longer version →
              </summary>
              <div className="prose-lab mt-6 max-w-[68ch] text-text-muted">
                <Fill value={about.longBio} as="p" />
              </div>
            </details>
          </RevealText>
        </div>
      </section>

      <section className="section border-t border-border" aria-labelledby="timeline-heading">
        <div className="container-lab">
          <RevealText>
            <p className="label mb-4">TIMELINE</p>
            <h2 id="timeline-heading" className="text-[length:var(--text-2xl)]">
              Where the work — and the learning — happened
            </h2>
          </RevealText>

          <RevealText className="mt-12">
            <MilestoneTimeline />
          </RevealText>
        </div>
      </section>

      <section className="section border-t border-border" aria-labelledby="skills-heading">
        <div className="container-lab">
          <RevealText>
            <p className="label mb-4">CAPABILITIES</p>
            <h2 id="skills-heading" className="text-[length:var(--text-2xl)]">
              What I can actually do
            </h2>
          </RevealText>

          <div className="mt-12 divide-y divide-border border-y border-border">
            {skillGroups.map((group) => {
              const Icon = capabilityIcons[group.id];
              return (
                <section
                  key={group.id}
                  className="grid items-start gap-4 py-6 md:grid-cols-[10rem_1fr_1fr] md:gap-10"
                  aria-labelledby={`sg-${group.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-accent" />
                    <h3
                      id={`sg-${group.id}`}
                      className="font-mono text-sm uppercase tracking-widest text-accent"
                    >
                      {group.id}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-text-muted">
                    <Fill value={group.description} />
                  </p>
                  <ul className="flex flex-wrap gap-x-5 gap-y-2">
                    {group.items.map((item) => (
                      <li key={item.name} className={`text-sm ${depthWeight[item.depth]}`}>
                        {item.name}
                        <span className="sr-only"> — {item.depth}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section border-t border-border" aria-labelledby="problems-heading">
        <div className="container-lab">
          <RevealText>
            <p className="label mb-4">PROBLEMS I ENJOY</p>
            <h2 id="problems-heading" className="sr-only">
              Problems I enjoy
            </h2>
            <div className="prose-lab text-[length:var(--text-lg)] text-text-muted">
              <Fill value={about.problemsIEnjoy} as="p" />
            </div>
          </RevealText>
        </div>
      </section>
    </>
  );
}
