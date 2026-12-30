import { expect, test } from "@playwright/test";
import { directory, menuItems, primaryLinks } from "@/data/navigation";

test("the menu repeats nothing from the header, and search still covers every page", () => {
  const header: string[] = [...primaryLinks.map((l) => l.href), "/contact", "/resume"];
  expect(menuItems.map((l) => l.href).filter((href) => header.includes(href))).toEqual([]);
  const all = directory.map((l) => l.href);
  expect(new Set(all).size).toBe(all.length);
  expect(all).toEqual(expect.arrayContaining([...header, ...menuItems.map((l) => l.href)]));
});

test("one sticky journey keeps the chapter order and location on every page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const track = page.locator(".chapter-track");
  const links = track.getByRole("link");
  await expect(links).toHaveText(["HOME", "WORK", "PROJECTS", "LAB STATIONS", "ABOUT"]);
  await expect(links.first()).toHaveAttribute("aria-current", "location");
  await expect(track.locator("svg")).toHaveCount(5);
  await expect(page.locator(".thread-pulse")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".web-lead")).toHaveText(
    "I took a fleet-service SaaS from 0 to 40+ clients and ₹30L+ revenue in five months.",
  );
  await expect(page.locator(".web-lead strong")).toHaveText(["40+ clients", "₹30L+ revenue"]);
  await expect(page.locator(".web-scope")).toHaveText("AI × Product × Entrepreneurship");
  await expect(page.locator('[data-tour="accordion"]')).toContainText("Hyderabad");
  await expect(page.locator('[data-tour="education"]')).not.toContainText("Goa");
  await expect(page.locator('main a[href="/lab"], footer a[href="/lab"]')).toHaveCount(0);
  for (const [i, route] of ["/work", "/projects", "/lab", "/about"].entries()) {
    await links.nth(i + 1).click();
    await expect(page).toHaveURL(route);
    await expect(links.nth(i + 1)).toHaveAttribute("aria-current", "location");
    await expect(page.locator(".chapter-caption")).toContainText(`0${i + 1} / 04`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(links.nth(i + 1).locator(".chapter-node svg")).toHaveCSS(
      "color",
      "rgb(182, 255, 74)",
    );
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('footer a[href="/lab"]')).toHaveCount(0);
  }
  await expect(page.locator("main")).toContainText("Hyderabad");
  await expect(page.locator("main")).not.toContainText("Goa");
  await links.first().click();
  await expect(page).toHaveURL("/");
  await expect(links.first()).toHaveAttribute("aria-current", "location");
});

test("direct entries retain the parent chapter with scripts disabled", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  for (const [route, chapter] of [
    ["/work/turbotork", "/work"],
    ["/systems/orbit", "/projects"],
    ["/systems#automation-heading", "/lab"],
    ["/experiments", "/lab"],
    ["/about#education", "/about"],
  ]) {
    await page.goto(route);
    await expect(page.locator(".chapter-track a[aria-current]")).toHaveAttribute("href", chapter);
    if (route.includes("#")) {
      const top = await page.locator(":target").evaluate((el) => el.getBoundingClientRect().top);
      const bottom = await page
        .locator("header")
        .evaluate((el) => el.getBoundingClientRect().bottom);
      expect(top).toBeGreaterThanOrEqual(bottom - 1);
    }
  }
  await page.close();
});

test("the thread pulse travels, pauses and resumes without moving the active link", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pulse = page.locator(".thread-pulse");
  const offset = () => pulse.evaluate((el) => getComputedStyle(el).strokeDashoffset);
  await expect(pulse).toHaveCSS("animation-iteration-count", "infinite");
  const initial = await offset();
  await expect.poll(offset).not.toEqual(initial);
  await page.locator(".web-pause").click();
  await expect(pulse).toHaveCSS("animation-play-state", "paused");
  await page.locator(".chapter-track a[href='/work']").click();
  await expect(page).toHaveURL("/work");
  await expect(pulse).toHaveCSS("animation-play-state", "paused");
  await page.locator("header summary").click();
  await page.getByRole("button", { name: "Resume motion" }).click();
  await page.keyboard.press("Escape");
  await expect(pulse).toHaveCSS("animation-play-state", "running");
});

test("all six stations fit the viewport without clipping their previews", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab");
  const next = page.getByRole("button", { name: "Next station" });
  await expect(next).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const sizes = isMobile
    ? [
        [375, 812],
        [390, 844],
        [768, 1024],
      ]
    : [
        [1024, 768],
        [1280, 720],
        [1280, 800],
        [1920, 1080],
      ];
  for (let i = 0; i < 6; i++) {
    if (i) await next.click();
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width: width!, height: height! });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollHeight - innerHeight,
      );
      expect(overflow, `station ${i + 1} at ${width}x${height}`).toBeLessThanOrEqual(1);
      await expect(page.locator(".station-link").last()).toBeInViewport({ ratio: 0.99 });
    }
  }
});

test("the branded home link and installed icons work without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto("/about");
    const brand = page.getByRole("link", { name: "ADITYA LAB", exact: true });
    await expect(brand).toHaveAttribute("href", "/");
    await expect(brand.locator('svg[aria-hidden="true"]')).toBeVisible();
    await brand.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/");

    const manifest = await page.request.get("/manifest.webmanifest");
    const { icons } = await manifest.json();
    for (const { src, type } of icons) {
      const response = await page.request.get(src);
      expect(response.ok(), src).toBe(true);
      expect(response.headers()["content-type"]).toContain(type);
    }
  } finally {
    await page.close();
  }
});
