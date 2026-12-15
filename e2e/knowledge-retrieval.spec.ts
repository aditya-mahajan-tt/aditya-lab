import { test, expect } from "@playwright/test";
import {
  CORPUS_TOKEN_BUDGET,
  estimateTokens,
  getKnowledgeSections,
  selectKnowledge,
  selectSectionIds,
} from "@/lib/ai/knowledge";

/**
 * Retrieval is only as good as its granularity: if every project lives in
 * one "Projects" section, scoring can never prefer one project over
 * another. These assertions pin the section model itself.
 *
 * Node-run assertions in the Playwright suite, matching the pattern
 * established by e2e/knowledge-budget.spec.ts — no `page` argument, run
 * here because this suite already has the project's TS path aliases.
 */
test("each project and experience entry is its own retrievable section @retrieval", () => {
  const sections = getKnowledgeSections();
  const ids = sections.map((s) => s.id);

  expect(ids).toContain("project-kensara-ai-gtm");
  expect(ids).toContain("project-adda-d2c");
  expect(ids).toContain("experience-accordion");
  expect(ids).toContain("experience-turbotork");

  // No blob sections — the old joined form must be gone.
  expect(ids).not.toContain("projects");
  expect(ids).not.toContain("experience");
});

test("identity and contact sections are pinned @retrieval", () => {
  const pinned = getKnowledgeSections().filter((s) => s.pinned).map((s) => s.id);

  expect(pinned).toContain("site");
  expect(pinned).toContain("about");
  expect(pinned).toContain("contact");
});

test("every section carries topics for scoring @retrieval", () => {
  for (const section of getKnowledgeSections()) {
    expect(section.topics.length, `section ${section.id} has no topics`).toBeGreaterThan(0);
  }
});

test("a question about a named project selects that project's section @retrieval", () => {
  const ids = selectSectionIds("Tell me about the Kensara AI project.");
  expect(ids).toContain("project-kensara-ai-gtm");
});

test("a question naming a leadTopics term ranks the entry that claims it first @retrieval", () => {
  // data/projects.ts gives the Turbotork case study leadTopics including
  // "fundraising" (the experience entry no longer claims them).
  // The question's word matches the topic verbatim, so this is a topic hit
  // rather than a chance body match.
  const firstMatch = selectSectionIds("fundraising").find(
    (id) => !getKnowledgeSections().find((s) => s.id === id)?.pinned,
  );
  expect(firstMatch).toBe("project-turbotork");
});

test("a topic match outranks body-only matches, not just ties broken by id @retrieval", () => {
  // Several project sections mention "thinking" in their body, and their ids
  // sort BEFORE "thinking". Only the 3x topic weighting puts the section
  // whose topics contain the word ahead of them; without it the id tiebreak
  // would put project-adda-d2c first.
  const firstMatch = selectSectionIds("thinking").find(
    (id) => !getKnowledgeSections().find((s) => s.id === id)?.pinned,
  );
  expect(firstMatch).toBe("thinking");
});

test("short topic words like AI are searchable and match whole words only @retrieval", () => {
  const ids = selectSectionIds("AI");

  // "AI" is a leadTopic / title word on these three.
  expect(ids).toContain("experience-turbotork");
  expect(ids).toContain("project-kensara-ai-gtm");
  expect(ids).toContain("experiment-ai-lead-generation-engine");

  // These contain "ai" only inside other words (e.g. "maintain", "detail").
  // Substring matching a 2-letter word would select them.
  expect(ids).not.toContain("education");
  expect(ids).not.toContain("project-adda-d2c");
  expect(ids).not.toContain("project-gostops-gtm");
  expect(ids).not.toContain("experience-accordion");
});

test("pinned sections are always selected, even for an unmatched question @retrieval", () => {
  const ids = selectSectionIds("what is your favourite colour");
  expect(ids).toContain("site");
  expect(ids).toContain("about");
  expect(ids).toContain("contact");
});

test("pinned sections alone fit inside the budget @retrieval", () => {
  const pinnedTokens = getKnowledgeSections()
    .filter((s) => s.pinned)
    .reduce((total, s) => total + estimateTokens(s.text), 0);

  expect(
    pinnedTokens,
    `Pinned sections are ${pinnedTokens} tokens against a budget of ${CORPUS_TOKEN_BUDGET}. ` +
      `Pinned content is sent on every request and cannot be dropped, so this must always fit.`,
  ).toBeLessThanOrEqual(CORPUS_TOKEN_BUDGET);
});

test("selection is deterministic for the same question @retrieval", () => {
  const a = selectSectionIds("What has he built?");
  const b = selectSectionIds("What has he built?");
  expect(a).toEqual(b);
});

test("a broad question still fits the token budget @retrieval", () => {
  const { tokenCount } = selectKnowledge("Tell me about every project and every job he has had");
  expect(tokenCount).toBeLessThanOrEqual(CORPUS_TOKEN_BUDGET);
});

/**
 * Follow-ups ("tell me more about that") carry no scoring words of their own;
 * the entity is in the prior assistant turn. Selecting on the question alone
 * grounds the follow-up in pinned sections only, and isGrounded then refuses
 * an answer that correctly names what the previous turn discussed.
 */
