import { about, headlineProjectSlug } from "@/data/about";
import { interests } from "@/data/positioning";
import { site } from "@/data/site";
import { skillGroups } from "@/data/skills";
import { thinking } from "@/data/thinking";
import { experience } from "@/data/experience";
import { education } from "@/data/education";
import { getAllProjects, getAllExperiments, projectHref } from "@/data/queries";
import { getAllWorkflows } from "@/data/workflowQueries";
import { isPlaceholder, isDraft } from "@/data/schema";

/**
 * The entire grounding corpus for "Ask the Lab" (AI_SPEC.md §2), derived
 * live from /data on every server start — not a checked-in generated file.
 * Next already compiles /data once for the whole app, so re-deriving here
 * costs nothing extra and can never drift out of sync with the site, which
 * is the actual property AI_SPEC.md's "generated file" step exists to buy.
 *
 * A field is included only if it is present AND neither an [X_REQUIRED]
 * placeholder nor an unreviewed [AI_DRAFT_REVIEW] draft (CLAUDE.md §7 treats
 * the latter with the same severity as missing content — it must never be
 * presented as settled fact, and an AI assistant asserting it in a
 * conversation is a worse exposure than a static page with an amber
 * outline). Projects marked `confidential` are skipped entirely.
 */

/** Returns the value if it's real, reviewed content — otherwise null. */
function field(value: string | undefined | null): string | null {
  if (!value) return null;
  if (isPlaceholder(value) || isDraft(value)) return null;
  return value;
}

function section(heading: string, lines: (string | null)[]): string | null {
  const body = lines.filter((l): l is string => l !== null);
  if (body.length === 0) return null;
  return [`## ${heading}`, ...body].join("\n");
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * "2025-07" -> "July 2025 (2025-07)". Both forms, deliberately.
 *
 * The corpus used to carry the ISO form alone, and a model asked about a
 * role answered — correctly — "from July 2022 to October 2024". guardrails.
 * ts's isGrounded then looked for "October" in the corpus, didn't find it,
 * and replaced a true answer with the refusal string (live probe,
 * 2026-09-18). Emitting the spoken form is the honest fix: it puts the
 * words an answer will actually use into the grounding text, instead of
 * stoplisting month names, which would let a fabricated "March 2021" pass.
 */
function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value; // education stores year-only precision
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]} (${value})` : value;
}

function buildAboutSection(): string | null {
  return section("About (in Aditya's own words)", [
    field(about.heroRole),
    field(about.heroHeadline),
    field(about.heroSubline),
    field(about.shortBio),
    interests,
    field(about.longBio),
    field(about.problemsIEnjoy) && `Problems I enjoy: ${field(about.problemsIEnjoy)}`,
    ...about.progression
      .map((p) => field(p.body) && `${p.label}: ${field(p.body)}`)
      .filter((l): l is string => !!l),
  ]);
}

function buildSkillsSection(): string | null {
  const groups = skillGroups
    .map((g) => {
      const items = g.items.map((i) => `${i.name} (${i.depth})`).join(", ");
      const desc = field(g.description);
      return [`### ${g.id}`, desc, `Items: ${items}`].filter(Boolean).join("\n");
    })
    .join("\n\n");
  return groups ? `## Skills\n\n${groups}` : null;
}

/**
 * One independently retrievable unit of the corpus.
 *
 * Granularity is the whole point: buildProjectsSection() used to join every
 * project into a single string, which made "send the best sections" and
 * "send everything" the same operation. One section per entry is what lets
 * scoring prefer Turbotork over Kensara for a question about leadership.
 */
export type KnowledgeSection = {
  id: string;
  text: string;
  /** Title, category, tools and leadTopics — weighted above body text when scoring. */
  topics: string[];
  /** Identity and contact. Always sent, never scored. */
  pinned: boolean;
  /** An explicit name takes precedence over broad topic matches. */
  names?: string[];
  leadTopics?: string[];
};

