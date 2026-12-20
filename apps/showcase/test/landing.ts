import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4931";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});
const errors: string[] = [];
try {
  for (const width of [320, 390, 430, 768, 821, 1024, 1280, 1440, 1920, 2560]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width % 2 ? "reduce" : "no-preference",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base);
    const nav = page.locator("[data-site-nav]");
    const bounds = await nav.boundingBox();
    assert(bounds && Math.abs(bounds.x + bounds.width/2 - width/2) < 2);
    const heading = await page.locator(".identity").boundingBox();
    assert(heading && Math.abs(heading.x + heading.width/2 - width/2) < 2);
    assert(heading.y > bounds.y + bounds.height);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (width <= 820) {
      await nav.locator("summary").click();
      assert(await nav.locator("nav").isVisible());
      await page.keyboard.press("Escape");
      assert(!(await nav.locator("nav").isVisible()));
    } else {
      assert(bounds.width > bounds.height && bounds.height <= 80);
      assert(await nav.locator("nav").isVisible());
    }
    const scheme = () => page.locator("html").getAttribute("data-talos-scheme");
    const initial = await scheme();
    await page.locator("#sun").click();
    assert.notEqual(await scheme(), initial);
    await page.locator("#sun").click();
    assert.equal(await scheme(), initial);
    const title = page.locator("#caption");
    await title.fill("a".repeat(32) + "🎨");
    assert.equal(await page.locator("#remaining").textContent(), "1 character over limit");
    await title.fill("a".repeat(31));
    assert.equal(await page.locator("#remaining").textContent(), "1 character left");
    if (width === 1440) {
      const instruments = page.locator(".collection details");
      assert(!(await instruments.locator("talos-gauge").isVisible()));
      await instruments.locator("summary").click();
      assert(await instruments.locator("talos-gauge").isVisible());
      const links = await page
        .locator("main a")
        .evaluateAll((anchors) =>
          anchors.map((a) => (a as HTMLAnchorElement).href),
        );
      assert.equal(
        links.filter((href) => href.includes("/sandbox/")).length,
        12,
      );
      for (const url of new Set(links))
        assert.equal((await page.request.get(url)).status(), 200, url);
      await nav.getByText("Appearance").click();
      await page.waitForURL("**/#appearance");
      await page.evaluate(() => {
        let swaps = 0;
        document.addEventListener("astro:after-swap", () => {
          document.body.dataset.swaps = String(++swaps);
        });
      });
      await page.locator("#sun").click();
      await page.locator('a[href="/showcase/#mixer"]').click();
      await page.waitForSelector('body[data-swaps="1"] #wave[data]');
      assert.equal(await scheme(), "light");
      await nav.getByText("Overview").click();
      await page.waitForSelector('body[data-swaps="2"] #sun');
      await page.locator("#sun").click();
      assert.equal(await scheme(), initial);
      await page.locator("[data-tune-motion]").uncheck();
      assert.equal(await page.locator("html").getAttribute("data-talos-motion"), "off");
      await page.locator("[data-tune-motion]").check();
      await title.fill("Hi");
      assert.equal(await page.locator("#remaining").textContent(), "30 characters left");
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Landing page layout, floating navigation, mobile menu, theme and character counter and destinations passed",
  );
} finally {
  await browser.close();
}
