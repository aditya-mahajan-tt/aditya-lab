/**
 * Exact-match answer cache, 24h TTL (AI_SPEC.md §5). In-memory, per server instance.
 *
 * Keyed on the question text alone, so callers must only use it for
 * context-free questions (empty history). 2026-11-25: "tell me more about
 * that" cached from one conversation was served to a different one.
 */

type Entry = { answer: string; expiresAt: number };

const TTL_MS = 24 * 60 * 60 * 1000;

const cache = new Map<string, Entry>();

function normalize(question: string): string {
  return question.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getCached(question: string): string | null {
  const entry = cache.get(normalize(question));
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(normalize(question));
    return null;
  }
  return entry.answer;
}

export function setCached(question: string, answer: string) {
  // Lazy expiry alone retains one-off questions forever on a warm host.
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(key);
  }
  cache.set(normalize(question), { answer, expiresAt: now + TTL_MS });
}
