import assert from "node:assert/strict";
import { base, launchBrowser } from "../support/browser";

const browser = await launchBrowser();
const errors: string[] = [];
try {
  for (const width of [320, 390, 430, 768, 821, 1024, 1280, 1440, 1920, 2560]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width % 2 ? "reduce" : "no-preference",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    // Read the canvas itself so CSS entrance effects and parallax cannot pass this check.
    const particles = page.locator(".field canvas");
    const sample = () => particles.evaluate(canvas => {
      const ctx = (canvas as HTMLCanvasElement).getContext("2d")!;
      const pixels = ctx.getImageData(950, 330, 160, 160).data;
      let hash = 0;
      for (let i = 3; i < pixels.length; i += 4) hash = Math.imul(hash, 31) + pixels[i] | 0;
      return hash;
    });
    const checkMotion = async (moving: boolean) => {
      const before = await sample();
      await page.waitForTimeout(250);
      assert.equal((await sample()) !== before, moving, `Particle motion at ${width}px`);
    };
    if (width === 390) {
      // A slow image below the fold must not hold up the hero on entry.
      await page.goto(base + "/gallery/");
      let release!: () => void;
      const pending = new Promise<void>(resolve => { release = resolve; });
      await page.route("**/demos/gallery/a.svg", async route => {
        await pending;
        await route.continue();
      }, { times: 1 });
      await page.locator("[data-site-nav] .brand").click({ noWaitAfter: true });
      await page.waitForURL(base + "/", { waitUntil: "domcontentloaded" });
      await checkMotion(true);
      assert.equal(await page.evaluate(() => document.readyState), "interactive");
      release();
      await page.waitForLoadState();
    } else {
      await page.goto(base);
    }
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
      await nav.locator("summary").click();
      await nav.locator('[data-item="theme"]').focus();
      await page.keyboard.press("Tab");
      assert(!(await nav.locator("nav").isVisible()));
      assert(await page.locator('a[href="#components"]').evaluate(el => el === document.activeElement));
    } else {
      assert(bounds.width > bounds.height && bounds.height <= 80);
      assert(await nav.locator("nav").isVisible());
    }
    if (width === 390 || width === 1440) {
      await checkMotion(true);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForTimeout(100);
      await checkMotion(false);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await checkMotion(true);
    }
    const scheme = () => page.locator("html").getAttribute("data-talos-scheme");
    const initial = await scheme();
    await page.locator(".site-footer talos-theme-toggle").click();
    assert.notEqual(await scheme(), initial);
    await page.locator(".site-footer talos-theme-toggle").click();
    assert.equal(await scheme(), initial);
    const title = page.locator("#caption");
    await title.fill("a".repeat(32) + "🎨");
    assert.equal(await page.locator("#remaining").textContent(), "1 character over limit");
    await title.fill("a".repeat(31));
    assert.equal(await page.locator("#remaining").textContent(), "1 character left");
    if (width === 320 || width === 1440) {
      const meters = page.locator(".preview talos-gauge, .preview talos-meter");
      for (const [band, values] of [
        ["warning", ["82.5", "82.5"]],
        ["critical", ["95", "95"]],
        ["nominal", ["64", "45"]],
      ] as const) {
        await page.locator(`[data-tune-set="band"][data-tune-value="${band}"]`).click();
        assert.deepEqual(await meters.evaluateAll(els => els.map(el => el.getAttribute("value"))), values);
      }
    }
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
      await page.locator(".site-footer talos-theme-toggle").click();
      await page.locator('a[href="/showcase/#mixer"]').click();
      await page.waitForSelector('body[data-swaps="1"] #wave[data]');
      assert.equal(await scheme(), "light");
      await nav.getByText("Overview").click();
      await page.waitForSelector('body[data-swaps="2"] #caption');
      await checkMotion(true);
      await page.locator(".site-footer talos-theme-toggle").click();
      assert.equal(await scheme(), initial);
      await page.locator(".site-footer talos-motion-switch").click();
      assert.equal(await page.locator("html").getAttribute("data-talos-motion"), "off");
      assert(!(await page.locator("[data-tune-motion]").isChecked()));
      for (const path of ["/showcase/", "/gallery/", "/docs/tokens/", "/404.html"]) {
        const html = await (await page.request.get(base + path)).text();
        assert.match(html, /<talos-theme-toggle[^]*<talos-motion-switch/, `${path} ends in the site footer`);
      }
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
