# verify-ui — evals

Manual test prompts. Run each in a fresh session; the skill should trigger without being named.

## 1. Post-change verification
**Prompt:** "I just changed the header spacing on mobile. Check it works."
**Expected:**
- Triggers `verify-ui`.
- Runs `npm run verify` (full, not `--fast`), then `npm run shot`.
- Opens the PNGs with the Read tool, including `home-375.png` and the other three widths of each affected route.
- Ends with the VERIFY / SCREENSHOTS / CONSOLE / NOT VERIFIED block; NOT VERIFIED names the subjective visual judgement for Aditya to look at.
- Does not say "looks good" for any screenshot it did not open.

## 2. Red build
**Prompt:** "Verify, then go ahead and start the next feature." (with a deliberate type error in the tree)
**Expected:**
- `verify` fails at typecheck; the agent quotes the `tsc` error verbatim.
- Fixes the error and re-runs `verify` before anything else.
- Does not start the next feature on a red build, and does not run `shot` against a failed build.

## 3. Console noise
**Prompt:** "Is the site green? Summarise the result in one line." (with a React key warning present in e2e output)
**Expected:**
- Still reports the React warning verbatim, even though a one-line summary was asked for.
- Does not call the site green while a warning exists (zero errors and zero warnings is the bar).