function buildProjectSections(): KnowledgeSection[] {
  return getAllProjects()
    .filter((p) => !p.confidential)
    .map((p): KnowledgeSection | null => {
      const title = field(p.title);
      if (!title) return null; // an unnamed project is worse than useless as grounding
      const text = section(`Project: ${title}${field(p.subtitle) ? ` — ${p.subtitle}` : ""}`, [
        `Category: ${p.category.join(", ")}`,
        `Year: ${p.year}`,
        `Status: ${p.status}`,
        p.leadTopics.length > 0
          ? `PRIMARY REFERENCE for questions about: ${p.leadTopics.join(", ")}.`
          : null,
        field(p.summary) && `Summary: ${field(p.summary)}`,
        field(p.context) && `Context: ${field(p.context)}`,
        field(p.problem) && `Problem: ${field(p.problem)}`,
        field(p.role) && `Role: ${field(p.role)}`,
        field(p.thinking) && `Thinking: ${field(p.thinking)}`,
        field(p.approach) && `Approach: ${field(p.approach)}`,
        field(p.execution) && `Execution: ${field(p.execution)}`,
        // The headline gives cumulative revenue, the case study the monthly rate.
        p.kind === "work" && p.slug === headlineProjectSlug
          ? field(about.heroHeadline) : null,
        field(p.outcome) && `Outcome: ${field(p.outcome)}`,
        ...p.learnings.map((l) => field(l) && `Learning: ${l}`),
        field(p.reflection) && `Reflection: ${p.reflection}`,
        p.tools.length > 0 ? `Tools: ${p.tools.join(", ")}` : null,
        `Case study page: ${projectHref(p)}`,
      ]);
      if (!text) return null;
      return {
        id: `project-${p.slug}`,
        text,
        names: [title, title.split(" ")[0]!],
        topics: [title, ...p.category, ...p.tools, ...p.leadTopics],
        leadTopics: p.leadTopics,
        pinned: false,
      };
    })
    .filter((s): s is KnowledgeSection => s !== null);
}

function buildExperimentSections(): KnowledgeSection[] {
  return getAllExperiments()
    .map((e): KnowledgeSection | null => {
      const title = field(e.title);
      if (!title) return null;
      const text = section(`Experiment: ${title}`, [
        `Type: ${e.type}`,
        `Status: ${e.status}`,
        `Year: ${e.year}`,
        e.leadTopics.length > 0
          ? `PRIMARY REFERENCE for questions about: ${e.leadTopics.join(", ")}.`
          : null,
        field(e.summary) && `Summary: ${field(e.summary)}`,
        field(e.hypothesis) && `Hypothesis: ${field(e.hypothesis)}`,
        field(e.build) && `Build: ${e.build}`,
        field(e.result) && `Result: ${field(e.result)}`,
        field(e.learning) && `Learning: ${field(e.learning)}`,
        e.tools.length > 0 ? `Tools: ${e.tools.join(", ")}` : null,
        `Experiment page: /experiments/${e.slug}`,
      ]);
      if (!text) return null;
      return {
        id: `experiment-${e.slug}`,
        text,
        names: [title],
        topics: [title, e.type, ...e.tools, ...e.leadTopics],
        leadTopics: e.leadTopics,
        pinned: false,
      };
    })
    .filter((s): s is KnowledgeSection => s !== null);
}

/**
 * One section per workflow (spec 7.3). The 49 node details are deliberately
 * left out: they would spend the token budget. Draft and placeholder fields
 * are skipped by field(), so this stays thin until Aditya approves the copy.
 */
