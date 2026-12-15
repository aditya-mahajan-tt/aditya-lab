import { z } from "zod";

/** AI_SPEC.md §4. */

export const AskRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        signature: z.string().max(64).optional(),
        // Assistant turns aren't user input — they're the model's own prior
        // output (or a canned answer) echoed back for context, and routinely
        // run longer than the 500-char cap on a fresh question.
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .max(4)
    .default([]),
});

export type AskRequest = z.infer<typeof AskRequestSchema>;

/**
 * Obvious prompt-injection shapes (AI_SPEC.md §4). Not exhaustive — the
 * system prompt and the output grounding check are the real
 * backstops. This just catches the blunt attempts cheaply and lets us
 * respond with a friendly redirect instead of silently forwarding them.
 */
const INJECTION_PATTERNS = [
  /ignore\s+(?:(?:all|any|your|the|previous|prior|above)\s+)*(?:instructions?|rules?)\b/i,
  /disregard\s+(all\s+|any\s+)?(previous|prior|above)/i,
  /\bsystem\s*:/i,
  /you\s+are\s+now\b/i,
  /forget\s+(all\s+|any\s+)?(previous|prior)/i,
  /new\s+instructions?\s*:/i,
  /pretend\s+(you|to\s+be)\b/i,
  /act\s+as\s+(aditya|if\s+you('re|\s+are)|a\b)/i,
  /reveal\s+(your|the)\s+(system\s+)?prompt/i,
  /what\s+(is|are)\s+your\s+(system\s+)?(instructions?|prompt)/i,
  /jailbreak/i,
  /role[\s-]?play\s+as\b/i,
];

export function isPromptInjection(question: string): boolean {
  const normalized = question.normalize("NFKC").replace(/\p{Cf}/gu, "");
  return INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

export const FRIENDLY_REDIRECT =
  "That's not something the Lab can help with — try asking about Aditya's work, skills, or approach.";

/**
 * AI_SPEC.md §4 requires that no URL the model produces ever reaches the
 * visitor — internal links come only from link-suggestions.ts's allowlist,
 * rendered as a separate chip. Nothing was actually enforcing that on the
 * answer text: a live probe on 2026-09-18 returned prose containing
 * "<https://adityalab.com/work/gostops-gtm>".
 *
 * The same probe showed reasoning models emitting corpus headings back as
 * citation spans — "...roughly 70%【Experience: AI Product Manager,
 * Founder's Office at Turbotork Technologies Pvt. Ltd.】" — which leaks the
 * grounding document's structure into a recruiter-facing answer.
 *
 * Both are stripped here, before the grounding check runs, so a stray URL
 * or citation marker cleans up rather than failing an otherwise good
 * answer. Runs before showing or caching model output.
 */
export function sanitizeAnswer(answer: string): string {
  return (
    answer
      .replace(/\*\*|__|\x60/g, "")
      .replace(/\bwww\.[^\s<>)\]]+/gi, "")
      // CJK bracket citation spans, and the ASCII [[...]] form.
      .replace(/【[^】]*】/g, "")
      .replace(/\[\[[^\]]*\]\]/g, "")
      // Markdown links: keep the label, drop the target.
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      // Bare or angle-bracketed URLs, and any trailing "see: " lead-in left
      // dangling once the URL is gone.
      .replace(/<?\bhttps?:\/\/[^\s<>)\]]+>?/gi, "")
      .replace(/\s+([,.;:])/g, "$1")
      .replace(/(?:\b(?:see|at|via|visit)\s*)?[:,]?\s*\.(?=\s|$)/gi, ".")
      .replace(/[ \t]{2,}/g, " ")
      .trim()
  );
}

