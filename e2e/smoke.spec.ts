import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * The smoke suite is the mechanical half of the Definition of Done
 * (CLAUDE.md §4). Every route must pass every check here, at every phase.
 */

const ROUTES = [
  "/",
  "/lab",
  "/work",
  "/work/turbotork",
  "/projects",
  "/projects/mezzala",
  "/projects/leadiq",
  "/projects/adda-d2c",
  "/projects/kensara-ai-gtm",
  "/projects/touchd-gtm",
  "/projects/pepperfry-experience-index",
  "/projects/gostops-gtm",
  "/systems",
  "/systems/orbit",
  "/experiments",
  "/experiments/hidden",
  "/experiments/ai-lead-generation-engine",
  "/thinking",
  "/about",
  "/build",
  "/contact",
  "/resume",
];

function captureProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console.error: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  return problems;
}

for (const route of ROUTES) {
  test.describe(`route ${route}`, () => {
    test("renders cleanly with exactly one h1 and no console errors", async ({ page }) => {
      const problems = captureProblems(page);

      const response = await page.goto(route);
      expect(response?.status(), `${route} should return 200`).toBe(200);

      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toBeVisible();

      expect(problems, `${route} produced console errors`).toEqual([]);
    });

    test("has no horizontal overflow", async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `${route} overflows horizontally`).toBe(false);
    });

    test("every image has an alt attribute", async ({ page }) => {
      await page.goto(route);
      const missing = await page.evaluate(
        () => [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length,
      );
      expect(missing, `${route} has images without alt`).toBe(0);
    });

    test("heading levels never skip", async ({ page }) => {
      await page.goto(route);
      const levels = await page.evaluate(() =>
        [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])),
      );
      let previous = 0;
      for (const level of levels) {
        expect(level - previous, `${route} skips a heading level`).toBeLessThanOrEqual(1);
        previous = Math.max(previous, level);
      }
    });

    test("has no automated accessibility violations (axe, WCAG 2.1 AA)", async ({ page }) => {
      await page.goto(route);
      // Settle every GSAP scroll reveal first (same reasoning as
      // scripts/screenshots.mjs): scanning mid-tween catches RevealText
      // content at e.g. 13% opacity and axe correctly, but misleadingly,
      // flags that as a contrast violation. once:true means this persists.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(100);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const summary = results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.help}`,
      );
      expect(summary, `${route} has axe violations`).toEqual([]);
    });
  });
}

test("the resume PDF is never prefetched as a page route", async ({ page }) => {
  const prefetches: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(".pdf") && r.url().includes("_rsc=")) prefetches.push(r.url());
  });
  await page.goto("/resume", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /Download PDF/ }).hover();
  await page.waitForTimeout(500);
  expect(prefetches).toEqual([]);
});

test("the hidden Lab Log is neither served nor listed", async ({ request }) => {
  expect((await request.get("/log")).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/log");
});

for (const [route, title] of [
  ["/projects/mezzala", "Mezzala — ADITYA LAB"],
  ["/about", "About — ADITYA LAB"],
]) {
  test(`sharing ${route} previews that page, not the homepage`, async ({ page }) => {
    await page.goto(route);
    const meta = (name: string) =>
      page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute("content");
    expect(await meta("og:title")).toBe(title);
    expect(await meta("twitter:title")).toBe(title);
    expect(await meta("og:url")).toMatch(new RegExp(`${route}$`));
    expect(await meta("og:description")).toBe(await meta("description"));
  });
}

test("404 route renders the custom not-found page", async ({ page }) => {
  const response = await page.goto("/definitely-not-a-real-route");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
});

test("skip link is the first focusable element and reaches main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("href"));
  expect(focused).toBe("#main");
});

test("every menu link is reachable using only the keyboard", async ({ page }) => {
  await page.goto("/");

  await page.locator("header summary").focus();
  await page.keyboard.press("Enter");

  const panel = page.locator('nav[aria-label="More from the lab"]');
  await expect(panel).toBeVisible();
  // Wait for the focus trap to actually attach (same race as the "no focus
  // escapes" test below) before driving it further.
  await expect(panel.locator("a").first()).toBeFocused();

  const links = panel.locator("a");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(links.nth(i)).toBeVisible();
  }

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.locator("header summary")).toBeFocused();
});

