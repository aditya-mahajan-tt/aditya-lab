export type NavItem = { label: string; href: string; description: string };

// One order for the sticky header, search, chapter headings and tour.
export const chapters = [
  { label: "WORK", href: "/work", description: "From analyst to co-founder" },
  { label: "PROJECTS", href: "/projects", description: "Ideas I put to the test" },
  { label: "LAB STATIONS", href: "/lab", description: "My process, hands-on" },
  { label: "ABOUT", href: "/about", description: "The person behind the work" },
] as const satisfies readonly NavItem[];
export type Chapter = (typeof chapters)[number]["href"];

export const primaryLinks = [
  { label: "HOME", href: "/", description: "Aditya’s interactive map" },
  ...chapters,
] as const;

// The header is visible on every page and screen size, so the menu only
// holds what the header does not.
export const menuItems = [
  { label: "HOW I THINK", href: "/thinking", description: "Eight steps, with an example of each" },
  {
    label: "SYSTEMS",
    href: "/systems",
    description: "Automation, strategy and skills diagrams",
  },
  { label: "EXPERIMENTS", href: "/experiments", description: "Prototypes and tests" },
  { label: "BUILD MODE", href: "/build", description: "How I built this site" },
] satisfies NavItem[];

export const systemsSections = [
  { label: "ORBIT", href: "/systems#workflows-heading", description: "ORBIT Command Centre" },
  {
    label: "AUTOMATION",
    href: "/systems#automation-heading",
    description: "AI workflows and human review",
  },
  {
    label: "STRATEGY",
    href: "/systems#strategy-heading",
    description: "Planning a product launch",
  },
  {
    label: "SKILLS",
    href: "/systems#neural-heading",
    description: "Capabilities and supporting projects",
  },
] satisfies NavItem[];

// Everything, for search. The sitemap and 404 page use `navigation` below.
export const directory: NavItem[] = [
  ...primaryLinks,
  {
    label: "EDUCATION",
    href: "/about#education",
    description: "BITS Pilani and Masters’ Union",
  },
  { label: "CONTACT", href: "/contact", description: "Get in touch" },
  { label: "RESUME", href: "/resume", description: "View or download the PDF" },
  ...menuItems,
  ...systemsSections,
  // Lab Log is hidden (2026-12-30). To restore it, rename app/_log to app/log and list it here.
];
export const navigation = directory.filter((item) => !item.href.includes("#"));

// ORBIT keeps its published URL, but belongs to Projects. Station pages
// stay in the Lab chapter so a deep link always has a visible parent.
export function activeSection(path: string) {
  if (path.startsWith("/systems/")) return "/projects";
  const root = "/" + path.split("/")[1];
  if (["/systems", "/thinking", "/experiments", "/build"].includes(root)) return "/lab";
  return root;
}
