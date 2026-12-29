export type NavItem = { label: string; href: string; description: string };

// This is also the keyboard and mobile navigation order. Fragments are useful
// search results, but only canonical pages belong in the sitemap.
export const menuGroups = [
  {
    title: "Portfolio",
    items: [
      { label: "HOME", href: "/", description: "Aditya’s interactive map" },
      { label: "WORK", href: "/work", description: "Roles at Turbotork and Accordion" },
      {
        label: "PROJECTS",
        href: "/projects",
        description: "Independent builds and strategy studies",
      },
      { label: "ABOUT", href: "/about", description: "My story and interests" },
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
      { label: "LAB STATIONS", href: "/lab", description: "Explore the interactive exhibits" },
    ],
  },
] satisfies { title: string; items: NavItem[] }[];

export const menuLinks = menuGroups.flatMap((group) => group.items);
export const navigation = menuLinks.filter((item) => !item.href.includes("#"));
export const primaryLinks = menuLinks.filter((item) =>
  ["/work", "/projects", "/about"].includes(item.href),
);

export function activeSection(path: string) {
  if (path.startsWith("/systems/")) return "/projects";
  return path === "/" ? path : "/" + path.split("/")[1];
}