test("no focus escapes the open menu overlay", async ({ page }) => {
  await page.goto("/");
  await page.locator("header summary").click();

  const panel = page.locator('nav[aria-label="More from the lab"]');
  await expect(panel).toBeVisible();
  // The trap attaches on a React effect one tick after the native <details>
  // toggle — wait for its auto-focus so the Tab loop below can't race ahead
  // of it (a real keypress never could; a scripted one occasionally can).
  await expect(panel.locator("a").first()).toBeFocused();

  const linkCount = await panel.locator("a").count();
  for (let i = 0; i < linkCount + 2; i++) {
    await page.keyboard.press("Tab");
  }

  const focusStayedInside = await page.evaluate(() => {
    const el = document.querySelector('nav[aria-label="More from the lab"]');
    return el?.contains(document.activeElement) ?? false;
  });
  expect(focusStayedInside).toBe(true);
});

test("command palette opens with the keyboard shortcut, searches, and navigates", async ({
  page,
  isMobile,
}) => {
  test.skip(
    isMobile,
    "the ⌘K trigger is hidden below md — no keyboard shortcut to discover on touch",
  );
  await page.goto("/");
  // Wait for hydration — the global ⌘K listener only exists after React
  // attaches, same as it would for a real visitor.
  await page.getByRole("button", { name: "Open command palette" }).focus();

  await page.keyboard.press("Control+k");
  const dialog = page.locator('dialog[aria-label="Command palette"]');
  await expect(dialog).toBeVisible();

  const input = dialog.getByRole("combobox");
  await expect(input).toBeFocused();

  await input.fill("work");
  await expect(dialog.getByRole("option").first()).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/work$/);
});

test("command palette closes on Escape and returns focus to its trigger", async ({
  page,
  isMobile,
}) => {
  test.skip(
    isMobile,
    "the ⌘K trigger is hidden below md — no keyboard shortcut to discover on touch",
  );
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open command palette" });
  await trigger.focus();

  await page.keyboard.press("Control+k");
  const dialog = page.locator('dialog[aria-label="Command palette"]');
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the project archive filters by category across both groups", async ({ page }) => {
  await page.goto("/projects");
  const items = page.locator('ul li a[href^="/projects/"], ul li a[href^="/systems/"]');
  const totalCount = await items.count();
  expect(totalCount).toBe(8);
  expect(
    new Set(await items.evaluateAll((rows) => rows.map((a) => a.getAttribute("href")))).size,
  ).toBe(8);

  await page.getByRole("button", { name: /Strategy studies/ }).click();
  const filteredCount = await items.count();
  expect(filteredCount).toBe(4);
  expect(filteredCount).toBeLessThan(totalCount);

  await page.getByRole("button", { name: /^All/ }).click();
  await expect(items).toHaveCount(totalCount);
});

test("/work lists Turbotork and Accordion but not UltraTech", async ({ page }) => {
  await page.goto("/work");
  await expect(page.getByRole("heading", { level: 2, name: /Turbotork/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /Accordion/ })).toBeVisible();
  await expect(page.getByText("UltraTech")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Read the case study/ })).toHaveAttribute(
    "href",
    "/work/turbotork",
  );
  await expect(
    page.locator(".chapter-track").getByRole("link", { name: /Projects/i }),
  ).toHaveAttribute("href", "/projects");
});

