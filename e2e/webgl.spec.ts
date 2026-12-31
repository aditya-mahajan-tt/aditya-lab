import { test, expect, type Page } from "@playwright/test";

// The hero uses perspective projection on Canvas 2D. The lab further down
// still needs WebGL. A failed renderer must leave the same real links.
const CORE = ".core-dom";
function heroCanvas(page: Page) {
  return page.locator(".web-field canvas");
}
function captureProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console.error: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  return problems;
}

/** Seeds the persisted zustand store before any app code runs. */
async function forceQuality(page: Page, quality: string) {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "aditya-lab",
      JSON.stringify({ state: { soundEnabled: false, quality: value }, version: 0 }),
    );
  }, quality);
}

/** Makes the page look like a device with no WebGL at all. */
async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      ...rest: unknown[]
    ) {
      if (id === "webgl" || id === "webgl2" || id === "experimental-webgl") return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (original as any).call(this, id, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
}

test("the web is navigable without WebGL", async ({ page }) => {
  const problems = captureProblems(page);
  await disableWebGL(page);
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Explore Projects" })).toBeVisible();
  await expect(heroCanvas(page)).toBeVisible();
  await expect(page.locator(".web-node")).toHaveCount(16);
  expect(problems).toEqual([]);
});

test("reduced motion draws a still map with no transit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await forceQuality(page, "high");
  await page.goto("/");
  const canvas = heroCanvas(page);
  await expect(canvas).toBeVisible();
  const frame = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await frame();
  await page.waitForTimeout(400);
  expect((await frame()) === before).toBe(true);
  await page.locator(".web-feature").click();
  await expect(page).toHaveURL(/turbotork/);
  await expect(page.locator(".web-transit")).toHaveCount(0);
});

test("LOW is a real user choice: no canvas, no 3D chunk", async ({ page }) => {
  const threeRequests: string[] = [];
  page.on("request", (req) => {
    if (/three|react-three/i.test(req.url())) threeRequests.push(req.url());
  });

  await forceQuality(page, "low");
  await page.goto("/");
  await expect(page.locator(CORE)).toBeVisible();
  await page.locator(CORE).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  await expect(page.locator("canvas")).toHaveCount(0);
  expect(threeRequests, "LOW quality should not fetch the 3D chunk").toEqual([]);
});

test("a lost rendering context restores the static diagram and links", async ({ page }) => {
  const problems = captureProblems(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Expand map" }).click();
  await heroCanvas(page).evaluate((canvas) => canvas.dispatchEvent(new Event("contextlost")));
  await expect(heroCanvas(page)).toHaveCount(0);
  await expect(page.locator(".web-fallback")).toBeVisible();
  await expect(page.locator(".web-hint")).toContainText("unavailable");
  await expect(page.locator(".web-node:visible")).toHaveCount(16);
  expect(problems).toEqual([]);
});

test("HIGH renders a live map and allows expansion, pausing and native scrolling", async ({
  page,
}) => {
  const problems = captureProblems(page);
  await forceQuality(page, "high");
  await page.goto("/");
  await expect(heroCanvas(page)).toHaveAttribute("aria-hidden", "true");
  await page.getByRole("button", { name: "Expand map" }).click();
  await expect(page.locator(".cosmos")).toHaveAttribute("data-expanded", "true");
  await expect(page.locator(".web-node:visible")).toHaveCount(16);
  await page.keyboard.press("Escape");
  await expect(page.locator(".cosmos")).toHaveAttribute("data-expanded", "false");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Play motion" })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 560 });
  await page.mouse.move(270, 350);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

test("the quality control is keyboard-operable and persists", async ({ page }) => {
  // Driven from /about: the control is global chrome, and this keeps the
  // test off the one route where changing it would mount a renderer.
  await page.goto("/about");

  const auto = page.getByRole("radio", { name: "AUTO" });
  await expect(auto).toBeChecked();

  // Native radio-group behaviour: arrow keys move the selection.
  await auto.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "HIGH" })).toBeChecked();

  await page.keyboard.press("ArrowRight");
  const medium = page.getByRole("radio", { name: "MED" });
  await expect(medium).toBeChecked();

  await page.reload();
  await expect(page.getByRole("radio", { name: "MED" })).toBeChecked();
});

