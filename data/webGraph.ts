import { journey } from "./journey";
import { getHeroBodies, HERO_PLANES } from "./queries";
import type { Position, Edge, WebGraph } from "./hero";
// The composition is keyed to stable content IDs, independent of archive sorting.
const layout: Record<string, Position> = {
  "project-005": [0, 0, 65],
  "project-004": [-219, -103, 85],
  "project-006": [-260, 144, -65],
  "project-003": [23, 202, -80],
  "project-002": [197, 40, 94],
  "project-008": [346, -81, -65],
  "project-007": [123, -165, -112],
  "project-001": [332, 165, 25],
  "work-accordion": [-4, -279, 17],
  "skill-THINK": [311, -247, 57],
  "skill-BUILD": [-127, 267, 75],
  "skill-AUTOMATE": [-368, 12, 15],
  "skill-INTELLIGENCE": [-343, -253, -67],
  "skill-GROW": [184, 277, 14],
  "experiment-001": [-158, -264, -98],
};

export function getWebGraph(current?: string): WebGraph {
  const order = Object.keys(layout);
  const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
  const points = getHeroBodies().sort((a, b) => rank(a.id) - rank(b.id));
  const center = points.findIndex((p) => p.id === current);
  if (center > 0) [points[0], points[center]] = [points[center]!, points[0]!];
  const space = points.map(
    (_, i): Position => layout[order[i]!] ?? [Math.cos(i * 2.4) * 395, Math.sin(i * 2.4) * 295, 0],
  );
  const edges: Edge[] = [];
  // Build short links within a discipline. Every illuminated strand joins two
  // destinations that share a real tag. Use the same edges for the text list.
  for (const plane of HERO_PLANES) {
    const members = points.flatMap((p, i) => (p.planes.includes(plane) ? [i] : []));
    for (const i of members) {
      const distance = (j: number) =>
        Math.hypot(space[i]![0] - space[j]![0], space[i]![1] - space[j]![1]);
      for (const j of members
        .filter((j) => j !== i)
        .sort((a, b) => distance(a) - distance(b))
        .slice(0, 3)) {
        const a = Math.min(i, j),
          b = Math.max(i, j);
        if (!edges.some(([x, y]) => x === a && y === b)) edges.push([a, b]);
      }
    }
  }
  return { points, space, edges };
}

// Keep the full constellation mounted. Only the first layer of links changes
// when the visitor opens the map, so the ship, rotation and camera persist.
export function getStoryGraph(): WebGraph {
  const graph = getWebGraph();
  const school = journey.nodes.find((node) => node.target === "education")!;
  graph.points.push({
    id: "education",
    label: school.title,
    detail: school.detail,
    href: school.href,
    planes: ["business", "product"],
    ring: "outer",
  });
  graph.space.push([230, -112, 35]);
  // Bring Accordion onto the original upper-left galaxy, clear of the top edge.
  const analyst = graph.points.findIndex((p) => p.id === "work-accordion");
  if (analyst > 0)
    [graph.space[analyst], graph.space[1]] = [graph.space[1]!, graph.space[analyst]!];
  graph.highlights = {};
  graph.points.forEach((point, index) => {
    const stop = journey.nodes.find((node) => node.href === point.href);
    if (!stop) return;
    graph.highlights![point.id] = stop;
    if (index && !graph.edges.some(([a, b]) => a === 0 && b === index))
      graph.edges.push([0, index]);
  });
  return graph;
}