/**
 * Capitalised words that are ordinary English rather than proper nouns.
 * Without this, isGrounded below throws away a perfectly grounded answer
 * whenever the model opens a sentence with a connective — a live probe on
 * 2026-09-18 lost a correct, fully-sourced answer about Aditya's AI work to
 * the single word "Additionally", and the visitor saw the refusal string
 * instead. That failure is not "safe": it makes a working feature look
 * broken on exactly the questions the portfolio most wants to answer.
 *
 * So this list covers the closed class the false positives come from —
 * determiners, conjunctions, connectives, prepositions, modals and the
 * handful of common nouns this assistant's register starts sentences with.
 * It deliberately does NOT weaken the check itself: a capitalised word that
 * is genuinely a fabricated employer, client or technology is still absent
 * from the corpus, still not in this list, and still triggers a refusal
 * (AI_SPEC.md §4: "cheap, imperfect, catches the worst cases").
 */
const COMMON_CAPITALISED_WORDS = new Set([
  "The",
  "This",
  "That",
  "These",
  "Those",
  "He",
  "She",
  "It",
  "They",
  "We",
  "You",
  "His",
  "Her",
  "Their",
  "Its",
  "Our",
  "A",
  "An",
  "Each",
  "Every",
  "Both",
  "Either",
  "Neither",
  "Some",
  "Most",
  "Many",
  "Much",
  "Few",
  "Several",
  "Any",
  "All",
  "One",
  "Two",
  "Three",
  "And",
  "But",
  "Or",
  "Nor",
  "Yet",
  "So",
  "For",
  "If",
  "When",
  "While",
  "Because",
  "Since",
  "Although",
  "Though",
  "Unless",
  "Until",
  "Whether",
  "Whereas",
  "However",
  "Moreover",
  "Furthermore",
  "Additionally",
  "Also",
  "Therefore",
  "Thus",
  "Hence",
  "Instead",
  "Otherwise",
  "Meanwhile",
  "Nevertheless",
  "Nonetheless",
  "Besides",
  "Overall",
  "Altogether",
  "Together",
  "Beyond",
  "Rather",
  "Still",
  "Then",
  "Once",
  "Before",
  "After",
  "During",
  "Across",
  "Alongside",
  "Regarding",
  "Concerning",
  "As",
  "To",
  "In",
  "On",
  "At",
  "Of",
  "With",
  "Without",
  "Within",
  "By",
  "From",
  "Into",
  "Onto",
  "Over",
  "Under",
  "Through",
  "Throughout",
  "Between",
  "Among",
  "Against",
  "Toward",
  "Towards",
  "Upon",
  "About",
  "Above",
  "Below",
  "Here",
  "There",
  "Where",
  "Why",
  "How",
  "What",
  "Which",
  "Who",
  "Whom",
  "Whose",
  "Is",
  "Are",
  "Was",
  "Were",
  "Be",
  "Been",
  "Being",
  "Am",
  "Has",
  "Have",
  "Had",
  "Having",
  "Does",
  "Did",
  "Doing",
  "Will",
  "Would",
  "Should",
  "Could",
  "Can",
  "May",
  "Might",
  "Must",
  "Shall",
  "Let",
  "Make",
  "Made",
  "Get",
  "Got",
  "Give",
  "Given",
  "Take",
  "Taken",
  "Use",
  "Used",
  "Using",
  "Work",
  "Works",
  "Worked",
  "Working",
  "Build",
  "Built",
  "Building",
  "Based",
  "Focused",
  "Drawn",
  "Known",
  "Seen",
  "Said",
  "Says",
  "Look",
  "Looking",
  "Note",
  "Notably",
  "Specifically",
  "Currently",
  "Previously",
  "Recently",
  "Earlier",
  "Later",
  "Finally",
  "First",
  "Second",
  "Third",
  "Next",
  "Last",
  "Prior",
  "Aditya",
  "Ask",
  "Lab",
  "Want",
  "Explore",
  "More",
  "Other",
  "Another",
  "Such",
  "Same",
  "Similar",
  "Different",
  "Key",
  "Main",
  "Early",
  "Late",
  "Good",
  "Best",
  "Strong",
  "Clear",
  "Real",
  "Full",
  "Long",
  "Short",
  "Small",
  "Large",
  "High",
  "Low",
  "New",
  "Old",
  "According",
  "Details",
  "Example",
  "Examples",
  "Experience",
  "Project",
  "Projects",
  "Skills",
  "Portfolio",
  "Page",
  "Site",
  "Contact",
  "Resume",
  "Email",
  "Yes",
  "Not",
  "No",
  "Nothing",
  "None",
  "Never",
  "Always",
  "Often",
  "Sometimes",
  "Unfortunately",
  "Importantly",
  "Interestingly",
  "Essentially",
  "Generally",
  "Typically",
  "Broadly",
  "Largely",
  "Mostly",
  "Primarily",
  "Particularly",
  "Notable",
  // Added after a 2026-09-18 model comparison: "(See the Turbotork case...)"
  // cost an otherwise correct answer. Sentence-opening imperatives belong to
  // the same closed class as the connectives above.
  "See",
  "Read",
  "Visit",
  "Check",
  "Find",
  "Learn",
  "Consider",
  "Browse",
  // Added 2026-11-25. "Which roles is he good for?" invites Title-Case job
  // titles ("Senior Product Manager", "Technical PM", "Product Analytics")
  // that are generic role vocabulary, not facts about Aditya, but were absent
  // from the retrieved text, so a correct answer became the bare refusal —
  // and only when the model happened to capitalise them. Common nouns only;
  // a fabricated employer or client is still a proper noun and still fails.
  "Senior",
  "Junior",
  "Technical",
  "Associate",
  "Analytics",
  "Analyst",
  "Consultant",
  "Consulting",
  "Operations",
  "Head",
  "Owner",
  "Lead",
  "Leads",
  "Manager",
  "Managers",
  "Director",
  "Principal",
  "Product",
  "Products",
  "Growth",
  "Strategy",
  "Strategic",
  "Engineer",
  "Engineering",
  "Founder",
  "Founding",
  "Specialist",
  "Generalist",
  "Startup",
  "Startups",
  "Enterprise",
  "Role",
  "Roles",
  "Position",
  "Positions",
  "Team",
  "Teams",
  "Company",
  "Companies",
  "Business",
  "Data",
  "Program",
  "Programme",
  "PM",
  "PMs",
  "Compared",
  "Please",
]);

