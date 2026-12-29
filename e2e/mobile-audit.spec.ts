import { test, expect } from "@playwright/test";

/**
 * Regression suite for docs/superpowers/specs/2026-09-06-mobile-audit-and-orbital-hero-design.md §2.
 * Fixed at 375×812 (iPhone 13) to match the audit's conditions regardless
 * of which playwright.config.ts project runs this file.
 */
test.use({ viewport: { width: 375, height: 812 } });

test("check:placeholders --strict exits non-zero when data has an outstanding token", async () => {
  const { spawnSync } = await import("node:child_process");
  const { writeFileSync, unlinkSync } = await import("node:fs");
  const { join } = await import("node:path");

  // Proves the gate is armed by injecting a synthetic placeholder into
  // /data for the duration of this check, rather than relying on real
  // content happening to still be incomplete — that assumption broke the
  // moment content actually caught up (2026-09-10: every real
  // `_REQUIRED` token in /data was filled or removed).
  const scratchPath = join(process.cwd(), "data", "__placeholder-gate-check.ts");
  writeFileSync(scratchPath, 'export const scratch = "[SCRATCH_TOKEN_REQUIRED]";\n');
  try {
    const run = spawnSync("node", ["scripts/check-placeholders.mjs", "--strict"], {
      encoding: "utf8",
    });
    expect(run.status).not.toBe(0);
  } finally {
    unlinkSync(scratchPath);
    // Regenerate CONTENT_TODO.md against real /data again — otherwise it's
    // left reflecting the scratch file's now-deleted placeholder.
    spawnSync("node", ["scripts/check-placeholders.mjs"], { encoding: "utf8" });
  }
});

