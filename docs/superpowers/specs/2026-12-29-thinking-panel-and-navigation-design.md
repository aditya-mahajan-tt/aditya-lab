# How I Think panel and navigation clean-up

Approved by Aditya on 2026-12-29.

## Why

On How I Think, only a short caption followed the selected step. A worked example and eight principles stayed fixed, and on a 1280×800 laptop the caption sat below the fold. The menu repeated seven header links, and four more of its links opened the same page.

## Decisions

- The brain sits on the left and one panel on the right (from 1024px). Everything in the panel belongs to the selected step: what I do, a real example, the principle behind it with its evidence, and the matching Lab station. On phones the steps are a compact grid with the panel directly below.
- Eight steps, eight principles, one each: Observe (market adoption is behavioral), Question (dissociate analysis from anxiety), Understand (measure the thing that decides), Frame (conviction over consensus), Build (structure before leverage), Test (pay for a check once), Learn (the risk is rarely where the interesting work is), Iterate (division of labor beats heroics).
- The worked example leaves the page because Observe tells the same story. It stays in the data for Ask the Lab.
- The header is unchanged. The menu holds only what the header does not: How I Think, Systems, Experiments and Build Mode.
- The command palette, sitemap and 404 page keep the complete directory, including Lab Log. Lab Log returns to the menu when it has more entries.
- Lab Stations is for things to try. How I Think keeps the reasoning and stories.
- Systems links to ORBIT instead of repeating its flowchart.
- Experiments drops the claim that some entries failed, since none of the listed ones did.

## Approaches considered

1. Trim the menu only. Quick, but leaves the repeated content.
2. Merge Lab Stations into How I Think. Removes the most overlap, but loses the station scene.
3. One job per page (chosen).

## Plan

1. Put each principle on its step in `data/thinking.ts` and `data/schema.ts`; render the panel in `ThinkingFramework`. Tests: clicking every step swaps body, example, principle and station, and no other step's principle stays visible; the panel is in view after a click at 1280×800 and 375×812; all eight principles survive with scripts off.
2. Split `data/navigation.ts` into `menuItems` (menu) and `directory` (palette, sitemap, 404, Systems anchors). Tests: the menu shares no link with the header; every station still opens with scripts off; Lab Log stays in the directory.
3. Replace the ORBIT flowchart on `/systems` with a link, reword the Automation Engine example and the Experiments intro, then update `docs/recruiter-journey.md`.
