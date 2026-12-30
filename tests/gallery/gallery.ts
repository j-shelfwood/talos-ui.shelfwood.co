/**
 * Browser check of the card gallery against a served build.
 *
 * The page opens on Picks: 16 to 24 cards, no two neighbours from one
 * category. All groups every card under one heading per category, every
 * manifest element has a card, and every card mounts (scrolled to, one by
 * one) without a page error; a mounted element card holds its upgraded
 * element. No card carries settings controls or a workbench aid (event log,
 * form value readout), every card links to a docs page, each
 * card holds its component once (a radio as one group of two), and the
 * masonry keeps natural card heights. A category
 * tab shows exactly its count, search narrows the cards, Reset mounts a
 * changed scene afresh, and Pause sets the package's motion switch. Scrolled
 * on tablets and desktop, no card shows above the stuck
 * bar; the spacecraft card's readouts hold one precision and sit mid-decode
 * under a quarter of the time.
 * Screenshots at 375, 768 and 1440 px go to SHOTS when set.
 *
 * Run: bun run build && bun run test:gallery
 * (PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium; SHOTS=/tmp/dir for screenshots)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { base, launchBrowser } from "../support/browser";
import { type Page } from "playwright-core";
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";

const SHOTS = process.env.SHOTS;
const browser = await launchBrowser();
const errors: string[] = [];
const tags = (manifest as { modules: { declarations?: { tagName?: string }[] }[] }).modules
  .flatMap((m) => m.declarations ?? [])
  .flatMap((d) => (d.tagName ? [d.tagName] : []));

/** Cards whose scene once showed their component two to five times side by side. */
const SINGLE = [
  "talos-delta", "talos-dots", "talos-flow", "talos-led", "talos-meter", "talos-range", "talos-readout", "talos-spark",
  "talos-stat", "talos-stat-chart", "talos-icon", ".talos-button", ".talos-alert", ".talos-dot", ".talos-flag",
  ".talos-progress", ".talos-skeleton", ".talos-status", ".talos-breadcrumb", ".talos-step", ".talos-tab", ".talos-chip",
  ".talos-avatar", ".talos-kbd", ".talos-meter", ".talos-stat",
  "talos-pin", "talos-count", ".talos-checkbox", ".talos-switch", ".talos-badge", ".talos-has-tooltip", ".talos-task",
  ".talos-field", ".talos-feature", ".talos-plan", ".talos-article-card", ".talos-release", ".glass-panel",
];

async function open(width = 1280): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on("pageerror", (e) => errors.push(`${width}px: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${width}px console: ${m.text()}`));
  await page.goto(`${base}/gallery/`);
  await page.waitForSelector("[data-gcard][data-mounted]");
  return page;
}

const shown = "[data-gcard]:not([hidden])";
const visible = (page: Page) => page.locator(shown).count();

/** Scroll every shown card into view so each one mounts. */
async function mountShown(page: Page, label = "") {
  const n = await visible(page);
  for (let i = 0; i < n; i++) {
    const before = errors.length;
    await page.locator(shown).nth(i).scrollIntoViewIfNeeded();
    await page.waitForFunction((k) => document.querySelectorAll("[data-gcard]:not([hidden])")[k].hasAttribute("data-mounted"), i);
    await page.waitForTimeout(30);
    if (errors.length > before) errors.splice(before, 0, `while mounting ${label} card ${i}:`);
  }
  await page.waitForTimeout(400);
  return n;
}

