import assert from "node:assert/strict";
import { base, launchBrowser } from "../support/browser";
import { chapters, slugToHref } from "@lib/docs/chapters";

const legacy = "?tune-density=0.8&tune-type=1&tune-chamfer=8&tune-accent=f59e0b";
const start = base + "/docs/getting-started/";
const browser = await launchBrowser();
const errors: string[] = [];
try {
  for (const width of [320, 820, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 760 } });
    page.setDefaultTimeout(6000);
    page.setDefaultNavigationTimeout(30000);
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(start + legacy + "&source=bookmark#install");
    assert.equal(page.url(), start + "?source=bookmark#install");
    assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue("--talos-chamfer")), "");
    await page.goto(base + "/#appearance");
    await page.locator('[data-tune-preset="dense-ops"]').click();
    assert.equal(page.url(), base + "/#appearance");
    await page.goto(start + "?tune-chamfer=20");
    const menu = page.locator(".docs-nav");
    const toggle = page.locator(".site-menu > summary");
    const open = async () => {
      if (width <= 820 && !await menu.isVisible()) await toggle.click();
    };
    const search = menu.getByRole("searchbox");
    const check = async (path: string) => {
      await page.waitForURL(base + path);
      assert.equal(await menu.locator('[aria-current="page"]').getAttribute("href"), path);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue("--talos-chamfer")), "8px");
    };
    await check("/docs/getting-started/");
    await open();
    await menu.getByText("On this page").click();
    await menu.locator('a[href="#install"]').click();
    await page.waitForURL(start + "#install");
    assert((await page.locator("#install").boundingBox())!.y >= (width <= 820 ? 64 : 0));
    if (width <= 820) assert(!await menu.isVisible());
    await open();
    await menu.locator('#outline a[href="#install"][aria-current="location"]').waitFor();
    await menu.getByText("Chapters").click();
    await search.waitFor();
    assert.deepEqual(await menu.locator(".groups a").evaluateAll(links => links.map(a => a.getAttribute("href"))),
      chapters.flatMap(g => g.slugs.map(slugToHref)));
    assert(await menu.locator(".groups").evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight > el.clientHeight));
    await menu.locator(".groups summary").last().click();
    await menu.locator(".groups a").last().scrollIntoViewIfNeeded();
    assert(await menu.locator(".groups").evaluate(el => el.scrollTop > 0));
    await search.fill("nonesuch");
    assert(await menu.getByRole("status").isVisible());
    await search.press("Escape");
    assert.equal(await search.inputValue(), "");
    await search.fill("tokens");
    await search.press("Enter");
    await check("/docs/tokens/");
    assert.equal(await page.locator(".page-head__title").innerText().then(s => s.toLowerCase()), "tokens");
    await page.locator('.docs-steps [rel="prev"]').click();
    await check("/docs/getting-started/");
    await page.goBack();
    await check("/docs/tokens/");
    assert.equal(await search.isVisible(), width > 820);
    await page.goForward();
    await check("/docs/getting-started/");
    if (width === 1440) {
      await search.fill("gauge");
      await search.press("Enter");
      await check("/docs/instruments/gauge/");
      await page.locator(".docs-sandbox").click();
      await page.waitForURL(base + "/sandbox/instruments/gauge/");
      await page.locator('[data-setting="warn"]').fill("55");
      assert.equal(new URL(page.url()).searchParams.get("warn"), "55");
      assert.equal(new URL(page.url()).search, "?warn=55");
      assert.equal(await page.locator("[data-sandbox-link]").getAttribute("value"), page.url());
      await page.locator("[data-sandbox-reset]").click();
      assert.equal(page.url(), base + "/sandbox/instruments/gauge/");
      await page.locator('.sandbox-page__links a[href^="/docs/"]').click();
      await check("/docs/instruments/gauge/");
    }
    await open();
    await page.locator('[data-item="theme"]').click();
    await page.waitForURL(base + "/#appearance");
    assert.equal(await page.locator("[data-site-nav] [aria-current]").getAttribute("data-item"), "theme");
    assert.equal(await page.locator("main header talos-motion-switch").count(), 0);
    await page.close();
  }
  const reference = await browser.newPage();
  await reference.goto(base + "/docs/instruments/gauge/");
  const settings = reference.locator(".sandbox-settings");
  assert(await settings.locator("td:nth-child(2) code", { hasText: "updated-at" }).count() > 0, "descriptions set code as code");
  assert(!(await settings.innerText()).includes("`"));
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(start);
  await plain.locator(".docs-nav summary").filter({hasText: "Instruments"}).click();
  await plain.locator('.groups a[href="/docs/instruments/gauge/"]').click();
  await plain.waitForURL(base + "/docs/instruments/gauge/");
  assert.deepEqual(errors, []);
  console.log("Docs index, search, links, history, appearance and no-script navigation passed");
} finally {
  await browser.close();
}
