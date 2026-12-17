/**
 * Browser check of the card gallery against a served build.
 *
 * Every custom element in the pinned manifest has a card, and every card mounts
 * (scrolled to, one by one) without a page error; a mounted element card holds
 * its upgraded element. A category tab shows exactly its count, search narrows
 * the cards, an in-card control writes its attribute on the live element, Reset
 * puts it back, and Pause sets the package's motion switch. Screenshots at
 * desktop and phone width go to SHOTS when set.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4882 bun test/gallery.ts
 * (PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium; SHOTS=/tmp/dir for screenshots)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4882";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const errors: string[] = [];
const tags = (manifest as { modules: { declarations?: { tagName?: string }[] }[] }).modules
  .flatMap((m) => m.declarations ?? [])
  .flatMap((d) => (d.tagName ? [d.tagName] : []));

async function open(width = 1280): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on("pageerror", (e) => errors.push(`${width}px: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${width}px console: ${m.text()}`));
  await page.goto(`${BASE}/gallery/`);
  await page.waitForSelector("[data-gcard][data-mounted]");
  return page;
}

const visible = (page: Page) => page.locator("[data-gcard]:not([hidden])").count();

// --- every manifest element has a card, and every card mounts cleanly --------
const page = await open();
const labels = await page.locator("[data-gcard]").evaluateAll((cs) => cs.map((c) => c.getAttribute("aria-label")));
for (const t of tags) assert.ok(labels.includes(`<${t}>`), `a card for <${t}>`);
assert.equal(tags.length, 99, "the pinned manifest has 99 elements");

const total = labels.length;
for (let i = 0; i < total; i++) {
  const card = page.locator("[data-gcard]").nth(i);
  const before = errors.length;
  await card.scrollIntoViewIfNeeded();
  await page.waitForFunction((n) => document.querySelectorAll("[data-gcard]")[n].hasAttribute("data-mounted"), i);
  await page.waitForTimeout(30);
  if (errors.length > before) errors.splice(before, 0, `while mounting ${labels[i]}:`);
}
const unupgraded = await page.locator("[data-gcard]").evaluateAll((cs) =>
  cs.flatMap((c) => {
    const label = c.getAttribute("aria-label")!;
    if (!label.startsWith("<")) return [];
    const tag = label.slice(1, -1);
    const el = c.querySelector(tag);
    return el && customElements.get(tag) && el instanceof customElements.get(tag)! ? [] : [label];
  }),
);
assert.deepEqual(unupgraded, [], "every element card holds its upgraded element");

// --- a tab filters to its count; search narrows --------------------------------
const tab = page.locator('[data-gallery-tab="charts"]');
const count = Number(await tab.locator(".talos-tab__count").textContent());
await page.evaluate(() => window.scrollTo(0, 0));
await tab.click();
assert.equal(await visible(page), count, "the Charts tab shows its count");
assert.equal(await page.locator("[data-gallery-shown]").textContent(), String(count));
await page.locator('[data-gallery-tab="all"]').click();
assert.equal(await visible(page), total, "All shows every card");
await page.locator("[data-gallery-search]").fill("gauge");
const found = await page.locator("[data-gcard]:not([hidden])").evaluateAll((cs) => cs.map((c) => c.getAttribute("aria-label")));
assert.ok(found.length >= 1 && found.length < 10, `search narrows (${found.length})`);
assert.ok(found.includes("<talos-gauge>"), "search finds the gauge");
await page.locator("[data-gallery-search]").fill("zzzz-nothing");
assert.equal(await visible(page), 0);
assert.equal(await page.locator("[data-gallery-empty]").isVisible(), true, "the empty state shows");
await page.locator("[data-gallery-clear]").click();
assert.equal(await visible(page), total, "clear brings every card back");

// --- an in-card control writes its attribute; Reset puts it back ---------------
const share = page.locator('[data-gcard][aria-label="<talos-share>"]');
await share.scrollIntoViewIfNeeded();
const shape = share.locator('talos-toggle[data-setting="shape"]');
assert.equal(await shape.count(), 1, "the share card offers its shape");
await shape.evaluate((t: any) => {
  t.value = "waffle";
  t.dispatchEvent(new Event("change", { bubbles: true }));
});
assert.equal(await share.locator("talos-share").getAttribute("shape"), "waffle", "the control writes shape");
await page.locator("[data-gallery-reset]").click();
assert.equal(await share.locator("talos-share").getAttribute("shape"), "donut", "Reset restores the scene's shape");

const badge = page.locator('[data-gcard][aria-label=".talos-badge"]');
await badge.scrollIntoViewIfNeeded();
const tone = badge.locator('[data-setting="tone"]');
await tone.evaluate((t: any) => {
  t.value = "critical";
  t.dispatchEvent(new Event("change", { bubbles: true }));
});
assert.ok(await badge.locator("[data-sandbox-target]").evaluate((b) => b.classList.contains("talos-badge--critical")), "a block control writes its modifier");

// --- block settings: element modifiers are settings only where hints.parts names them; md is one size --
const windowDot = page.locator('[data-gcard][aria-label=".talos-window"] [data-setting="dot"]');
assert.equal(await windowDot.count(), 0, ".talos-window offers no __dot--* modifier: its scenario names no part");
const statusItem = page.locator('[data-gcard][aria-label=".talos-status"] [data-setting="item"]');
assert.equal(await statusItem.count(), 1, ".talos-status offers its __item state: its scenario names the part");
const sizes = await page.locator('[data-gcard][aria-label=".talos-input"] talos-toggle[data-setting="size"]').getAttribute("options");
// The input's scenario names its sizes: no class is the padding-driven height, --md is 40px.
assert.deepEqual(sizes!.split(",").map((o) => o.split(":")[1]), ["Auto", "SM", "MD", "LG"], "input sizes list md once, apart from the classless auto");

// --- Pause is the motion switch --------------------------------------------------
await page.evaluate(() => window.scrollTo(0, 0));
const motion = () => page.evaluate(() => document.documentElement.getAttribute("data-talos-motion"));
const before = await motion();
await page.locator("[data-gallery-pause]").click();
assert.equal(await motion(), "off", `Pause turns motion off (was ${before})`);
assert.equal(await page.locator("[data-gallery-pause]").getAttribute("aria-pressed"), "true");
await page.locator("[data-gallery-pause]").click();
assert.notEqual(await motion(), "off", "Play turns it back on");

// --- screenshots ----------------------------------------------------------------
if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/gallery-1280.png` });
  for (const key of ["instruments", "charts", "forms", "overlays", "marketing", "layout"]) {
    await page.locator(`[data-gallery-tab="${key}"]`).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/gallery-1280-${key}.png`, fullPage: true });
  }
  const phone = await open(430);
  await phone.waitForTimeout(500);
  await phone.screenshot({ path: `${SHOTS}/gallery-430.png` });
  await phone.evaluate(() => window.scrollTo(0, 1400));
  await phone.waitForTimeout(800);
  await phone.screenshot({ path: `${SHOTS}/gallery-430-scrolled.png` });
}

await browser.close();
assert.deepEqual(errors, [], "no page errors");
console.log(`gallery: ${total} cards (${tags.length} elements) mounted, tabs, search, controls, Reset and Pause checked`);