// --- Picks is the opening tab ----------------------------------------------------
const page = await open();
const picks = await page.locator(shown).evaluateAll((cs) => cs.map((c) => [(c as HTMLElement).dataset.id!, (c as HTMLElement).dataset.category!]));
assert.equal(await page.locator('[data-gallery-tab="picks"]').getAttribute("aria-selected"), "true", "Picks is the default tab");
assert.ok(picks.length >= 16 && picks.length <= 24, `Picks shows 16 to 24 cards (${picks.length})`);
const twins = picks.flatMap((p, i) => (i && picks[i - 1][1] === p[1] ? [`${picks[i - 1][0]} + ${p[0]}`] : []));
assert.deepEqual(twins, [], "no two neighbouring picks share a category");
assert.equal(new Set(picks.map((p) => p[1])).size >= 8, true, "picks mix at least eight categories");
const strip = page.locator(".gallery__tabs");
assert.equal(await strip.getAttribute("aria-orientation"), "vertical");
await page.locator('[data-gallery-tab="picks"]').press("ArrowDown");
assert.equal(await page.locator('[data-gallery-tab="all"]').getAttribute("aria-selected"), "true");
await page.locator('[data-gallery-tab="all"]').press("Home");
await mountShown(page, "picks");

// --- All: one heading per category, every manifest element has a card ------------
await page.evaluate(() => window.scrollTo(0, 0));
await page.locator('[data-gallery-tab="all"]').click();
const categories = await page.locator("[data-gallery-tab]").count() - 2;
const headings = await page.locator("[data-gallery-heading]").evaluateAll((hs) => hs.filter((h) => (h as HTMLElement).offsetParent).length);
assert.equal(headings, categories, "All shows one heading per category");
const labels = await page.locator(shown).evaluateAll((cs) => cs.map((c) => c.getAttribute("aria-label")));
for (const t of tags) assert.ok(labels.includes(`<${t}>`), `a card for <${t}>`);
assert.equal(tags.length, 99, "the pinned manifest has 99 elements");
const total = await mountShown(page, "all");
assert.equal(total, labels.length);

const unupgraded = await page.locator(shown).evaluateAll((cs) =>
  cs.flatMap((c) => {
    const label = c.getAttribute("aria-label")!;
    if (!label.startsWith("<")) return [];
    const tag = label.slice(1, -1);
    const el = c.querySelector(tag);
    return el && customElements.get(tag) && el instanceof customElements.get(tag)! ? [] : [label];
  }),
);
assert.deepEqual(unupgraded, [], "every element card holds its upgraded element");

// --- a card is a scene, a name, a purpose and a link -----------------------------
assert.equal(await page.locator(".gcard__controls, [data-gcard] [data-setting]").count(), 0, "no card carries settings controls");
const unlinked = await page.locator("[data-gcard]").evaluateAll((cs) => cs.filter((c) => !c.querySelector("a.gcard__foot[href^='/sandbox/'], a.gcard__foot[href^='/docs/']")).map((c) => c.getAttribute("aria-label")));
assert.deepEqual(unlinked, [], "every card links to its sandbox or docs page");
const repeats = await page.locator(shown).evaluateAll((cs, single) =>
  cs.flatMap((c) => {
    const id = (c as HTMLElement).dataset.id!;
    if (!single.includes(id)) return [];
    const n = c.querySelectorAll(`[data-gcard-scene] ${id}`).length;
    return n === 1 ? [] : [`${id}: ${n}`];
  }), SINGLE);
assert.deepEqual(repeats, [], "each of these scenes holds its own component once");
const radios = await page.locator('[data-gcard][data-id=".talos-radio"]').evaluateAll((cs) =>
  cs.map((c) => [...c.querySelectorAll<HTMLInputElement>("[data-gcard-scene] .talos-radio")].map((r) => r.name)));
assert.ok(radios.length > 0 && radios.every((g) => g.length === 2 && new Set(g).size === 1), `the radio card is one group of two options (${JSON.stringify(radios)})`);
const logged = await page.locator("[data-gcard]").evaluateAll((cs) => cs.filter((c) => c.textContent!.includes("Events appear here") || c.querySelector("[data-event-log]")).map((c) => c.getAttribute("aria-label")));
assert.deepEqual(logged, [], "no card renders the workbench event log");
const readouts = await page.locator("[data-gcard]").evaluateAll((cs) => cs.filter((c) => c.querySelector("[data-form-value]") || /form value/i.test(c.textContent!)).map((c) => c.getAttribute("aria-label")));
assert.deepEqual(readouts, [], "no card renders the form value readout");
const heights = await page.locator(shown).evaluateAll((cs) => new Set(cs.map((c) => Math.round(c.getBoundingClientRect().height))).size);
assert.ok(heights > 20, `cards keep their natural heights (${heights} distinct)`);
const spans = await page.locator(shown).evaluateAll((cs) =>
  cs.filter((c) => {
    const span = Number(/^span (\d+)$/.exec((c as HTMLElement).style.gridRowEnd)?.[1]);
    const rows = Math.ceil(((c as HTMLElement).offsetHeight + 16) / 4);
    return !(span >= rows - 1 && span <= rows + 1);
  }).map((c) => c.getAttribute("aria-label")));
