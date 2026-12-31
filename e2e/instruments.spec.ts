import { test, expect } from "@playwright/test";
import { stations } from "../data/stations";

test("the workstation can visit every instrument and survive a context loss", async ({
  page,
}, info) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "aditya-lab",
      JSON.stringify({ state: { quality: "high", soundEnabled: false }, version: 0 }),
    ),
  );
  await page.goto("/lab");
  const lab = page.locator('section[aria-labelledby="lab-env-heading"]');
  const stage = lab.locator(".instrument");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator("canvas")).toBeVisible({ timeout: 15000 });
  await expect(stage.locator("img")).toHaveCount(0);
  const advance = lab.getByRole("button", { name: "Next station" });
  for (const station of stations) {
    if (station.order) await advance.click();
    await expect(lab.locator("li[data-active=true] a")).toHaveAttribute("href", station.route);
    await expect(lab.locator("[aria-live]")).toContainText(station.label);
    if (process.env.CAPTURE_INSTRUMENTS) {
      await page.waitForTimeout(780);
      await stage.screenshot({ path: info.outputPath(station.id + ".png") });
    }
  }
  await expect(advance).toBeDisabled();
  const canvas = stage.locator("canvas");
  if (await canvas.count()) await canvas.dispatchEvent("webglcontextlost");
  await expect(stage.locator("img")).toHaveAttribute("src", "/atlas/communication-terminal.webp");
  await expect(lab.locator("ol").getByRole("link")).toHaveCount(stations.length);
});

test("reduced motion keeps station previews usable without a 3D context", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab");
  const lab = page.locator('section[aria-labelledby="lab-env-heading"]');
  await lab.getByRole("button", { name: "Next station" }).click();
  await expect(lab.locator("canvas")).toHaveCount(0);
  await expect(lab.locator("img")).toHaveAttribute("src", "/atlas/neural-core.webp");
});

test("selecting a pipeline step retains detail after previewing another", async ({ page }) => {
  await page.goto("/systems#automation-heading");
  await page.getByText(/Automation Engine · explore/).click();
  const figure = page
    .locator('section[aria-labelledby="automation-heading"] figure:visible')
    .first();
  const steps = figure.getByRole("button");
  await steps.first().click();
  await steps.nth(1).focus();
  await expect(figure.locator("figcaption")).toContainText("DATA");
  await steps.nth(1).blur();
  await page.mouse.move(0, 0);
  await expect(figure.locator("figcaption")).toContainText("INPUT");
});

test("a numbered moon reaches its story with scripts disabled", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto("/about");
  await page.getByRole("link", { name: /Read stage 5,/ }).click();
  await expect(page).toHaveURL(/#identity-5$/);
  await expect(page.getByTestId("identity-stage-4")).toBeInViewport();
  await context.close();
});