test("no interactive element renders under 44px in either dimension at 375px", async ({ page }) => {
  const routes = ["/", "/projects/gostops-gtm", "/resume", "/contact"];
  const offenders: string[] = [];

  for (const route of routes) {
    await page.goto(route, { waitUntil: "networkidle" });

    if (route === "/") {
      await page.getByRole("button", { name: "Open Ask the Lab" }).click();
      await expect(page.locator('dialog[aria-label="Ask the Lab"]')).toBeVisible();
    }

    const found = await page.evaluate(() => {
      const isVisible = (el: Element) => {
        // Content of a closed native <details> (e.g. NavOverlay's route-link
        // panel) is not display:none — Chromium implements it via
        // content-visibility:hidden, so getComputedStyle/getBoundingClientRect
        // report misleading non-zero-ish dimensions for genuinely
        // non-hit-testable content. checkVisibility() correctly reports false
        // for it; fall back to the cruder checks where it's unsupported.
        const checkable = el as unknown as { checkVisibility?: () => boolean };
        if (typeof checkable.checkVisibility === "function" && !checkable.checkVisibility())
          return false;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")
          return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };
      const bad: string[] = [];
      for (const el of document.querySelectorAll("a, button, [role=button]")) {
        if (!isVisible(el)) continue;
        // sr-only elements (skip link, visually-hidden form controls paired
        // with a visible label) are intentionally smaller than 44px until
        // focused — not a tap-target defect.
        if (
          getComputedStyle(el).position === "absolute" &&
          el.className.toString().includes("sr-only")
        )
          continue;
        const rect = el.getBoundingClientRect();
        if (rect.height < 44 || rect.width < 44) {
          bad.push(
            `${el.tagName.toLowerCase()} "${(el.textContent || "").trim().slice(0, 30)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
          );
        }
      }
      return bad;
    });

    for (const f of found) offenders.push(`${route}: ${f}`);

    if (route === "/") await page.keyboard.press("Escape");
  }

  expect(offenders, offenders.join("\n")).toEqual([]);
});

test("the command palette trigger is hidden at 375px but Ctrl+K still opens it", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Open command palette" })).toBeHidden();

  await page.getByRole("button", { name: "Open Ask the Lab" }).focus();
  await page.keyboard.press("Control+k");
  await expect(page.locator('dialog[aria-label="Command palette"]')).toBeVisible();
});

test("MENU and the floating chat have visible borders at 375px", async ({ page }) => {
  await page.goto("/");
  // borderStyle is "solid" on every element in this Tailwind v4 build
  // (preflight sets border: 0 solid globally) regardless of whether the
  // `border` utility is applied — it can't tell "has a border" from
  // "doesn't". borderTopWidth is the property Tailwind's `border` utility
  // actually changes (0px -> 1px), so it's the one that can fail if the
  // border is ever removed.
  const menuBorderWidth = await page
    .locator("header summary")
    .evaluate((el) => getComputedStyle(el).borderTopWidth);
  const askBorderWidth = await page
    .getByRole("button", { name: "Open Ask the Lab" })
    .evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(menuBorderWidth).not.toBe("0px");
  expect(menuBorderWidth).toBe(askBorderWidth);
});

test("the mobile menu opens directly into content, without a large empty band above it", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header summary").click();

  const panel = page.locator('nav[aria-label="Full site"]');
  await expect(panel).toBeVisible();

  const firstItemTop = await panel
    .locator("a")
    .first()
    .evaluate((el) => el.getBoundingClientRect().top);
  expect(firstItemTop, "first nav item starts too far down the viewport").toBeLessThan(180);
});

test("the full mobile menu is compact enough that CONTACT and RESUME are within a short scroll", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header summary").click();

  const panel = page.locator('nav[aria-label="Full site"]');
  await expect(panel).toBeVisible();

  const scrollHeight = await panel.evaluate((el) => el.scrollHeight);
  // Regression guard against reintroducing per-row bloat: the un-tightened
  // menu measured well over 1400px of scrollHeight for these ten items;
  // the tightened version should stay under 950px.
  expect(scrollHeight, `menu content is ${scrollHeight}px tall`).toBeLessThan(950);

  const resumeLink = panel.getByRole("link", { name: /RESUME/ });
  await resumeLink.scrollIntoViewIfNeeded();
  await expect(resumeLink).toBeVisible();
});

test("the Strategy Wall diagram renders as a real SVG (not a text list) at 375px", async ({
  page,
}) => {
  await page.goto("/systems", { waitUntil: "networkidle" });

  const strategySection = page.locator("section", { hasText: "Strategy Wall" }).first();
  const mobileFigure = strategySection.locator("figure svg").last();
  await expect(mobileFigure).toBeVisible();

  const nodeCount = await mobileFigure.locator("rect").count();
  expect(nodeCount).toBeGreaterThanOrEqual(6); // MARKET, SEGMENTATION, ICP, POSITIONING, CHANNEL, GTM

  await mobileFigure.locator("g").first().click();
  await expect(strategySection.locator("figcaption").last()).not.toHaveText(
    "Tap a stage for detail.",
  );
});

test("the goSTOPS process diagram renders on the project detail page at 375px", async ({
  page,
}) => {
  await page.goto("/projects/gostops-gtm", { waitUntil: "networkidle" });

  await page.getByText("Read the full case study").click();
  const figures = page.locator("figure");
  const mobileFigure = figures.last();
  await expect(mobileFigure.locator("svg")).toBeVisible();

  const nodeCount = await mobileFigure.locator("rect").count();
  expect(nodeCount).toBe(5); // PROBLEM, RESEARCH, SEGMENTATION, STRATEGY, EXECUTION
});

test("every orbital hero body is a real, working link even with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto("/#map");

  // Two work entries, eight independent projects, five skills and one experiment.
  // This asserted 11 while main already had 6 projects (real count 12), so it was stale before the projects restructure.
  const links = page.locator(
    "h2:has-text('What I work on, by discipline') ~ * a, h2:has-text('What I work on, by discipline') + * a",
  );
  const hrefs = await page.evaluate(() => {
    const heading = [...document.querySelectorAll("h2")].find(
      (h) => h.textContent === "What I work on, by discipline",
    );
    const container = heading?.parentElement;
    return container ? [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")) : [];
  });

  expect(hrefs.length).toBe(16);
  expect(hrefs).toContain("/systems/orbit");
  // Each of the 5 capability nodes routes to its own pre-selected group
  // (data/queries.ts's getHeroBodies) rather than all 5 sharing one anchor.
  expect(hrefs).toContain("/systems?capability=THINK#neural-heading");
  expect(hrefs).toContain("/systems?capability=BUILD#neural-heading");
  expect(hrefs).toContain("/systems?capability=AUTOMATE#neural-heading");
  expect(hrefs).toContain("/systems?capability=INTELLIGENCE#neural-heading");
  expect(hrefs).toContain("/systems?capability=GROW#neural-heading");
  expect(hrefs).toContain("/projects/gostops-gtm");
  expect(hrefs).toContain("/projects/kensara-ai-gtm");
  expect(hrefs).toContain("/projects/adda-d2c");
  expect(hrefs).toContain("/projects/leadiq");
  expect(hrefs).toContain("/experiments/ai-lead-generation-engine");
  expect(hrefs).toContain("/work/turbotork");
  expect(hrefs).toContain("/work#job-accordion");
  expect(hrefs).toContain("/projects/mezzala");
  expect(hrefs).toContain("/projects/touchd-gtm");
  expect(hrefs).toContain("/projects/pepperfry-experience-index");

  await context.close();
});

test("the web has 16 distinct keyboard and pointer destinations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#map", { waitUntil: "networkidle" });
  const nodes = page.locator(".core-dom a");
  await expect(nodes).toHaveCount(16);
  const targets = await nodes.evaluateAll((links) =>
    links.map((link) => {
      const rect = link.getBoundingClientRect();
      return (
        document
          .elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
          ?.closest("a") === link
      );
    }),
  );
  expect(targets.every(Boolean)).toBe(true);
  const feature = page.locator('.web-node[href="/work/turbotork"]');
  await expect(feature).toHaveAttribute("aria-label", /ai, product, business/);
  await feature.focus();
  await expect(feature).toBeFocused();
  expect(await feature.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
});

test("the web stays in place when inspecting each star", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#map", { waitUntil: "networkidle" });
  const field = page.locator(".web-field");
  const before = await field.boundingBox();
  for (const a of await field.getByRole("link").all()) {
    await a.focus();
    await expect(page.locator(".web-hint")).toContainText(" — ");
    expect(await field.boundingBox()).toEqual(before);
  }
});

test("section filters expose only matching stars and index entries", async ({ page }) => {
  await page.goto("/#map");
  const group = page.getByRole("group", { name: "Filter destinations" });
  for (const [name, count] of [
    ["Work", 2],
    ["Projects", 8],
    ["Skills", 5],
    ["Experiments", 1],
    ["All", 16],
  ] as const) {
    const button = group.getByRole("button", { name: new RegExp("^" + name) });
    await button.click();
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".web-node:visible")).toHaveCount(count);
    await expect(page.locator(".node-index a")).toHaveCount(count);
    const targets = await page
      .locator(".web-node:visible")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    if (name === "Work") expect(targets.sort()).toEqual(["/work#job-accordion", "/work/turbotork"]);
    if (name === "Projects") {
      expect(targets).toContain("/systems/orbit");
      expect(targets).not.toContain("/work/turbotork");
    }
    if (name === "Skills")
      expect(targets.every((href) => href?.startsWith("/systems?capability="))).toBe(true);
  }
});

test("keyboard navigation re-centres the web on the selected project", async ({ page }) => {
  await page.goto("/#map", { waitUntil: "networkidle" });
  const selector = '.web-node[href="/projects/kensara-ai-gtm"]';
  await page.locator(selector).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/kensara-ai-gtm/);
  await page.getByText("Explore related work on the map").click();
  await expect(page.locator(selector)).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".web-connected a").first()).toBeAttached();
});
