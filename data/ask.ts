export const askLabel = "Ask the Lab";

// Keep the six instant answers short and traceable to the same entries as
// the case studies. UI and no-JS fallback share these exact answers.
const turbotork = { label: "Turbotork case study", href: "/work/turbotork" };
const accordion = { label: "Accordion on Work", href: "/work#job-accordion" };
const mezzala = { label: "Mezzala case study", href: "/projects/mezzala" };
const thinking = { label: "How he thinks", href: "/thinking" };
export const contact = { label: "Contact Aditya", href: "/contact" };
export const resume = { label: "View résumé", href: "/resume" };

export const instantAnswers = {
  "What is Aditya strongest at?": {
    message:
      "Aditya’s strongest work is turning manual operations into products. At Turbotork, he started with paper job cards and built a digital record of each service. That gave the team the data it needed to track turnaround time and technician workload.",
    links: [turbotork, thinking],
  },
  "What has he built?": {
    message:
      "Aditya built Turbotork’s first fleet service product, which grew to serve 40+ clients and 400+ vehicles. He also built Mezzala, a football tactics simulator where players can test a formation against an engine calibrated on 1,941 real matches.",
    links: [turbotork, mezzala],
  },
  "What did he do at Turbotork and Accordion?": {
    message:
      "As co-founder and Head of Product at Turbotork, Aditya built the MVP himself and hired and led two engineers. At Accordion, he ran A/B tests that cut subscriber churn by 8% and built dashboards tracking 200 initiatives for a US media company. Their value grew from $5.6B to $6.9B in the first year.",
    links: [turbotork, accordion],
  },
  "What technologies does he use?": {
    message:
      "Aditya used Next.js, React, TypeScript and Firebase at Turbotork. At Accordion, he used Python and Databricks to automate workflows, saving 30+ hours a month. He also built Mezzala’s simulation engine in TypeScript and used Python for calibration.",
    links: [turbotork, mezzala],
  },
  "What kind of problems does he enjoy?": {
    message:
      "Aditya likes problems where the data needed to make a decision doesn’t exist yet. At Turbotork, for example, the team couldn’t measure turnaround time until it replaced paper job cards with digital records.",
    links: [thinking, turbotork],
  },
  "Why should I work with him?": {
    message:
      "Aditya could be a good fit for a small team that needs someone to investigate a problem and ship the first product. At Turbotork, he made 40+ field visits with fleet managers and technicians, built the MVP and led two engineers. His analytics work at Accordion also shows how he tests whether a change works.",
    links: [turbotork, accordion],
  },
};

export type SuggestedQuestion = keyof typeof instantAnswers;
export const SUGGESTED_QUESTIONS = Object.keys(instantAnswers) as SuggestedQuestion[];

export function instantAnswer(question: string) {
  const normalize = (q: string) =>
    q
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[?.!]$/, "");
  const key = SUGGESTED_QUESTIONS.find((q) => normalize(q) === normalize(question));
  return key ? instantAnswers[key] : undefined;
}
