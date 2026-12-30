import { z } from "zod";
import { EducationEntrySchema } from "./schema";

/**
 * From Aditya_Mahajan_OnePager.pdf (supplied 2026-09-05). Structural facts —
 * institution, program, dates — written directly, no draft marker, same
 * treatment data/experience.ts already gives its own company/role/dates
 * fields. Highlight labels were drafted with a review marker and have
 * since been reviewed and approved by Aditya on 2026-09-07 (marker
 * removed). School-level entries (CBSE X/XII) are excluded per Aditya's
 * decision: higher ed + work only, matching how the resume itself is
 * weighted for a recruiter audience.
 *
 * 2026-12-30: activities and the Quark wording follow the published résumé;
 * Catalysis'T is out of 200 teams (confirmed by Aditya the same day).
 */
const raw = [
  {
    id: "masters-union",
    institution: "Masters' Union",
    shortName: "Masters’ Union",
    program: "Post Graduate Programme in Technology & Business Management (PGP TBM)",
    location: "Gurugram",
    start: "2026",
    note: "25% scholarship — Pankaj Bansal Scholarship for Young Leaders",
    highlights: [{ value: "25%", label: "Pankaj Bansal Scholarship for Young Leaders" }],
    activities: [
      {
        title: "Catalysis'T, IIT Guwahati",
        role: "Team lead",
        href: "/projects/kensara-ai-gtm",
        results: [
          { value: "1st", label: "of 200 teams, with a go-to-market and partnership plan for a compliance startup" },
        ],
      },
      {
        title: "Statistics ODC, Masters' Union",
        role: "Case competition",
        results: [
          { value: "Top 10", label: "of 100+ teams, with a growth case for an oral-care brand built in one day" },
        ],
      },
    ],
  },
  {
    id: "bits-pilani",
    institution: "Birla Institute of Technology & Science, Pilani",
    shortName: "BITS Pilani",
    program: "B.E. Chemical Engineering",
    start: "2018",
    end: "2022",
    // Leadership highlights from the same period (Quark / Zephyr Controls,
    // per the resume's "Leadership & Extracurricular" section) — real
    // figures, attached here since they belong to the BITS Pilani years.
    highlights: [
      { value: "₹40L+", label: "raised over two years leading Quark's 100-member team" },
      { value: "1,500+", label: "participants across Zephyr's 20+ sports events" },
    ],
    activities: [
      {
        title: "Quark",
        role: "PR Coordinator",
        results: [
          { value: "₹40L+", label: "raised over two years through registrations, PR drives and accommodation packages" },
          { value: "100", label: "people in the team I led" },
          { value: "20,000+", label: "attendees, reached through 1,000+ student ambassadors" },
        ],
      },
      {
        title: "Zephyr",
        role: "Sports Events Head",
        results: [
          { value: "20+", label: "events run in six days" },
          { value: "50", label: "people in the team I led, across logistics and operations" },
          { value: "1,500+", label: "participants" },
        ],
      },
    ],
  },
];

export const education = z.array(EducationEntrySchema).parse(raw);
