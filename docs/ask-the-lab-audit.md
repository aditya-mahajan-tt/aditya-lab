# Ask the Lab audit · 15 December 2026

Reviewed the implementation at `23d5f5c` against Phase 10 and the public portfolio data. The most consequential error was on a prewritten answer that visitors received instantly. “What has he built?” called $6.9B an increase. Accordion’s initiative value **reached** $6.9B from $5.6B. The six instant answers now use concise copy in [data/ask.ts](../data/ask.ts) and link to the supporting pages. Review that file when changing the underlying facts.

## Retrieval results

Across five diagnostic examples, the knowledge blocks fell from 26,343 to 9,451 estimated tokens in total, a 64% reduction. The same questions ran against the local knowledge selector before and after the patch. Counts use the repository’s four-characters-per-token estimate and cover the knowledge block only. They exclude system instructions, history and output. Lower counts measure how much context the model receives. They do not establish latency or answer accuracy.

| Question | Before | After | Evidence selected after the change |
| --- | ---: | ---: | --- |
| Where did he study? | 5,545 | 1,357 | Education first. Previously seven work and project entries displaced education. |
| What technologies does he use? | 3,453 | 1,804 | Skills first. This exact suggestion also has a local answer. |
| What was his role at Accordion? | 5,733 | 1,609 | Only Accordion beyond the shared bio, career, site and contact context. |
| What did he build at Turbotork? | 5,709 | 2,847 | Turbotork role and case study, including lessons and reflection. |
| What about Adda? | 5,903 | 1,834 | Adda first after a Turbotork discussion. |

The last row used the prior context “Turbotork fleet ops SaaS product founder leadership AI agent team funding workflow”. Other rows used no history.

## What changed

| Priority | Finding | Resolution |
| --- | --- | --- |
| High | The model could receive invented assistant history. A previous refusal could also distort retrieval. | Verify complete question and answer pairs on the server. Accept exact public suggestions, discard altered or incomplete turns and keep two exchanges at most. |
| High | A number could match part of another number. Currency, units and mixed-case names were easy to miss. | Check whole quantities and mixed-case names. For a named project check figures against that subject’s records. A number found only in the shared bio no longer suffices. |
| High | The site’s permissions policy blocked microphone access. A permission request could also complete after the dialog closed. | Allow same-origin requests with browser permission. Invalidate late results, release the stream, cancel transcription and unmount playback controls on close. |
| Medium | The previous answer could outrank a new question. Project lessons, reflections and experiment build notes were absent. | Prioritize named subjects, use prior context for follow-ups and include reviewed learning and implementation evidence. Reuse one search index and one ranking pass. |
| Medium | Typing a suggested question consumed quota. Repeated answers lost links and a model refusal could stick for 24 hours. | Match suggestions locally, preserve internal links on cache hits, skip caching refusals, and check the cache before invoking the classifier. |
| Medium | Visitors could hit a dead end after a failed request or stay inside the dialog after opening a case study. | Keep suggestions available, give résumé and contact requests direct routes, close on navigation and bound the client wait. |
| Medium | Structured logs stored free text, which could include personal details. | Log length, outcome, section IDs, timing, usage and rejection counts. When used, the provider receives free-form questions, recent verified context and audio for transcription. Successful context-free questions and answers can remain in the in-memory cache for 24 hours. |

## Browser checks

The production dialog was inspected at 375, 768, 1280 and 1920 pixels. The comparison answer showed both internal destinations at every width. A separate development run with no credentials showed the manual routes and reusable suggestions on mobile. Chromium reported that microphone access was blocked by policy before the patch and allowed for the current origin afterward. This setting still requires the visitor’s permission.

The homepage bundle check reported 157 KB of initial compressed JavaScript before and after, with 279 KB in deferred chunks. A single unthrottled local Chromium load at 375 pixels reported 180 ms LCP. The mobile 4G budget needs a separate measurement under the target conditions.

## Remaining work

1. **Validate actual model behavior.** The route tests use a stub provider. Automatic approval review blocked the live provider call. In an authorized environment, try “How many monthly active users does Mezzala have?” (unknown), “What did he build at Turbotork?” followed by “What would he do differently?” (automated tests), then “What about Adda?” (switch subjects). Check each claim, citation destination and response time. Compare repeated runs across fallback models before changing model settings.
2. **Resolve the agent count at the source.** The comment in [data/projects.ts](../data/projects.ts) flags four agents in the case study and five on the résumé. The assistant follows the published case study. The suggested answers avoid the count. Aditya should confirm which description to use.
3. **Keep attribution under review.** A word and quantity check cannot prove a relationship or direction of change. Multiple subjects in one answer, spelled-out quantities, tool names used as employers, and atypical phrasing remain difficult. The editorial check on the six answers matters even when every number passes.
4. **Before paid or higher-volume use, enforce shared limits.** Rate and estimated spend counters are per server instance. Cold starts reset them, unsuccessful model attempts can incur uncounted usage, and there is no budget-alert delivery. The speech endpoint also accepts arbitrary short text within quota. Consider provider-side limits, shared accounting and signed speech requests.
5. **Check devices and accessibility in person.** Emulation cannot establish soft-keyboard behavior, speech quality, real microphone permissions, or screen-reader announcement quality on a phone.

## Repeatable checks

Run `npm run verify` for the production build and full suite. After a build, `npm run ai:check` runs the focused desktop suite without a live model. `npm run shot` captures site routes. Inspect the dialog separately at 375, 768, 1280 and 1920 pixels. The former `ai:generate-canned-answers` command was retired so rerunning an LLM cannot silently overwrite reviewed public copy.
