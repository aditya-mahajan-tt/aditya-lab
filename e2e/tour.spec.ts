import { test, expect } from "@playwright/test";

test.describe("homepage tour", () => {
  test("the tour is opt-in and the hero button runs the whole story", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    const prompt = page.getByRole("region", { name: "Site tour" });
    await expect(page.getByRole("button", { name: /take a short tour/i })).toBeVisible();
    await expect(prompt).toBeHidden();

    await page.getByRole("button", { name: /take a short tour/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("STEP 1 /");

    const done = dialog.getByRole("button", { name: "Done" });
    while (!(await done.isVisible())) {
      await dialog.getByRole("button", { name: "Next" }).click();
    }
    await done.click();
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test("the education stop opens both schools directly from the tour", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /take a short tour/i }).click();
    const dialog = page.getByRole("dialog");
    for (const target of ["Accordion", "Turbotork", "formations", "Lab Stations"]) {
      await expect(dialog.getByRole("button", { name: new RegExp(target) })).toBeVisible();
      await dialog.getByRole("button", { name: "Next" }).click();
    }
    await dialog.getByRole("button", { name: /Explore my education/ }).click();
    await expect(page.locator("#education")).toBeInViewport();
    await expect(page.locator("#education")).toContainText("BITS Pilani");
    await expect(page.locator("#education")).toContainText("Masters’ Union");
    await expect(dialog).toBeHidden();
  });

  test("Escape skips the tour", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /take a short tour/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("the native pointer stays visible over the tour panel", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(300, 300);
    await page.getByRole("button", { name: /take a short tour/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.mouse.move(400, 400);
    await expect(page.locator("html")).not.toHaveClass(/custom-cursor-active/);
    await dialog.getByRole("button", { name: "Next" }).click();
    await expect(dialog).toContainText("STEP 2 /");
  });
});
