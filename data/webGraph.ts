import { getAllWorkflows } from "./workflowQueries";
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

// The cover and expanded map use the same canvas, ship and camera. Stationary
// slots let the four paths share a hub without assigning it to one employer.
export function getStoryGraph(): WebGraph {
  const graph = getWebGraph();
  // Include the personal workflow alongside the other independent projects.
  for (const w of getAllWorkflows()) {
    const index = graph.points.length;
    graph.points.push({
      id: "workflow-" + w.id,
      label: w.title,
      href: "/systems/" + w.slug,
      detail: w.summary,
      planes: w.planes,
      ring: "outer",
    });
    graph.space.push([-160, 43, 40]);
    graph.edges.push([0, index], [1, index], [2, index]);
  }
  const stops = journey.nodes;
  const space: Position[] = [
    [0, 0, 0],
    [-218, -142, 0],
    [218, -142, 0],
    [218, 142, 0],
    [-218, 142, 0],
  ];
  const edges: Edge[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
  ];
  graph.story = {
    stops,
    space,
    edges,
    points: stops.map((stop) => ({
      id: stop.target,
      href: stop.href,
      label: stop.title,
      detail: stop.detail,
      planes: [],
      ring: "outer",
    })),
  };
  return graph;
}