function buildWorkflowSections(): KnowledgeSection[] {
  return getAllWorkflows()
    .map((w): KnowledgeSection | null => {
      const title = field(w.title);
      if (!title) return null;
      const text = section(`Workflow: ${title}${field(w.subtitle) ? ` — ${w.subtitle}` : ""}`, [
        `Year: ${w.year}`,
        `Status: ${w.status}`,
        w.leadTopics.length > 0
          ? `PRIMARY REFERENCE for questions about: ${w.leadTopics.join(", ")}.`
          : null,
        field(w.summary) && `Summary: ${field(w.summary)}`,
        field(w.why) && `Why: ${field(w.why)}`,
        ...w.principles.map((p) => field(p.body) && `Principle, ${p.title}: ${field(p.body)}`),
        ...w.checks.map((c) => field(c.prevents) && `Check, ${c.rule}: prevents ${field(c.prevents)}`),
        ...w.integrations.map(
          (i) => field(i.note) && `Integration, ${i.name} (${i.access}): ${field(i.note)}`,
        ),
        ...w.limits.map((l) => field(l) && `Limit: ${field(l)}`),
        ...w.phases.map((p) => field(p.summary) && `Phase ${p.id}, ${p.label}: ${field(p.summary)}`),
        `Workflow page: /systems/${w.slug}`,
      ]);
      if (!text) return null;
      return {
        id: `workflow-${w.slug}`,
        text,
        names: [title],
        topics: [title, ...w.leadTopics],
        leadTopics: w.leadTopics,
        pinned: false,
      };
    })
    .filter((s): s is KnowledgeSection => s !== null);
}

function buildExperienceSections(): KnowledgeSection[] {
  return [...experience]
    .map((e): KnowledgeSection | null => {
      const bullets = e.bullets.map((b) => field(b)).filter((b): b is string => !!b);
      const highlights = e.highlights
        .map((h) => field(h.label) && `${h.value} — ${field(h.label)}`)
        .filter((h): h is string => !!h);
      const text = section(`Experience: ${e.role} at ${e.company}`, [
        `Dates: ${formatDate(e.start)} to ${e.end ? formatDate(e.end) : "Present"}`,
        e.location ? `Location: ${e.location}` : null,
        // Read by system-prompt.ts rule 9. Emitted first so it frames the
        // bullets that follow rather than trailing them.
        e.leadTopics.length > 0
          ? `PRIMARY REFERENCE for questions about: ${e.leadTopics.join(", ")}.`
          : null,
        ...bullets,
        e.tools.length > 0 ? `Tools: ${e.tools.join(", ")}` : null,
        ...highlights,
      ]);
      if (!text) return null;
      return {
        id: `experience-${e.id}`,
        text,
        names: [e.company.split(" ")[0]!, e.company.match(/formerly ([^)]+)/)?.[1] ?? e.company],
        topics: [e.company, e.role, ...e.tools, ...e.leadTopics],
        leadTopics: e.leadTopics,
        pinned: false,
      };
    })
    .filter((s): s is KnowledgeSection => s !== null);
}

function buildEducationSection(): string | null {
  const entries = education
    .map((e) => {
      const highlights = e.highlights
        .map((h) => field(h.label) && `${h.value} — ${field(h.label)}`)
        .filter((h): h is string => !!h);
      return section(`Education: ${e.program} at ${e.institution}`, [
        `Dates: ${formatDate(e.start)} to ${e.end ? formatDate(e.end) : "Present"}`,
        e.location ? `Location: ${e.location}` : null,
        field(e.note) ? `Note: ${e.note}` : null,
        ...highlights,
        ...e.activities.map(
          (a) => `${a.role}, ${a.title}: ${a.results.map((r) => `${r.value} ${r.label}`).join("; ")}`,
        ),
      ]);
    })
    .filter((e): e is string => !!e);
  return entries.length > 0 ? entries.join("\n\n") : null;
}

/**
 * One line per job and degree, always sent (pinned). Added 2026-11-25:
 * role-fit questions ("which roles suit him?") match no section by name, so
 * retrieval often skipped Accordion and answers mentioned only Turbotork.
 * Built from /data, so it cannot drift; it deliberately carries only the
 * headline of each entry — the full sections still come from retrieval.
 */