assert.deepEqual(spans, [], "every card spans the masonry rows its own height needs");
const ids = await page.evaluate(() => {
  const seen = new Map<string, number>();
  for (const el of document.querySelectorAll("[data-gcard] [id]")) seen.set(el.id, (seen.get(el.id) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
});
assert.deepEqual(ids, [], "no scene id repeats once Picks and their category copies are mounted");
const firstRow = await page.locator('[data-gallery-section="instruments"] .gallery__grid').evaluate((grid) => {
  const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  const tops = [...grid.querySelectorAll("[data-gcard]")].slice(0, cols).map((c) => c.getBoundingClientRect().top);
  return { cols, tops };
});
assert.ok(firstRow.cols >= 2 && firstRow.tops.every((t) => t <= firstRow.tops[0] + 1), `the first row reads left to right in DOM order (${JSON.stringify(firstRow)})`);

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
const found = await page.locator(shown).evaluateAll((cs) => cs.map((c) => c.getAttribute("aria-label")));
assert.ok(found.length >= 1 && found.length < 10, `search narrows (${found.length})`);
assert.ok(found.includes("<talos-gauge>"), "search finds the gauge");
await page.locator("[data-gallery-search]").fill("zzzz-nothing");
assert.equal(await visible(page), 0);
assert.equal(await page.locator("[data-gallery-empty]").isVisible(), true, "the empty state shows");
await page.locator("[data-gallery-clear]").click();
assert.equal(await visible(page), total, "clear brings every card back");

// --- Reset mounts a changed scene afresh ---------------------------------------
const share = page.locator('[data-gcard][aria-label="<talos-share>"]:not([hidden])');
await share.scrollIntoViewIfNeeded();
await share.locator("talos-share").evaluate((el) => el.setAttribute("shape", "waffle"));
await page.locator("[data-gallery-reset]").click();
await page.waitForTimeout(200);
assert.equal(await share.locator("talos-share").getAttribute("shape"), "donut", "Reset restores the scene's markup");

// --- Pause is the motion switch --------------------------------------------------
await page.evaluate(() => window.scrollTo(0, 0));
const motion = () => page.evaluate(() => document.documentElement.getAttribute("data-talos-motion"));
const before = await motion();
await page.locator("[data-gallery-pause]").click();
assert.equal(await motion(), "off", `Pause turns motion off (was ${before})`);
assert.equal(await page.locator("[data-gallery-pause]").getAttribute("aria-pressed"), "true");
await page.locator("[data-gallery-pause]").click();
assert.notEqual(await motion(), "off", "Play turns it back on");

// --- the stuck bar clears the mobile header and desktop rail ------------
for (const width of [768, 1280, 1920]) {
  const p = await open(width);
  if (width === 768) {
    const current = p.locator('[data-gallery-tab="charts"]');
    await p.locator('[data-gallery-tab="instruments"]').press("ArrowRight");
    assert.equal(await current.getAttribute("aria-selected"), "true");
    await p.setViewportSize({width: 1100, height: 900});
    await p.waitForSelector('[data-categories] [data-gallery-tab="charts"][aria-selected="true"]');
    await p.setViewportSize({width, height: 900});
    await p.waitForSelector('.gallery__bar [data-gallery-tab="charts"][aria-selected="true"]');
    await current.press("Home");
  }
  const title = () => p.evaluate(() => {
    const t = document.querySelector(".page-head__title")!.getBoundingClientRect();
    return document.elementFromPoint(t.left + 4, t.top + t.height / 2)?.closest(".page-head__title") != null;
  });
  assert.ok(await title(), `${width}px: at rest the page title is not covered`);
  await p.evaluate(() => window.scrollTo(0, 1500));
  await p.waitForTimeout(700);
  const strip = await p.evaluate(() => {
    const bar = document.querySelector(".gallery__bar")!;
    const { top, left } = bar.getBoundingClientRect();
    const nav = document.querySelector("[data-site-nav]")!.getBoundingClientRect();
    const hits: string[] = [];
    for (let y = 1; y < top; y += 4)
      for (let x = 2; x < innerWidth; x += 24)
        if (document.elementFromPoint(x, y)?.closest("[data-gcard]")) hits.push(`${x},${y}`);
    return { top, left, navBottom: nav.bottom, navRight: nav.right, stuck: bar.hasAttribute("data-stuck"), hits };
  });
  assert.ok(strip.stuck, `${width}px: gallery controls stick on scroll`);
  assert.equal(strip.top, width <= 820 ? strip.navBottom : 0);
  if (width > 820) assert.ok(strip.left >= strip.navRight);
  assert.deepEqual(strip.hits.slice(0, 5), [], `${width}px: no card shows above the stuck bar (top ${strip.top}px, ${strip.hits.length} card points)`);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  assert.ok(await title(), `${width}px: back at rest the page title is not covered`);
  await p.close();
}

// --- the spacecraft card reads at one precision, settled most of the time --------
{
  const p = await open(1280);
  const card = p.locator('[data-gcard][data-id="talos-spacecraft"]').first();
  await card.scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('[data-gcard][data-id="talos-spacecraft"][data-mounted] talos-readout'));
  const texts = () => card.locator("talos-readout").evaluateAll((rs) => rs.map((r) => r.shadowRoot!.querySelector(".out")!.firstChild?.textContent ?? ""));
  const settled: string[] = [];
  let polls = 0, scrambled = 0;
  while (settled.length < 15 && polls < 400) {
    const t = await texts();
    polls++;
    if (t.every((s) => /^-?[\d.,]+$/.test(s))) {
      if (polls % 10 === 0) settled.push(...t);
    } else scrambled++;
    await p.waitForTimeout(100);
  }
  assert.equal(settled.length, 15, `5 settled samples of the 3 readouts within ${polls} polls`);
  const decimals = new Set(settled.map((s) => s.split(".")[1]?.length ?? 0));
  assert.equal(decimals.size, 1, `spacecraft readouts hold one precision across 5 samples (${settled.join(" ")})`);
  assert.ok(scrambled / polls < 0.25, `spacecraft readouts are mid-scramble ${scrambled} of ${polls} polls`);
  await p.close();
}

// --- footer: cards that mount on the way down do not push the focused link away ---
{
  const p = await open(1440);
  await p.locator(".site-footer a").first().focus();
  await p.waitForTimeout(1500);
  const box = (await p.locator(".site-footer a").first().boundingBox())!;
  assert.ok(box.y >= 0 && box.y + box.height <= 900, `the focused footer link stays in view: y=${box.y}`);
  await p.close();
}

// --- screenshots ----------------------------------------------------------------
if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const width of [1440, 768, 375]) {
    const p = await open(width);
    await mountShown(p, `${width}px picks`);
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${SHOTS}/gallery-${width}-picks.png`, fullPage: true });
    await p.locator('[data-gallery-tab="instruments"]').click();
    await mountShown(p, `${width}px instruments`);
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${SHOTS}/gallery-${width}-instruments.png`, fullPage: true });
    await p.close();
  }
}

await browser.close();
assert.deepEqual(errors, [], "no page errors");
console.log(`gallery: ${picks.length} picks, ${total} cards (${tags.length} elements) in ${headings} groups mounted; links, single scenes, no workbench aids, tabs, search, Reset and Pause checked`);
