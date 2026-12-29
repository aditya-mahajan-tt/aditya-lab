import { test, expect, type Page } from "@playwright/test";
import { loopSteps, stations } from "../data/stations";
import { thinking } from "../data/thinking";

/**
 * PLAN.md Phase 13, first slice: the six-station Lab environment. Only
 * "workstation" has a real 3D object so far (data/stations.ts `built`) —
 * the rest are instanced placeholder markers, hence no per-station 3D
 * interaction assertions yet. What has to hold regardless of that: every
 * station is a real, working route with no 3D required (CLAUDE.md §3.5),
 * and the 3D layer mounts and runs cleanly when it is allowed to.
 */
async function forceQuality(page: Page, quality: string) {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "aditya-lab",
      JSON.stringify({ state: { soundEnabled: false, quality: value }, version: 0 }),
    );
  }, quality);
}

test("every station is a real link to a working route", async ({ page }) => {
  await page.goto("/lab");
  const section = page.locator('section[aria-labelledby="lab-env-heading"]');

  for (const station of stations) {
    const link = section.getByRole("link", { name: new RegExp(station.label, "i") });
    await expect(link).toHaveAttribute("href", station.route);
  }
});

test("the fallback list works with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/lab");

  for (const station of stations) {
    await expect(page.getByRole("link", { name: new RegExp(station.label, "i") })).toHaveAttribute(
      "href",
      station.route,
    );
  }
  await context.close();
});

test("an explicit HIGH mounts a single canvas for the Lab environment", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console.error: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));

  await forceQuality(page, "high");
  await page.goto("/lab");

  const heading = page.locator("#lab-env-heading");
  await heading.scrollIntoViewIfNeeded();
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 15_000 });

  expect(problems, "the Lab environment produced console errors").toEqual([]);
});

test("next steps to the following station and spotlights its fallback card", async ({ page }) => {
  await forceQuality(page, "high");
  await page.goto("/lab");
  await page.locator("#lab-env-heading").scrollIntoViewIfNeeded();

  const next = page.getByRole("button", { name: "Next station" });
  await expect(next).toBeVisible({ timeout: 15_000 });

  const second = stations.find((s) => s.order === 1)!;
  await next.click();

  await expect(
    page.getByRole("link", { name: new RegExp(`Open ${second.label}`, "i") }),
  ).toBeVisible();

  const card = page
    .locator('section[aria-labelledby="lab-env-heading"] li')
    .filter({ hasText: second.label });
  await expect(card).toHaveAttribute("data-active", "true");
});

test("prev is disabled at the first station and re-enables after next", async ({ page }) => {
  await forceQuality(page, "high");
  await page.goto("/lab");
  await page.locator("#lab-env-heading").scrollIntoViewIfNeeded();

  const prev = page.getByRole("button", { name: "Previous station" });
  const next = page.getByRole("button", { name: "Next station" });
  await expect(prev).toBeVisible({ timeout: 15_000 });
  await expect(prev).toBeDisabled();

  await next.click();
  await expect(prev).toBeEnabled();
});

test("station destinations are directly available in the main menu with scripts off", async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  await page.goto("/");
  await page.locator("header summary").click();
  for (const { route } of stations) {
    await expect(page.locator(`nav[aria-label="Full site"] a[href="${route}"]`)).toBeVisible();
  }
  await page.close();
});

test("the stations walk the How I Think loop once, in order", () => {
  expect(loopSteps).toEqual(thinking.steps.map((step) => step.label));
});

test("a station lights its steps, opens the matching one and links back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab");
  const next = page.getByRole("button", { name: "Next station" });
  await expect(page.locator('[data-mini-hub="lit"]')).toHaveCount(1);
  await next.click();
  await next.click();
  await expect(page.locator('[data-mini-hub="lit"]')).toHaveCount(2);

  await page.getByRole("link", { name: /How I think/ }).click();
  await expect(page).toHaveURL(/\/thinking#understand$/);
  const caption = page.locator("figcaption");
  await expect(caption).toContainText(thinking.steps[2]!.body);
  await expect(caption.getByRole("link", { name: /Strategy Wall/ })).toHaveAttribute(
    "href",
    "/systems#strategy-heading",
  );
  await page.locator("main").getByRole("link", { name: /Lab stations/i }).click();
  await expect(page).toHaveURL("/lab");
});
