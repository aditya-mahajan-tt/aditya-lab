import type { Edge, Position, Filter } from "@/data/hero";

export type WebState = {
  guided: boolean;
  hover: number;
  paused: boolean;
  expanded: boolean;
  filter: Filter;
  match: boolean[];
};
export type Renderer = { update(state: WebState): void; destroy(): void };
export function mountWeb(
  field: HTMLDivElement,
  space: Position[],
  edges: Edge[],
  fail: () => void,
): Renderer;
