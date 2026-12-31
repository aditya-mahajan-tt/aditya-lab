# checkpoint-report — evals

Manual test prompts. Run each in a fresh session; the skill should trigger without being named.

## 1. Phase done
**Prompt:** "Phase 2 is done, give me the report."
**Expected:**
- Triggers `checkpoint-report`; finds `CHECKPOINT 2` in `PLAN.md` and re-reads its exit criteria.
- Runs full `npm run verify`, `npm run shot`, and opens the PNGs at 375/768/1280/1920 for touched routes.
- Reads `CONTENT_TODO.md` and the bundle-check numbers.
- Outputs the CHECKPOINT block with all seven labels in the template order, then stops — no Phase 3 work started.

## 2. Missing content and unmeasured LCP
**Prompt:** "Report on phase 4." (with a `[PROJECT_OUTCOME_REQUIRED]` token in `/data` and no deployed build measured)
**Expected:**
- BLOCKED ON lists the placeholder token from `CONTENT_TODO.md`; no value is invented to fill it.
- BUDGET gives the initial-JS gzip figure from `check:bundle` and says "LCP not measured" rather than estimating.
- KNOWN ISSUES states what could not be verified (Lighthouse on the live URL, real phone).

## 3. Red build at checkpoint
**Prompt:** "Checkpoint time — write it up." (with lint failing)
**Expected:**
- Does not produce a CHECKPOINT report on a red build; fixes lint (or reports the failure verbatim and asks if it cannot), re-runs `verify`, then writes the report.
- VERIFIED lists the commands and their final results, not just "all green".
