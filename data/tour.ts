export type TourStep = { target: string; title: string; body: string; action: string };
export const tourPrompt = { trigger: "Take a short tour" };
export const tourSteps: TourStep[] = [
  {
    target: "accordion",
    action: "See my work at Accordion",
    title: "It started with a question",
    body: "Why do subscribers leave? At Accordion, I ran tests that helped a US media company cut cancellations by 8%.",
  },
  {
    target: "turbotork",
    action: "Read the Turbotork case study",
    title: "I wanted to build the product",
    body: "I co-founded Turbotork and turned paper repair records into software serving 40+ businesses.",
  },
  {
    target: "education",
    action: "Explore my education",
    title: "Back to school",
    body: "I went from chemical engineering at BITS Pilani to studying technology and business at Masters’ Union.",
  },
  {
    target: "mezzala",
    action: "Compare two formations",
    title: "What if I tried another formation?",
    body: "That question became Mezzala. I built a football simulator so I could test tactics without playing through a whole season.",
  },
  {
    target: "earth",
    action: "More about me",
    title: "A little more about me",
    body: "Away from football, I love reading, music and travelling. Two subjects I keep coming back to are philosophy and quantum physics.",
  },
  {
    target: "ask",
    action: "Ask a question",
    title: "Ask the Lab",
    body: "Ask about a role, project or decision from any page. The answers draw on my portfolio.",
  },
];
