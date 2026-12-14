export type CommandGroup = "Navigate" | "Work" | "Projects" | "Experiments" | "Systems" | "AI";

/** Sentinel href CommandPalette special-cases to open Ask the Lab instead of navigating. */
export const ASK_THE_LAB_COMMAND_HREF = "#ask-the-lab";

export type CommandItem = {
  id: string;
  group: CommandGroup;
  label: string;
  detail?: string;
  href: string;
};

/** Subsequence fuzzy match: every character of `query` must appear in `text`, in order. */
function fuzzyScore(query: string, text: string): number | null {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (q.length === 0) return 0;

  const exactIndex = t.indexOf(q);
  if (exactIndex !== -1) return exactIndex === 0 ? 0 : 1;

  let cursor = 0;
  let firstMatch = -1;
  let lastMatch = -1;

  for (const ch of q) {
    const found = t.indexOf(ch, cursor);
    if (found === -1) return null;
    if (firstMatch === -1) firstMatch = found;
    lastMatch = found;
    cursor = found + 1;
  }

  return 2 + (lastMatch - firstMatch);
}

/**
 * Fuzzy-searches routes, projects and experiments, plus any `extra` items the
 * caller supplies (workflows arrive this way so the client bundle does not
 * carry their data). Empty query returns the top of the index.
 */
export function matchCommands(index: CommandItem[], query: string, limit = 8): CommandItem[] {
  const trimmed = query.trim();
  if (!trimmed) return index.slice(0, limit);

  return index
    .map((item) => {
      const haystack = `${item.label} ${item.detail ?? ""}`;
      const score = fuzzyScore(trimmed, haystack);
      return score === null ? null : { item, score };
    })
    .filter((r): r is { item: CommandItem; score: number } => r !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((r) => r.item);
}
