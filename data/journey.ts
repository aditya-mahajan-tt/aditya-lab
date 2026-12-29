import { accordionLocation } from "./positioning";

// Condensed from about, education, experience and the approved project narratives.
// Keep user-facing outcomes separate from prototypes and recommendations.
export const journey = {
  lead: "I co-founded Turbotork and led product from our first digital repair record to 40+ business customers. I also build AI tools and simulate football matches.",
  education: "BITS Pilani → Masters’ Union",
  personal: "About me",
  chartTitle: "How service times changed",
  chartNote: "Time saved compared with the earlier process",
  formationTitle: "Compare two formations",
  formationNote:
    "Screenshots from Mezzala’s tactics board. Green is your team and orange is the opponent.",
  labTitle: "Lab stations",
  labIntro:
    "How much should an AI decide on its own? Where should a product launch first? These are some of the decisions behind my projects. Each station shows how I approached one.",
  nodes: [
    {
      title: "About me",
      kind: "Profile",
      detail: "Aditya Mahajan",
      href: "/about",
      target: "earth",
    },
    {
      title: "Accordion",
      kind: "Work",
      detail: `2022–24 · ${accordionLocation}`,
      href: "/work#job-accordion",
      target: "accordion",
    },
    {
      title: "Turbotork",
      kind: "Work",
      detail: "2025–26 · Gurugram",
      href: "/work/turbotork",
      target: "turbotork",
    },
    {
      title: "Mezzala",
      kind: "Project",
      detail: "Football tactics simulator",
      href: "/projects/mezzala",
      target: "mezzala",
    },
    {
      title: "BITS Pilani",
      kind: "Education",
      detail: "2018–22",
      secondTitle: "Masters’ Union",
      secondDetail: "2026 · Gurugram",
      href: "/about#education",
      target: "education",
    },
  ],
  bio: "I’m a product manager and co-founder of Turbotork. I built our first product, hired two engineers and led the team as we grew to serve more than 40 businesses.",
  turningPoint:
    "At Accordion, I could show a client why people were leaving and test what brought them back. I wanted to own the next decision too. What should we build, and would anyone pay for it?",
  answer:
    "At Turbotork, the first question was much simpler. Is my vehicle ready? We gave garages and fleet managers a shared record of every repair. More than 1,000 jobs went through it.",
  principle:
    "When I see a team repeating a task, I want to know which parts need a person’s judgment. That question shaped how our engineers used AI at Turbotork. It also led me to build ORBIT for myself.",
  personalTitle: "A question I couldn’t leave alone",
  personalStory:
    "Would a 3-2-5 actually work on a football pitch? I wanted to try a formation without playing through two seasons to find out. So I built Mezzala, where you can replay a match and change the tactics.",
  educationTitle: "From engineering to business",
  educationBridge:
    "At BITS Pilani, I studied chemical engineering and led a 100-person outreach team. After working in analytics and running product at Turbotork, I returned to the classroom at Masters’ Union to study technology and business management.",
  work: "At Accordion, I tested what kept subscribers from leaving. At Turbotork, I went a step further. I co-founded the company, built the first product and led the team that grew it to 40+ customers.",
  projects:
    "I built Mezzala to test football tactics and ORBIT to decide what to tackle each day. With Adda, I tested a different question. Would people pay for a product I sourced and sold myself?",
  jobs: {
    turbotork:
      "Fleet managers had to phone the garage for updates. I built the first version of a service platform, then hired and led two engineers to expand it from job cards to inspections, reports and billing.",
    accordion:
      "A US media company wanted to keep more subscribers. I tested different ways to bring them back and cut cancellations by 8%. I also built dashboards so leaders could track 200 initiatives and spot risks.",
  } as Record<string, string>,
};

type Brief = {
  role: string;
  why: string;
  label: string;
  evidence: string;
};

