---
name: verify-ui
description: Runs the ADITYA LAB self-verification loop (verify, screenshots at 375/768/1280/1920, read the PNGs, report console errors verbatim, name what cannot be verified). Use after any meaningful change, before claiming something "works" or "looks good", before committing a slice, or when asked to "verify", "check the UI", "take screenshots", or "is it green".
---

# verify-ui — the self-verification loop

You cannot see the screen. Evidence, not assumption. This loop is mandatory after
every meaningful change (AGENTS.md §5) and is the last box of the definition of done (§4).

## Checklist

Copy this into your working notes and tick each line as it is actually done.

- [ ] **1. Verify.** Run `npm run verify` and read the whole output.
  - Steps: typecheck → lint → placeholders → build → bundle → e2e (Playwright smoke).
  - `npm run verify -- --fast` skips e2e; allowed mid-iteration only, never for a "done" claim.
  - If any step fails: **stop and fix it now.** Never stack a new feature on a red build.
- [ ] **2. Shoot.** Run `npm run shot`. It builds nothing — run it after a green `verify`
      (it serves the existing `.next` build on port 4321) and writes
      `.screenshots/<route>-<width>.png` for every route at 375, 768, 1280 and 1920.
  - Read its stdout too: it reports horizontal overflow and other problems per route/width.
- [ ] **3. Look.** Open the PNGs with the Read tool. At minimum, for every route the change
      touched, read all four widths (`-375`, `-768`, `-1280`, `-1920`). Also read `home-*`
      and `resume-*`/`contact-*` if the change could affect the 30-second recruiter path.
  - Do not describe a UI you have not opened in this session.
  - fullPage shots can show a ghost band from fixed elements (sticky header, boot overlay).
    Before "fixing" something seen only in a fullPage shot, confirm it in the DOM or a
    viewport-sized capture (see the header comment in `scripts/screenshots.mjs`).
- [ ] **4. Console.** Report every console error and React warning **verbatim** — paste the
      exact text from the verify/e2e/shot output. Do not summarise or paraphrase them away.
      Zero errors and zero warnings is the bar.
- [ ] **5. Name the gaps.** State explicitly what you could not verify programmatically and
      ask Aditya to look. Typical items:
  - subjective visual quality, typography rhythm, colour feel
  - feel/timing of an animation or transition
  - `prefers-reduced-motion: reduce` behaviour, unless a test covers it
  - keyboard operation and focus-ring visibility, unless a test covers it
  - real mid-range phone performance (Lighthouse on the deployed build)
  - WebGL/3D rendering if the environment has no GPU

## Output

End with a short block like this (fill every line; write "none" rather than omitting):

```
VERIFY:      <pass/fail per step, from the SUMMARY block>
SCREENSHOTS: <which PNGs were opened, and what was seen>
CONSOLE:     <verbatim errors/warnings, or "none">
NOT VERIFIED:<what needs Aditya's eyes>
```

## Rules

- A passing build is not "done"; compiling is not "done".
- Never mark a slice green on `--fast` alone.
- Never invent a cause for a failure you did not reproduce; quote the output.
