import type { Metadata } from "next";
import Image from "next/image";
import { site } from "@/data/site";
import { Fill, filled } from "@/components/ui/Placeholder";
import { TrackedLink } from "@/components/analytics/TrackedLink";

export const metadata: Metadata = {
  title: "Resume",
  description: "Download Aditya Mahajan's resume.",
  alternates: { canonical: "/resume" },
};

/**
 * This route must load in under 1s. It is the single most important page for
 * a recruiter — keep it plain, fast and obvious. No motion, no 3D, ever.
 */
export default function ResumePage() {
  const ready = filled(site.resumePath);

  return (
    <section className="editorial-intro">
      <div className="container-lab">
        <p className="label mb-4">DOCUMENT</p>
        <h1 className="text-[length:var(--text-3xl)]">Resume</h1>

        {ready ? (
          <>
            <TrackedLink
              href={site.resumePath}
              download
              prefetch={false} // a file, not a route: prefetching it 404s
              event="resume_click"
              className="mt-5 inline-flex min-h-11 items-center rounded-sm border border-accent px-6 py-3 font-mono text-xs uppercase tracking-widest text-accent transition-colors duration-200 hover:bg-accent hover:text-bg"
            >
              Download PDF ↓
            </TrackedLink>

            {/* Phones rarely show a PDF inline, so they get the page as an image. */}
            <a href={site.resumePath} className="mt-10 block md:hidden">
              <Image
                src={site.resumeImage}
                alt="Aditya Mahajan’s one-page résumé. Opens the PDF, which has selectable text."
                width={1656}
                height={2339}
                sizes="100vw"
                priority
                className="h-auto w-full"
              />
              <span className="mt-2 inline-flex min-h-11 items-center text-sm text-accent">
                Open full size ↗
              </span>
            </a>

            <object
              data={site.resumePath}
              type="application/pdf"
              className="mt-10 hidden h-[80vh] w-full border border-border md:block"
              aria-label="Resume preview"
            >
              <p className="p-6 text-text-muted">
                Your browser can&rsquo;t display the PDF inline.{" "}
                <a href={site.resumePath} className="inline-flex min-h-11 items-center text-accent underline">
                  Download it instead
                </a>
                .
              </p>
            </object>
          </>
        ) : (
          <p className="mt-8">
            <Fill value={site.resumePath} />
          </p>
        )}
      </div>
    </section>
  );
}