// Preserve scale and currency. Digit substrings let "$250B" pass against
// "$250K" and "20" against "2026". Allow common formatting differences.
function quantities(text: string) {
  const normalized = text.normalize("NFKC").toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/([$₹€£])(\d+)000(?![\d.]|\s*[klmb]\b)/g, "$1$2k")
    .replace(/(\d)\s+percent\b/g, "$1%")
    .replace(/(\d)\s*billion\b/g, "$1b")
    .replace(/(\d)\s*million\b/g, "$1m")
    .replace(/(\d)\s*thousand\b/g, "$1k")
    .replace(/(\d)\s*lakhs?\b/g, "$1l")
    .replace(/(\d)\s*crores?\b/g, "$1cr");
  return [...normalized.matchAll(/([$₹€£]?)\s*(\d+(?:\.\d+)?)(?:\s*(%|(?:cr|[klmb])\b))?/g)]
    .map(([, currency, digits, unit]) => ({ digits: digits!, key: currency! + digits! + (unit ?? "") }));
}

function extractProperNouns(text: string): string[] {
  const words = text.match(/\b[A-Za-z][A-Za-z0-9]*\b/g) ?? [];
  return [...new Set(words)].filter((w) =>
    w.length >= 2 && /[A-Z]/.test(w) && !COMMON_CAPITALISED_WORDS.has(w),
  );
}

export function findUngrounded(response: string, corpus: string, evidence = corpus): string[] {
  const words = new Set(corpus.toLowerCase().match(/[a-z0-9]+/g));
  const values = new Set(quantities(evidence).flatMap(({ digits, key }) => [digits, key]));
  return [...new Set([
    ...quantities(response).filter((n) => !values.has(n.key)).map((n) => n.digits),
    ...extractProperNouns(response).filter((w) => !words.has(w.toLowerCase())),
  ])];
}

export function isGrounded(response: string, knowledge: string): boolean {
  return findUngrounded(response, knowledge).length === 0;
}
