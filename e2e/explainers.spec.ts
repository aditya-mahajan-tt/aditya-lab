import { expect, test } from "@playwright/test";

const demos = [
  { route: "/projects/mezzala", title: "Mezzala", phrase: "Every football fan", seconds: 103 },
  { route: "/systems/orbit", title: "ORBIT", phrase: "Classes, deadlines", seconds: 109 },
];

for (const { route, title, phrase, seconds } of demos) {
  test(`${title} explainer loads on demand with controls, captions and a transcript`, async ({
    page,
    request,
  }) => {
    const transfers: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith(".mp4")) transfers.push(r.url());
    });
    await page.goto(route);
    const video = page.locator("video");
    const src = `/projects/${title.toLowerCase()}-explainer.mp4`;
    await expect(video).toHaveAccessibleName(`${title} explainer`);
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toHaveAttribute("src", src);
    const play = page.getByRole("link", { name: `Watch ${title} explainer` });
    await expect(play).toHaveAttribute("href", src);
    await expect(video).toHaveJSProperty("playsInline", true);
    await expect(page.getByRole("link", { name: /Open video/ })).toHaveAttribute("href", src);
    const summary = page.getByText("Read transcript");
    await summary.click();
    await expect(page.getByText(phrase, { exact: false })).toBeVisible();
    await summary.click();
    expect(transfers).toEqual([]);

    const range = await request.get(src, { headers: { Range: "bytes=0-99" } });
    expect(range.status()).toBe(206);
    expect(range.headers()["content-type"]).toContain("video/mp4");
    expect((await range.body()).length).toBe(100);
    // Some open-source Chromium builds omit proprietary codecs.
    if (
      await video.evaluate((v: HTMLVideoElement) =>
        v.canPlayType('video/mp4; codecs="avc1.640028"'),
      )
    ) {
      await video.evaluate((v: HTMLVideoElement) => {
        v.muted = true;
      });
      await play.click();
      await expect(video).toHaveJSProperty("controls", true);
      await expect(play).toHaveCount(0);
      await video.evaluate((v: HTMLVideoElement) => {
        v.textTracks[0].mode = "showing";
      });
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(0);
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length))
        .toBeGreaterThan(20);
      const duration = await video.evaluate((v: HTMLVideoElement) => {
        v.pause();
        return v.duration;
      });
      expect(Math.abs(duration - seconds)).toBeLessThan(1);
    }
  });
}

test("explainer and header actions remain accessible without scripts", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  for (const { route, phrase, title } of demos) {
    await page.goto(route);
    await expect(page.getByRole("link", { name: `Watch ${title} explainer` })).toHaveAttribute(
      "href",
      `/projects/${title.toLowerCase()}-explainer.mp4`,
    );
    await expect(page.locator("video")).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator(".header-action:visible .chapter-node svg")).toHaveCount(2);
    await page.getByText("Read transcript").click();
    await expect(page.getByText(phrase, { exact: false })).toBeVisible();
  }
  await page.close();
});
