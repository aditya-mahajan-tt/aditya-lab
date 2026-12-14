---
name: checkpoint-report
description: Produces the ADITYA LAB checkpoint report when a PLAN.md checkpoint is reached — runs verify and screenshots, reads the PNGs, checks CONTENT_TODO.md and the bundle budget, then writes the CHECKPOINT block in the project's fixed template and stops. Use when a phase's exit criteria are met or when asked for a "checkpoint", "phase done", "report on phase N", or "where are we on checkpoint N".
---

# checkpoint-report

PLAN.md lists numbered checkpoints (`> **CHECKPOINT N — <name>.**`). Reaching one means:
report and **stop**. Do not roll into the next phase until Aditya replies (AGENTS.md §6).

## Steps

1. **Identify the checkpoint.** Find `CHECKPOINT N` in `PLAN.md`; re-read that phase's exit
   criteria and any extra items the checkpoint line demands (e.g. Checkpoint 4 wants the live
   URL, Lighthouse scores and the outstanding `CONTENT_TODO.md`).
2. **Run the verification loop** — follow the `verify-ui` skill in full:
   `npm run verify` (full, not `--fast`), then `npm run shot`, then Read the PNGs in
   `.screenshots/` at 375/768/1280/1920 for every route the phase touched. If verify is red,
   fix it first; a checkpoint is never reported on a red build.
3. **Content gaps.** Run `npm run check:placeholders` and read `CONTENT_TODO.md`. Every
   outstanding `_REQUIRED` token or `AI_DRAFT_REVIEW` marker goes under BLOCKED ON.
   Never fill a gap with invented facts, metrics, links or images (AGENTS.md §7–8).
4. **Budget.** Read the `bundle` step output of verify (or run `npm run check:bundle`) for
   homepage initial JS (gzip) and the lazy 3D chunk. Compare with `QA_AND_PERFORMANCE.md` §1
   (initial JS < 160 KB, fail > 200 KB; 3D chunk < 500 KB, fail > 700 KB). LCP is measured
   on the deployed Vercel build — if you did not measure it, write "LCP not measured".
   Note any movement since the previous checkpoint (`git log`, previous report) if known.
5. **Diff.** `git log --oneline <previous checkpoint tag or branch point>..HEAD` and
   `git diff --stat` to fill BUILT and CHANGED from facts, not memory.
6. **Write the report** in the exact template below, then stop and wait for Aditya.

## Template (exact — keep labels, order and alignment)

```
CHECKPOINT N — <name>
BUILT:        <what now exists>
CHANGED:      <what was modified or refactored>
VERIFIED:     <commands run + result; screenshots reviewed>
KNOWN ISSUES: <honest list, including things you could not verify>
BUDGET:       <bundle size, LCP, any budget movement>
BLOCKED ON:   <content or decisions needed from Aditya>
NEXT:         <next phase, first 3 actions>
```

## Filling rules

- **VERIFIED** names each command and its result, and lists the screenshots actually opened.
- **KNOWN ISSUES** includes console errors verbatim and everything that needs human eyes
  (animation feel, visual quality, real-device performance). "None" only if truly none.
- **BUDGET** uses numbers from the bundle check; never estimate.
- **BLOCKED ON** lists content tokens from `CONTENT_TODO.md` and any hard-stop decisions
  (AGENTS.md §8). Write "nothing" if nothing.
- **NEXT** is the next PLAN.md phase and its first three concrete actions — proposed, not started.
- No filler, no self-congratulation, no "looks great" without a screenshot behind it.