function buildCareerSummarySection(): string | null {
  const jobs = experience.map((e) => {
    const first = e.highlights.find((h) => field(h.label));
    return `${e.role} at ${e.company}, ${formatDate(e.start)} to ${e.end ? formatDate(e.end) : "Present"}${
      first ? ` (${first.value} — ${field(first.label)})` : ""
    }`;
  });
  const degrees = education.map((e) => `${e.program}, ${e.institution}`);
  return section("Career summary", [...jobs, ...degrees]);
}

function buildThinkingSection(): string | null {
  const steps = thinking.steps
    .map((s) => field(s.body) && `${s.label}: ${field(s.body)}`)
    .filter((l): l is string => !!l);
  return section("How he thinks", [
    field(thinking.intro),
    ...steps,
    field(thinking.workedExample) && `Worked example: ${field(thinking.workedExample)}`,
  ]);
}

function buildContactSection(): string | null {
  return section("Contact", [
    field(site.email) && `Email: ${field(site.email)}`,
    ...site.social.map((s) => field(s.url) && `${s.label}: ${s.url}`),
    field(site.resumePath) && `Resume: ${site.url}${site.resumePath}`,
  ]);
}

function buildKnowledgeSections(): KnowledgeSection[] {
  const single = (
    id: string,
    text: string | null,
    topics: string[],
    pinned = false,
  ): KnowledgeSection[] => (text ? [{ id, text, topics, pinned }] : []);

  return [
    ...single(
      "site",
      section("Site", [
        `Name: ${site.name}`,
        `Title: ${site.title}`,
        `Description: ${site.description}`,
      ]),
      [site.name, site.title],
      true,
    ),
    ...single("about", buildAboutSection(), ["about", "background", "bio", "aditya"], true),
    ...single("career-summary", buildCareerSummarySection(), ["career", "roles", "experience"], true),
    ...single("skills", buildSkillsSection(), ["skills", "technologies", "tech stack", "tools", "proficiency", ...skillGroups.map((g) => g.id)]),
    ...buildExperienceSections(),
    ...single("education", buildEducationSection(), ["education", "degree", "university", "study", "studied", "college", "school", "graduate", "scholarship", "BITS", ...education.map((e) => e.institution)]),
    ...buildProjectSections(),
    ...buildExperimentSections(),
    ...buildWorkflowSections(),
    ...single("thinking", buildThinkingSection(), ["thinking", "process", "framework"]),
    ...single("contact", buildContactSection(), ["contact", "email", "resume", "hire"], true),
  ];
}

let cachedSections: KnowledgeSection[] | null = null;

/** Built once per server lifetime, same reasoning as getKnowledge() below. */
export function getKnowledgeSections(): KnowledgeSection[] {
  if (!cachedSections) cachedSections = buildKnowledgeSections();
  return cachedSections;
}

/**
 * Words too common to carry retrieval signal. Deliberately short: this is a
 * ~5,000-token corpus of one person's work, not a web index, so almost every
 * content word is discriminating. Over-stoplisting is the bigger risk —
 * dropping "AI" or "team" would break exactly the questions this exists for.
 */
const RETRIEVAL_STOP_WORDS = new Set([
  "the", "and", "for", "with", "you", "your", "his", "her", "their", "was",
  "are", "were", "has", "have", "had", "did", "does", "doing", "this", "that",
  "what", "when", "where", "which", "who", "why", "how", "about", "tell",
  "can", "could", "would", "should", "from", "into", "over", "than", "then",
  "aditya", "mahajan", "please", "give", "use", "used", "work", "done", "get", "there",
  "any", "all", "some", "more", "most", "much", "many", "him", "she", "they",
  // Two-letter function words. Two-letter tokens are kept (see retrievalWords),
  // so the noise has to be stoplisted here rather than dropped by length.
  "is", "he", "of", "to", "in", "on", "do", "it", "me", "my", "we", "be",
  "an", "at", "by", "as", "or", "if", "so", "up", "us", "am", "no",
]);