test("/projects has both section headings, ORBIT links to /systems/orbit and sorts after Mezzala", async ({
  page,
}) => {
  await page.goto("/projects");
  await expect(page.getByRole("heading", { level: 2, name: "Products & ventures" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Strategy studies" })).toBeVisible();

  const hrefs = await page
    .locator("ul li a")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  const built = hrefs.filter((h) => h === "/projects/mezzala" || h === "/systems/orbit");
  expect(built).toEqual(["/projects/mezzala", "/systems/orbit"]);
  await expect(page.locator('a[href="/systems/orbit"]')).toContainText(
    "A daily planner and AI tool shortlist",
  );
});

test("old /work/<slug> project URLs permanently redirect to /projects/<slug>", async ({
  request,
}) => {
  const res = await request.get("/work/kensara-ai-gtm", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toBe("/projects/kensara-ai-gtm");

  const turbotork = await request.get("/work/turbotork", { maxRedirects: 0 });
  expect(turbotork.status()).toBe(200);
});

test("content and navigation still render with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();

  // The wordmark link works with no JS at all.
  await expect(page.locator("header nav a").first()).toBeVisible();

  // The menu overlay is a native <details>/<summary> disclosure: it opens,
  // and every route it reveals is a real, working link, with zero JS.
  await page.locator("header summary").click();
  const thinkingLink = page.locator('nav[aria-label="More from the lab"] a[href="/thinking"]');
  await expect(thinkingLink).toBeVisible();
  await thinkingLink.click();
  await expect(page).toHaveURL(/\/thinking$/);

  // The projects archive's default (unfiltered) state is server-rendered — the
  // full list is there and reachable with no JS to run the filter.
  await page.goto("/projects");
  await expect(page.locator('ul li a[href^="/projects/"]').first()).toBeVisible();

  await context.close();
});

test("under prefers-reduced-motion, scroll-revealed content is immediately visible with no transform", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");

  // A RevealText-wrapped heading well below the fold — under normal motion
  // this starts at opacity:0 until scrolled into view. Under reduced
  // motion it must already be fully visible, unscrolled.
  const heading = page.locator("#education-heading");
  await expect(heading).toBeVisible();
  const style = await heading.evaluate((el) => {
    const parent = el.closest("div");
    const computed = parent ? getComputedStyle(parent) : null;
    return { opacity: computed?.opacity, transform: computed?.transform };
  });
  expect(style.opacity).toBe("1");
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(style.transform);
});

test("scroll-revealed content becomes visible once scrolled into view", async ({ page }) => {
  await page.goto("/about");
  const heading = page.locator("#education-heading");
  const revealParent = heading.locator("xpath=ancestor::div[1]");

  // Above the fold, before any scroll: still mid-reveal (opacity 0, per
  // useScrollReveal's initial gsap.set), never mistaken for missing content
  // since it's already in the DOM and reachable — just not yet faded in.
  await expect(revealParent).toBeAttached();

  await heading.scrollIntoViewIfNeeded();
  await expect(revealParent).toHaveCSS("opacity", "1", { timeout: 5000 });
});

// QA_AND_PERFORMANCE.md §4 failure tests. WebGL off and WebGL context-lost
// now have a 3D layer to fail and live in e2e/webgl.spec.ts. "AI key removed"
// now has an assistant to fail too — see e2e/ask-the-lab.spec.ts's offline-state
// test, which mocks a failed /api/ask response rather than depending on
// whether AI_PROVIDER_API_KEY happens to be configured in this environment.

test("content still loads and is usable on a throttled slow connection", async ({
  page,
  context,
}) => {
  const client = await context.newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 400,
    downloadThroughput: (500 * 1024) / 8, // ~500kbps, roughly "Slow 3G"
    uploadThroughput: (500 * 1024) / 8,
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Projects" })).toBeVisible();
});

test("page remains usable at 200% browser zoom", async ({ page }) => {
  await page.goto("/about");
  await page.evaluate(() => {
    document.documentElement.style.zoom = "2";
  });
  await expect(page.locator("h1")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow, "200% zoom overflows horizontally").toBe(false);
});

test("homepage gives the central profile, four clear destinations and the recruiter path without JavaScript", async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  await page.goto("/");
  await expect(page.locator(".web-node:visible")).toHaveCount(5);
  await expect(page.locator('header a[href$=".pdf"]')).toBeInViewport();
  await expect(page.locator('header .web-nav-links > a[href="/contact"]')).toBeInViewport();
  for (const path of [
    "/work/turbotork",
    "/work#job-accordion",
    "/about#education",
    "/about",
    "/projects/mezzala",
  ]) {
    const destination = page.locator(`.journey a[data-tour][href="${path}"]`);
    await expect(destination).toBeInViewport();
    await destination.click();
    await expect(page).toHaveURL(path);
    if (path !== "/projects/mezzala") await page.goBack();
  }
  await expect(page.locator("figure:visible img")).toHaveAttribute("src", /433/);
  await page.locator('label[for="3-5-2"]').click();
  await expect(page.locator("figure:visible img")).toHaveAttribute("src", /352/);
  await expect(page.getByRole("link", { name: /Play Mezzala/ })).toHaveAttribute(
    "href",
    "https://mezzala.dev",
  );
  await page.getByText("Read the full case study").click();
  await expect(page.locator("#s-05")).toBeAttached();
  await page.close();
});

test("the home ship and the central profile and four highlighted links share the original expandable web", async ({
  page,
}) => {
  await page.goto("/");
  const canvas = page.locator(".web-field canvas");
  await expect(canvas).toBeVisible();
  const original = await canvas.elementHandle();
  await expect(page.locator(".web-node:visible")).toHaveCount(5);
  const education = page.locator('[data-tour="education"]');
  await expect(education).toContainText("BITS Pilani");
  await expect(education).toContainText("Masters’ Union");
  await page.getByRole("button", { name: "Expand map" }).click();
  await expect(page.locator(".web-node:visible")).toHaveCount(16);
  await expect(page.getByRole("group", { name: "Filter destinations" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".web-node:visible")).toHaveCount(5);
  await page.getByRole("button", { name: "Expand map" }).click();
  await page.locator('header nav[aria-label="Primary"] > a').click();
  await expect(page).toHaveURL("/");
  await expect(page.locator(".web-node:visible")).toHaveCount(5);
  await page.goBack();
  await expect(page.locator(".web-node:visible")).toHaveCount(16);
  await page.locator('.chapter-track a[href="/"]').click();
  await expect(page.locator(".web-node:visible")).toHaveCount(5);
  expect(await original?.evaluate((node) => node.isConnected)).toBe(true);
});

test("the floating assistant stays in place across navigation and Windows shows Ctrl+K", async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "platform", { get: () => "Win32" }),
  );
  await page.goto("/");
  if (!isMobile) await expect(page.locator('[data-tour="palette"]')).toHaveText("Ctrl+K");
  await page.locator('[data-tour="education"]').click();
  await expect(page.locator("#education")).toBeInViewport();
  await expect(page.locator("#education")).toContainText("Pilani");
  await expect(page.locator("#education")).toContainText("Masters' Union");
  await expect(page.locator(".chat-launcher")).toBeInViewport();
  await page.keyboard.press("Control+k");
  await expect(page.locator('dialog[aria-label="Command palette"]')).toContainText("Ctrl+K");
});

