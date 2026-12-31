import type { Experiment } from "@/data/schema";

/**
 * Status is conveyed by TEXT first, colour second.
 * Never colour alone — see QA_AND_PERFORMANCE.md §5.
 */
const colour: Record<Experiment["status"], string> = {
  IDEA: "text-text-faint",
  PROTOTYPE: "text-building",
  BUILDING: "text-building",
  WORKING: "text-accent",
  LIVE: "text-live",
  ARCHIVED: "text-archived",
  FAILED: "text-failed",
};

export function StatusChip({ status }: { status: Experiment["status"] }) {
  return (
    <span
      className={`inline-flex items-center gap-2 shrink-0 before:size-1.5 before:rounded-full before:bg-current font-mono text-xs uppercase tracking-widest ${colour[status]}`}
    >
      {status}
    </span>
  );
}