test("Big Crunch reveals the next route and leaves no overlay", async ({ page }) => {
  const problems = captureProblems(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".web-field canvas")).toBeVisible();
  await page.locator(".web-feature").click();
  await expect(page.locator(".web-transit")).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole("heading", { name: "Turbotork", level: 1 })).toBeVisible();
  await page.getByText("Explore related work on the map").click();
  await expect(page.getByRole("group", { name: "Travel effect" })).toHaveCount(0);
  await page.locator(".web-intro > a").first().click();
  await expect(page).toHaveURL(/\/#map$/);
  await expect(page.locator(".web-transit")).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole("group", { name: "Filter destinations" })).toBeVisible();
  expect(problems).toEqual([]);
});

test("the hero map still draws when workers are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class {
      constructor() {
        throw new Error("blocked");
      }
    } as unknown as typeof Worker;
  });
  await page.goto("/");
  await expect(heroCanvas(page)).toBeVisible({ timeout: 20_000 });
});

test("opening chat suspends the hero and closing it resumes rendering", async ({ page }) => {
  await page.goto("/");
  const canvas = heroCanvas(page);
  await expect(canvas).toBeVisible();
  await page.locator(".chat-launcher").click();
  const sample = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await expect(page.getByRole("dialog", { name: "Ask the Lab" })).toBeVisible();
  await page.waitForTimeout(500);
  const still = await sample();
  await page.waitForTimeout(250);
  expect((await sample()) === still).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await sample()) !== still).toBe(true);
});

test("navigation effects use the motion budget and yield immediately to scrolling", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const result = await page.evaluate(() => {
    document.querySelector<HTMLAnchorElement>(".web-feature")!.click();
    const layer = document.querySelector(".web-transit");
    const veil = layer?.querySelector("div");
    const duration = veil?.getAnimations()[0]?.effect?.getTiming().duration;
    const dust = layer?.querySelectorAll(".web-dust").length;
    const wave = layer?.lastElementChild?.getAnimations()[0]?.effect?.getTiming();
    const burstAfterCollapse = !!wave?.delay && wave.delay < Number(duration);
    window.dispatchEvent(new WheelEvent("wheel"));
    return { duration, dust, burstAfterCollapse, active: !!document.querySelector(".web-transit") };
  });
  expect(result).toEqual({ duration: 400, dust: 4, burstAfterCollapse: true, active: false });
  await expect(page).toHaveURL(/turbotork/);
});

test("the black hole and the flying ship share pause and Big Crunch yields to touch", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const map = heroCanvas(page);
  const dust = page.locator(".ask-gravity canvas");
  await expect(map).toBeVisible();
  await expect(dust).toBeVisible();
  await expect(page.locator(".web-tools")).toHaveCount(0);
  const frame = () => dust.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const first = await frame();
  await expect.poll(frame).not.toBe(first);
  await page.locator(".web-pause").click();
  const frozen = await frame();
  await page.waitForTimeout(180);
  expect(await frame()).toBe(frozen);
  await page.locator(".web-pause").click();
  await expect.poll(frame).not.toBe(frozen);

  const result = await page.evaluate(() => {
    document.querySelector<HTMLAnchorElement>(".web-feature")!.click();
    const mode = document.querySelector<HTMLElement>(".web-transit")?.dataset.mode;
    window.dispatchEvent(new Event("touchstart"));
    return { mode, active: !!document.querySelector(".web-transit") };
  });
  expect(result).toEqual({ mode: "bang", active: false });
  await expect(page).toHaveURL(/turbotork/);
});