test("project strips: keyboard focus opens a strip, Enter then follows it", async ({ page }) => {
  await page.goto("/projects");
  const strips = page.getByRole("region", { name: "Products & ventures" }).locator(".shutter-item");
  await expect(strips).toHaveCount(4);
  await expect(strips.nth(0)).toHaveAttribute("data-active", "true");

  await strips.nth(0).locator("a").focus();
  await page.keyboard.press("Tab");
  await expect(strips.nth(1)).toHaveAttribute("data-active", "true");
  await expect(strips.nth(0)).toHaveAttribute("data-active", "false");

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/systems\/orbit$/);
});

test("the gallery, ORBIT and its neighbours follow the same sequence", async ({ page }) => {
  await page.goto("/projects/mezzala");
  const nav = page.getByRole("navigation", { name: "Project navigation" });
  await expect(nav.getByRole("link", { name: /Next · ORBIT/ })).toHaveAttribute(
    "href",
    "/systems/orbit",
  );
  await page.goto("/systems/orbit");
  await expect(nav.getByRole("link", { name: /Mezzala/ })).toHaveAttribute(
    "href",
    "/projects/mezzala",
  );
  await expect(nav.getByRole("link", { name: /LeadIQ/ })).toHaveAttribute(
    "href",
    "/projects/leadiq",
  );
});
