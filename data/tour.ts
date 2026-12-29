import { chapters, type Chapter } from "./navigation";

export type TourStep = { target: string; title: string; body: string; action: string };
export const tourPrompt = { trigger: "Take a short tour" };

const stops: Record<Chapter, TourStep[]> = {
  "/work": [
    {
      target: "accordion",
      action: "See my work at Accordion",
      title: "Why do subscribers leave?",
      body: "At Accordion, I tested different ways to bring subscribers back. Cancellations fell by 8%. I wanted to own the decision about what to build next.",
    },
    {
      target: "turbotork",
      action: "Read the Turbotork case study",
      title: "Is my vehicle ready?",
      body: "Fleet managers had to call a garage to find out. I co-founded Turbotork and built a shared repair record. More than 40 businesses used it.",
    },
  ],
  "/projects": [
    {
      target: "mezzala",
      action: "Compare two formations",
      title: "What if I tried another formation?",
      body: "Sometimes I’m my own first user. I built Mezzala to replay a football match with different tactics and see what changed.",
    },
  ],
  "/lab": [
    {
      target: "lab",
      action: "Explore Lab Stations",
      title: "Which decisions should AI make?",
      body: "At Turbotork I built an AI workflow for two engineers. In the lab you can follow a task through the system and see where a person steps in.",
    },
  ],
  "/about": [
    {
      target: "education",
      action: "Explore my education",
      title: "Why go back to school?",
      body: "I studied chemical engineering at BITS Pilani. After running product at Turbotork, I went to Masters’ Union to study the business side of building technology.",
    },
    {
      target: "earth",
      action: "More about me",
      title: "Away from the lab",
      body: "I love reading, music and travelling. Two subjects I keep coming back to are philosophy and quantum physics.",
    },
  ],
};

export const tourSteps: TourStep[] = [
  ...chapters.flatMap(({ href }) => stops[href]),
  {
    target: "contact",
    action: "Get in touch",
    title: "Let’s talk",
    body: "If you’re working on a product, an AI workflow or a new venture, I’d love to hear what you’re trying to solve.",
  },
];
