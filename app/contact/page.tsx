import { SurveyHeader } from "@/components/cosmos/SurveyHeader";
import type { Metadata } from "next";
import { site } from "@/data/site";
import { Fill, filled } from "@/components/ui/Placeholder";
import { RevealText } from "@/components/effects/RevealText";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { AskTheLabStatic } from "@/components/ai/AskTheLabStatic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with me.",
  alternates: { canonical: "/contact" },
};

/**
 * Maps a contact link's label to its analytics event (QA_AND_PERFORMANCE.md
 * §8) — plain data, not a callback, since this runs in a Server Component
 * and only serializable props can cross into <TrackedLink>.
 */
function trackingFor(label: string): { event: string; eventProps?: Record<string, string> } {
  switch (label) {
    case "Email":
      return { event: "contact_click", eventProps: { channel: "email" } };
    case "LinkedIn":
      return { event: "contact_click", eventProps: { channel: "linkedin" } };
    case "GitHub":
      return { event: "contact_click", eventProps: { channel: "github" } };
    case "Resume":
      return { event: "resume_click" };
    default:
      return { event: "contact_click" };
  }
}

export default function ContactPage() {
  const links = [
    ...(filled(site.email) ? [{ label: "Email", url: `mailto:${site.email}` }] : []),
    ...site.social.filter((s) => filled(s.url)),
    { label: "Resume", url: "/resume" },
  ];

  return (
    <section className="editorial-intro">
      <div className="container-lab">
        <SurveyHeader subject="communication-terminal">
          <RevealText>
            <p className="label mb-6">COMMUNICATION TERMINAL</p>
            <h1 className="text-[length:var(--text-4xl)] leading-[var(--leading-tight)]">
              Let&rsquo;s build something.
            </h1>

            {!filled(site.email) && (
              <p className="mt-8">
                <Fill value={site.email} />
              </p>
            )}
          </RevealText>
        </SurveyHeader>

        <ul className="mt-6 grid gap-x-10 border-y border-border sm:grid-cols-3">
          {links.map((link) => (
            <li
              key={link.label}
              className={
                link.label === "Email" ? "border-b border-border sm:col-span-3" : undefined
              }
            >
              <TrackedLink
                href={link.url}
                data-cursor={link.url.startsWith("/") ? "interact" : "open"}
                {...trackingFor(link.label)}
                className="flex items-center justify-between py-6 font-mono text-sm uppercase tracking-widest text-text-muted transition-colors hover:text-accent"
              >
                <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
                  {link.label}
                  {link.label === "Email" && (
                    <span className="break-all font-sans text-base sm:text-[length:var(--text-xl)] normal-case tracking-normal text-text">
                      {site.email}
                    </span>
                  )}
                </span>
                <span aria-hidden="true">→</span>
              </TrackedLink>
            </li>
          ))}
        </ul>

        <AskTheLabStatic />
      </div>
    </section>
  );
}