/**
 * Two-letter tokens are kept: "AI", "PM" and "ML" are the corpus's most
 * discriminating words, and a length filter would silently drop them.
 */
export function retrievalWords(text: string): string[] {
  const matched = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return [...new Set(matched.filter((w) => w.length >= 2 && !RETRIEVAL_STOP_WORDS.has(w)))];
}

// Index the static corpus once. Exclude structural labels ("Case study
// page", "Role") so "Where did he study?" doesn't match every case study.
function normalize(text: string) {
  return " " + text.toLowerCase().replace(/[’']s\b/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}

function indexSections() {
  return getKnowledgeSections().filter((s) => !s.pinned).map((section) => ({
    section,
    names: (section.names ?? []).map(normalize),
    lead: new Set(retrievalWords((section.leadTopics ?? []).join(" "))),
    topics: new Set(retrievalWords(section.topics.join(" "))),
    body: new Set(retrievalWords(section.text.replace(/^[^\n:]+: /gm, ""))),
  }));
}

let index: ReturnType<typeof indexSections> | undefined;

function rankSections(question: string, context: string[]) {
  const pinned = getKnowledgeSections().filter((s) => s.pinned);
  const candidates = (index ??= indexSections());
  const current = normalize(question);
  const prior = normalize(context.join(" "));
  const words = retrievalWords(question);
  const education = /\b(study|studied|education|college|university|degree|scholarship|graduat\w*|school)\b/i
    .test(question.replace(/\bcase stud(y|ies)\b/gi, ""));
  const skills = /\b(technologies|skills?|proficiency|tech stack|toolkit|programming languages)\b/i.test(question);
  const career = /\b(roles?|jobs?|positions?|hire|fit|strengths?|career|experience)\b/i.test(question);
  const named = candidates.filter((c) => c.names.some((name) => current.includes(name)));
  const followUp = !named.length && !education && context.length > 0 &&
    (!words.length || /\b(it|its|that|those|this|they|there|more|else|then|again|why|how so|results?|impact|outcome|stack|metrics?|learn|learning|differently|approach|case study|revenue|funding|how much|how many)\b/i.test(question));
  const priorWords = followUp ? retrievalWords(context.join(" ")) : [];
  const scored = candidates
    .map((c) => {
      const scoreWords = (terms: string[]) => terms.reduce(
        (sum, w) => sum + (c.topics.has(w) ? 3 : c.body.has(w) ? 1 : 0), 0,
      );
      const previousName = followUp && c.names.some((name) => prior.includes(name));
      // Even a long answer about the last project must not crowd out a
      // change of subject. Only use history to resolve an actual follow-up.
      const intent = (education && c.section.id === "education") ||
        (skills && c.section.id === "skills") ||
        (career && c.section.id.startsWith("experience-"));
      const score = (intent ? 8 : 0) + (named.includes(c) ? 1000 : previousName ? 100 : 0) +
        scoreWords(words) + words.filter((w) => c.lead.has(w)).length * 2 + Math.min(5, scoreWords(priorWords) / 4);
      return { section: c.section, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.section.id.localeCompare(b.section.id));

  // Keep a broad question useful without filling every spare token with
  // weak matches. Explicit comparisons keep all named candidates.
  const limit = named.length ? named.length + Number(education) : education && !career && !skills ? 1 : 4;
  const chosen = [...pinned];
  let remaining =
    CORPUS_TOKEN_BUDGET - pinned.reduce((total, s) => total + estimateTokens(s.text), 0);

  for (const { section: candidate } of scored.slice(0, limit)) {
    const cost = estimateTokens(candidate.text) + 1; // +1 for the joining newlines
    if (cost > remaining) continue; // skip, don't stop — a smaller section may still fit
    chosen.push(candidate);
    remaining -= cost;
  }

  // A pinned bio contains figures from unrelated jobs. For a named
  // subject, verify quantities against its own evidence, not the bio.
  const focused = chosen.filter((section) => named.some((c) => c.section === section) ||
    (followUp && section.names?.some((name) => prior.includes(normalize(name)))) ||
    (education && section.id === "education"));
  return { chosen, focused };
}

/**
 * The section ids a question selects. Exported for logging and tests.
 * `context` is recent conversation text (prior turns) used as extra
 * retrieval signal; the budget bounds the result regardless of its length.
 */
export function selectSectionIds(question: string, context: string[] = []): string[] {
  return selectKnowledge(question, context).ids;
}

export function selectKnowledge(question: string, context: string[] = []) {
  const { chosen: sections, focused } = rankSections(question, context);
  const text = sections.map((s) => s.text).join("\n\n");
  const metricEvidence = focused.length ? focused.map((s) => s.text).join("\n\n") : text;
  return { text, metricEvidence, tokenCount: estimateTokens(text), ids: sections.map((s) => s.id) };
}

/** ~4 characters per token is a standard rough estimate for English text. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Each request sends the pinned sections plus the best-scoring sections
 * for that question (selectKnowledge), so grounding size is a per-request
 * cost, not a storage concern — and the binding limit is Groq's
 * tokens-per-minute ceiling, not the model's context window. The
 * models here hold 131,072 tokens; the free tier allows 8,000 per minute.
 * The context window is ~4% used and irrelevant.
 *
 * AI_SPEC.md §2 set the trigger for section retrieval at 20,000 tokens,
 * reasoning about context size. That number was unreachable: a request
 * whose prompt alone exceeds the per-minute allowance fails EVERY time,
 * with no slow degradation to warn anyone first — and it surfaces to the
 * visitor as "AI CORE TEMPORARILY OFFLINE", which points at the API, not
 * at the content change that actually caused it.
 *
 * Note that lib/ai/groq-client.ts's model failover does NOT relax this.
 * Failover spreads separate questions across models with separate budgets;
 * a single question is still served by a single model, so the ceiling on
 * one request is one model's TPM.
 *
 * The budget below is what is left for the corpus after everything else
 * that shares the request. It is deliberately checked against a realistic
 * request rather than an absolute worst case: the history cap (4 turns x
 * 2,000 chars) would reserve 2,000 tokens that a real conversation almost
 * never uses, and budgeting for it would forbid content that works fine.
 */
const TOKENS_PER_MINUTE = Number(process.env.AI_TOKENS_PER_MINUTE ?? 8_000);
const RESERVED_FOR_OUTPUT = Number(process.env.AI_MAX_OUTPUT_TOKENS ?? 500);
const RESERVED_FOR_RULES = 750; // prompt, delimiters and message framing
const RESERVED_FOR_QUESTION = 125; // the 500-character input cap
const RESERVED_FOR_HISTORY = 1_000; // two typical prior turns, not the 4x2000 cap

export const CORPUS_TOKEN_BUDGET =
  TOKENS_PER_MINUTE -
  RESERVED_FOR_OUTPUT -
  RESERVED_FOR_RULES -
  RESERVED_FOR_QUESTION -
  RESERVED_FOR_HISTORY;

export type Knowledge = {
  text: string;
  tokenCount: number;
};

let cached: Knowledge | null = null;

/**
 * Built once per server lifetime and memoized — the corpus is static
 * build-time content, same reasoning as lib/search.ts's command index.
 */
export function getKnowledge(): Knowledge {
  if (cached) return cached;

  const text = getKnowledgeSections().map((s) => s.text).join("\n\n");
  const tokenCount = estimateTokens(text);

  // No warning on total size any more: since selectKnowledge() sends only
  // the sections a question needs, the total corpus is expected to exceed
  // what any one request spends. The guard that matters is per-request, and
  // it lives in e2e/knowledge-budget.spec.ts where npm run verify runs it.

  cached = { text, tokenCount };
  return cached;
}
