import { expect, test } from "@playwright/test";

test("one sticky journey keeps the chapter order and location on every page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const track = page.locator(".chapter-track");
  const links = track.getByRole("link");
  await expect(links).toHaveText(["WORK", "PROJECTS", "LAB STATIONS", "ABOUT"]);
  await expect(track.locator(".chapter-line i").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".web-scope")).toHaveText("AI × Product × Entrepreneurship");
  await expect(page.locator('[data-tour="accordion"]')).toContainText("Hyderabad");
  await expect(page.locator('[data-tour="education"]')).not.toContainText("Goa");
  await expect(page.locator('main a[href="/lab"], footer a[href="/lab"]')).toHaveCount(0);
  for (const [i, route] of ["/work", "/projects", "/lab", "/about"].entries()) {
    await links.nth(i).click();
    await expect(page).toHaveURL(route);
    await expect(links.nth(i)).toHaveAttribute("aria-current", "location");
    await expect(page.locator(".chapter-caption")).toContainText(`0${i + 1} / 04`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(track).toHaveAttribute("data-end", "true");
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('footer a[href="/lab"]')).toHaveCount(0);
  }
  await expect(page.locator("#education")).toContainText("Hyderabad");
  await expect(page.locator("#education")).not.toContainText("Goa");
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