const PRIOR_TURN = "Aditya built the Kensara AI go-to-market system, which automated outreach.";

test("conversation context grounds a follow-up that names nothing itself @retrieval", () => {
  const followUp = "tell me more about that";
  expect(selectSectionIds(followUp)).not.toContain("project-kensara-ai-gtm");
  expect(selectSectionIds(followUp, [PRIOR_TURN])).toContain("project-kensara-ai-gtm");
});

test("the token budget still binds when context is supplied @retrieval", () => {
  const hugeContext = getKnowledgeSections()
    .map((s) => s.text)
    .join(" ")
    .repeat(3);
  const { tokenCount } = selectKnowledge("tell me more about that", [hugeContext, hugeContext]);
  expect(tokenCount).toBeLessThanOrEqual(CORPUS_TOKEN_BUDGET);
});

test("Turbotork is a retrievable project section @retrieval", () => {
  expect(getKnowledgeSections().map((s) => s.id)).toContain("project-turbotork");
});

test("the chatbot retrieves the résumé's five-agent Turbotork workflow @retrieval", () => {
  const { metricEvidence } = selectKnowledge("How many agents did Turbotork use?");
  expect(metricEvidence).toContain("5-agent AI workflow covered plan, build, review, QA, deploy");
});

test("AI, leadership and founding questions retrieve Turbotork @retrieval", () => {
  for (const question of [
    "What AI work has he done?",
    "Has he led a team?",
    "Tell me about his founding experience.",
  ]) {
    expect(selectSectionIds(question), `question: ${question}`).toContain("project-turbotork");
  }
});

test("a project's leadTopics reach the corpus as a PRIMARY REFERENCE line @retrieval", () => {
  const turbotork = getKnowledgeSections().find((s) => s.id === "project-turbotork");
  expect(turbotork).toBeDefined();
  expect(turbotork!.text).toContain("PRIMARY REFERENCE for questions about:");
  expect(turbotork!.text).toContain("fundraising");
});

test("ORBIT is its own retrievable section and answers a personal-automation question @retrieval", () => {
  expect(getKnowledgeSections().map((s) => s.id)).toContain("workflow-orbit");
  expect(selectSectionIds("What personal automation has he built?")).toContain("workflow-orbit");
});

test("Turbotork stays the primary reference for AI agent work @retrieval", () => {
  const pinned = new Set(getKnowledgeSections().filter((s) => s.pinned).map((s) => s.id));
  const ranked = selectSectionIds("Tell me about his AI agent work").filter((id) => !pinned.has(id));
  expect(ranked[0]).toBe("project-turbotork");
});

test("ORBIT's approved prose reaches the corpus, without any draft marker @retrieval", () => {
  const text = getKnowledgeSections().find((s) => s.id === "workflow-orbit")?.text ?? "";
  expect(text).not.toContain("AI_DRAFT_REVIEW");
  expect(text).toContain("Principle, One state file");
  expect(text).toContain("Check, Three active projects");
});

test("a role-fit question selects the pinned career summary @retrieval", () => {
  expect(selectSectionIds("which roles is aditya good for in product & tech?")).toContain(
    "career-summary",
  );
});

test("a question naming two employers selects both experience entries @retrieval", () => {
  const ids = selectSectionIds("tell me about his work at turbotork and accordion");
  expect(ids).toContain("experience-turbotork");
  expect(ids).toContain("experience-accordion");
});

test("the career summary names every job and degree from /data @retrieval", () => {
  const text = getKnowledgeSections().find((s) => s.id === "career-summary")?.text ?? "";
  expect(text).toContain("Turbotork");
  expect(text).toContain("Accordion");
  expect(text).toContain("Masters' Union");
});

test("common recruiter questions retrieve the right evidence first @retrieval", () => {
  const pinned = new Set(getKnowledgeSections().filter((s) => s.pinned).map((s) => s.id));
  for (const [question, expected] of [
    ["Where did he study?", "education"],
    ["What technologies does he use?", "skills"],
    ["Where did he go to college?", "education"],
    ["What was his role at Accordion?", "experience-accordion"],
    ["What did Aditya do at Merilytics?", "experience-accordion"],
  ]) {
    const result = selectKnowledge(question!);
    expect(result.ids.filter((id) => !pinned.has(id))[0], question).toBe(expected);
    expect(result.tokenCount).toBeLessThan(3500);
  }
});

test("follow-ups keep evidence but explicit topic switches discard stale context @retrieval", () => {
  const history = ["What did he build at Turbotork?", "Aditya led the AI agent workflow at Turbotork."];
  const followUp = selectKnowledge("What would he do differently?", history);
  expect(followUp.text).toContain("automated tests");
  const switched = selectKnowledge("What about Adda?", history);
  expect(switched.ids).toContain("project-adda-d2c");
  expect(switched.ids).not.toContain("project-turbotork");
  expect(switched.tokenCount).toBeLessThan(2500);
  expect(selectKnowledge("AI Lead Generation Engine").text).toContain("custom Python script");
});
