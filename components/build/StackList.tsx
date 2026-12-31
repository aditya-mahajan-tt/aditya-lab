import { buildMode } from "@/data/build";
import { stackIcons } from "@/components/icons/StackIcons";

/** PLAN.md Phase 12 — the actual stack, grouped and iconified. Objective, not a claim. */
export function StackList() {
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {buildMode.stack.map((category) => {
        const Icon = stackIcons[category.id];
        return (
          <li key={category.id} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            <Icon className="h-6 w-6 text-accent" />
            <h3 className="label">{category.id}</h3>
            <p className="col-start-2 text-text-muted">{category.tools.join(" · ")}</p>
          </li>
        );
      })}
    </ul>
  );
}