export const briefs: Record<string, Brief> = {
  turbotork: {
    role: "Co-founder & Head of Product",
    why: "A fleet manager had to call the garage to find out if a vehicle was ready. I built a shared repair record so technicians could log work and customers could check progress.",
    label: "What changed",
    evidence:
      "We served 40+ businesses across 1,000+ jobs. In five months we earned ₹30 lakh+ in total revenue. An AI workflow helped our two engineers increase output per sprint by about 70%.",
  },
  mezzala: {
    role: "Solo project",
    why: "Football fans shouldn’t have to play through a whole season to try one idea. I built a simulator where you pick a squad, set a formation and see how it holds up in a match.",
    label: "What you can try",
    evidence:
      "Play against eight AI managers or a friend, then replay the match. I used data from 1,941 real matches to tune the simulation.",
  },
  leadiq: {
    role: "Solo course project",
    why: "Finding a business to call is easy. Finding a useful reason to call takes research. I built a tool that checks local businesses’ websites for specific problems a salesperson could help fix.",
    label: "Live product",
    evidence:
      "Pick an industry and location to see businesses, website findings and a suggested opening for each conversation.",
  },
  "adda-d2c": {
    role: "Founder",
    why: "Buyers complained about the build quality of popular massage guns. I sourced a product and set up a store to test demand during the festive gifting season.",
    label: "Sales",
    evidence:
      "Over ₹1 lakh in the first two months across online and offline sales, as reported in my résumé.",
  },
  "kensara-ai-gtm": {
    role: "Team lead · Case competition",
    why: "How could a young AI compliance company find its first customers? I led a team of five to test outreach and partnerships with people businesses already trusted.",
    label: "Competition result",
    evidence:
      "We won first place out of 120 teams at IIT Guwahati. Our outreach also led to conversations about pilots.",
  },
  "gostops-gtm": {
    role: "Team research project",
    why: "goSTOPS needed more company bookings during the monsoon. We surveyed teams to learn who would travel and what might stop them.",
    label: "Recommendation",
    evidence:
      "Start with remote and hybrid teams open to hostels. We designed different offers for price-sensitive and weather-conscious buyers.",
  },
  "touchd-gtm": {
    role: "Group coursework",
    why: "We wanted to understand how women choose intimate care products and whether there was room for a new brand.",
    label: "Research and proposal",
    evidence:
      "We surveyed 150 women and compared six brands. We proposed a launch aimed first at newly married women.",
  },
  "pepperfry-experience-index": {
    role: "Team consulting challenge",
    why: "Where might Pepperfry lose a sale in store? Our team compared the shopping experience at three furniture stores in Gurugram.",
    label: "Early finding",
    evidence:
      "Pepperfry led on store atmosphere but trailed WoodenStreet on sales advice. We visited each store once. Our ten recommendations remain untested.",
  },
};

export const repairTimes = [
  { label: "Time to start a job", reduction: 85, after: "Under 30 minutes" },
  { label: "Time to close a job", reduction: 60, after: "Under 3 hours" },
];
export const tactics = [
  {
    src: "/projects/mezzala-433.webp",
    shape: "4-3-3",
    caption: "The green team starts with four defenders, three midfielders and three forwards.",
  },
  {
    src: "/projects/mezzala-352.webp",
    shape: "3-5-2",
    caption:
      "With three defenders and two forwards, the green team can put five players in midfield.",
  },
];

// Each strip describes what the visitor can do, in order.
export const projectPaths: Record<string, string[]> = {
  mezzala: ["Squad", "Tactics", "Match", "Replay"],
  orbit: ["Save a tool", "Check", "Review", "Approve"],
  leadiq: ["Find leads", "Audit", "Rank", "Contact"],
  "adda-d2c": ["Research", "Source", "List", "Sell"],
};
export const projectGroups = [
  {
    kind: "built",
    title: "Products & ventures",
    intro: "Software and a store I built and put into use.",
  },
  {
    kind: "case-study",
    title: "Strategy studies",
    intro:
      "Research and recommendations for real business problems, through coursework and competitions.",
  },
] as const;
