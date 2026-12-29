export type NavItem = { label: string; href: string; description: string };

// One order for the sticky header, directory, chapter headings and tour.
export const chapters = [
  { label: "WORK", href: "/work", description: "From analyst to co-founder" },
  { label: "PROJECTS", href: "/projects", description: "Ideas I put to the test" },
  { label: "LAB STATIONS", href: "/lab", description: "How I make decisions" },
  { label: "ABOUT", href: "/about", description: "The person behind the work" },
] as const satisfies readonly NavItem[];
export type Chapter = (typeof chapters)[number]["href"];

export const primaryLinks = [
  { label: "HOME", href: "/", description: "Aditya’s interactive map" },
  ...chapters,
] as const;

export const menuGroups = [
  {
    title: "Portfolio",
    items: [
      ...primaryLinks,
      {
        label: "EDUCATION",
        href: "/about#education",
        description: "BITS Pilani and Masters’ Union",
      },
      { label: "CONTACT", href: "/contact", description: "Get in touch" },
      { label: "RESUME", href: "/resume", description: "View or download the PDF" },
    ],
  },
  {
    title: "How I work",
    items: [
      { label: "THINKING", href: "/thinking", description: "How I make product decisions" },
      { label: "SYSTEMS", href: "/systems", description: "All interactive diagrams" },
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
    ],
  },
  {
    title: "Inside the lab",
    items: [
      { label: "EXPERIMENTS", href: "/experiments", description: "Prototypes and tests" },
      { label: "LAB LOG", href: "/log", description: "Notes on what changed" },
      { label: "BUILD MODE", href: "/build", description: "How I built this site" },
    ],
  },
] satisfies { title: string; items: NavItem[] }[];

export const menuLinks = menuGroups.flatMap((group) => group.items);
export const navigation = menuLinks.filter((item) => !item.href.includes("#"));

// ORBIT keeps its published URL, but belongs to Projects. Station pages
// stay in the Lab chapter so a deep link always has a visible parent.
export function activeSection(path: string) {
  if (path.startsWith("/systems/")) return "/projects";
  const root = "/" + path.split("/")[1];
  if (["/systems", "/thinking", "/experiments", "/log", "/build"].includes(root)) return "/lab";
  return root;
}
