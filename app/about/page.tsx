import { ChapterHeading } from "@/components/navigation/ChapterHeading";
import type { Metadata } from "next";
import Link from "next/link";
import { journey } from "@/data/journey";
import { interests } from "@/data/about";
import { RevealText } from "@/components/effects/RevealText";
import { IdentityMap } from "@/components/about/IdentityMap";
import { MilestoneTimeline } from "@/components/about/MilestoneTimeline";
import { Earth } from "@/components/hero/Earth";

export const metadata: Metadata = {
  title: "About",
  description: journey.bio,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="py-12 md:py-16">
        <div className="container-lab">
          <IdentityMap>
            <div>
              <ChapterHeading href="/about" />
              <h1 className="text-[length:var(--text-3xl)]">I’m Aditya Mahajan.</h1>
              <p className="prose-lab mt-5 text-[length:var(--text-lg)]">{journey.bio}</p>
              <p className="prose-lab mt-5 text-text-muted">{journey.turningPoint}</p>
              <p className="prose-lab mt-5 text-text-muted">{journey.answer}</p>
              <Link
                href="/work/turbotork"
                className="mt-4 inline-flex min-h-11 items-center text-accent hover:underline"
              >
                Inside Turbotork →
              </Link>
            </div>
          </IdentityMap>
        </div>
      </section>

      <section
        className="py-12 md:py-16 border-t border-border scroll-mt-16"
        id="education"
        aria-labelledby="about-heading"
      >
        <div className="container-lab">
          <RevealText>
            <p className="label mb-4">Education & career</p>
            <h2 id="about-heading" className="text-[length:var(--text-2xl)]">
              {journey.educationTitle}
            </h2>
            <p className="prose-lab mt-4 text-text-muted">{journey.educationBridge}</p>
          </RevealText>
          <MilestoneTimeline />
        </div>
      </section>

      <section
        className="py-12 md:py-16 border-t border-border"
        aria-labelledby="interests-heading"
      >
        <div className="container-lab grid gap-10 md:grid-cols-2 lg:gap-20">
          <div>
            <h2
              id="interests-heading"
              className="flex items-center gap-4 text-[length:var(--text-xl)]"
            >
              <span className="earth">
                <Earth />
              </span>{" "}
              Outside work
            </h2>
            <p className="prose-lab mt-4 text-text-muted">{interests}</p>
            <p className="prose-lab mt-4">{journey.personalStory}</p>
            <Link
              href="/projects/mezzala"
              className="mt-3 inline-flex min-h-11 items-center text-accent hover:underline"
            >
              Try Mezzala →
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
