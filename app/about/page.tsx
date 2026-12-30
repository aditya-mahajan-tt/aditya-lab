import { ChapterHeading } from "@/components/navigation/ChapterHeading";
import type { Metadata } from "next";
import Link from "next/link";
import { journey } from "@/data/journey";
import { interestGroups } from "@/data/about";
import { RevealText } from "@/components/effects/RevealText";
import { EducationPanel } from "@/components/about/EducationPanel";
import { IdentityMap } from "@/components/about/IdentityMap";
import { MilestoneTimeline } from "@/components/about/MilestoneTimeline";
import { Earth } from "@/components/hero/Earth";

export const metadata: Metadata = {
  title: "About",
  description: journey.bio,
  alternates: { canonical: "/about" },
};

const band = "scroll-mt-16 border-t border-border py-12 md:py-16";

export default function AboutPage() {
  return (
    <>
      <section className="py-12 md:py-16" aria-label="Summary and timeline">
        <div className="container-lab">
          <ChapterHeading href="/about" />
          <div className="grid gap-x-12 gap-y-5 lg:grid-cols-2">
            <h1 className="text-[length:var(--text-3xl)]">I’m Aditya Mahajan.</h1>
            <div>
              <p className="prose-lab text-[length:var(--text-lg)]">{journey.bio}</p>
              <p className="prose-lab mt-4 text-text-muted">{journey.turningPoint}</p>
              <Link
                href="/work/turbotork"
                className="mt-3 inline-flex min-h-11 items-center text-accent hover:underline"
              >
                Inside Turbotork →
              </Link>
            </div>
          </div>
          <MilestoneTimeline />
        </div>
      </section>

      <section className={band} id="education" aria-labelledby="education-heading">
        <div className="container-lab">
          <RevealText>
            <p className="label mb-4">Education</p>
            <h2 id="education-heading" className="text-[length:var(--text-2xl)]">
              {journey.educationTitle}
            </h2>
            <p className="prose-lab mt-4 text-text-muted">{journey.educationBridge}</p>
          </RevealText>
          <EducationPanel />
        </div>
      </section>

      <section className={band} aria-labelledby="decisions-heading">
        <div className="container-lab">
          <h2 id="decisions-heading" className="text-[length:var(--text-2xl)]">
            Six decisions behind my work
          </h2>
          <IdentityMap />
        </div>
      </section>

      <section className={band} aria-labelledby="interests-heading">
        <div className="container-lab grid gap-10 md:grid-cols-2 lg:gap-20">
          <div>
            <h2
              id="interests-heading"
              className="flex items-center gap-4 text-[length:var(--text-xl)]"
            >
              <span className="earth">
                <Earth />
              </span>{" "}
              Interests
            </h2>
            <dl className="mt-5 divide-y divide-border border-y border-border">
              {interestGroups.map((group) => (
                <div key={group.label} className="grid grid-cols-2 gap-4 py-3">
                  <dt className="text-text-muted">{group.label}</dt>
                  <dd>{group.items}</dd>
                </div>
              ))}
            </dl>
            <p className="prose-lab mt-5 text-text-muted">{journey.personalStory}</p>
            <Link
              href="/projects/mezzala"
              className="mt-3 inline-flex min-h-11 items-center text-accent hover:underline"
            >
              See Mezzala →
            </Link>
          </div>
          <div>
            <h2 className="text-[length:var(--text-xl)]">What I’m exploring now</h2>
            <p className="prose-lab mt-4 text-text-muted">{journey.principle}</p>
            <div className="mt-3 flex flex-wrap gap-x-6">
              <Link
                href="/systems/orbit"
                className="inline-flex min-h-11 items-center text-accent hover:underline"
              >
                Explore ORBIT →
              </Link>
              <Link href="/contact" className="inline-flex min-h-11 items-center hover:text-accent">
                Get in touch ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
