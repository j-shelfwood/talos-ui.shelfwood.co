/**
 * The docs dial against the built site: it runs the full height of the
 * viewport and rests on the current page under the pointer; the wheel, a drag
 * and the keyboard turn it a row (or a group) at a time without leaving the
 * page; the reel is one tab stop, so Tab leaves it for the page content; a
 * click or Enter opens the aimed page; on a phone the bar opens the
 * reel over the screen and Escape closes it; without script it is a plain
 * scrolling list of every page.
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4911 bun test/docs-dial.ts
 */
import assert from "node:assert/strict";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4911";
const GAUGE = `${BASE}/docs/instruments/gauge/`;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const errors: string[] = [];

/**
 * Headless Chromium never reveals the incoming document of a cross-document
 * view transition (no frame, no requestAnimationFrame, so input is never
 * acknowledged and the next mouse or key call hangs). The outgoing page skips
 * its transition, so each navigation swaps instantly as without support.
 */
const skipViewTransitions = () =>
  addEventListener("pageswap", (e) => {
    const vt = (e as Event & { viewTransition?: ViewTransition }).viewTransition;
    vt?.ready.catch(() => {});
    vt?.skipTransition();
  });

/** The aimed row, its distance from the window's centre line, the readout and the URL. */
async function state(page: Page) {
  await page.waitForTimeout(900);
  return page.evaluate(() => {
    const dial = document.querySelector<HTMLElement>("[data-dial]")!;
    const box = dial.getBoundingClientRect();
    const win = dial.querySelector(".dial__window")!.getBoundingClientRect();
    const aimed = dial.querySelector<HTMLElement>("[data-aimed]")!;
    const a = aimed.getBoundingClientRect();
    return {
      top: Math.round(box.top),
      height: Math.round(box.height),
      aimed: aimed.textContent!.trim(),
      offCentre: Math.abs(Math.round(a.top + a.height / 2 - (win.top + win.height / 2))),
      index: dial.querySelector("[data-dial-index]")!.textContent,
      group: dial.querySelector("[data-dial-group]")!.textContent,
      back: !dial.querySelector<HTMLElement>("[data-dial-return]")!.hidden,
      path: location.pathname,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

// --- desktop: full height, rests on the current page ---------------------------
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.addInitScript(skipViewTransitions);
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(GAUGE, { waitUntil: "networkidle" });
let s = await state(page);
assert.deepEqual([s.top, s.height], [0, 1080], "the dial runs the full viewport height");
assert.equal(s.aimed, "Gauge", "the dial rests on the current page");
assert.ok(s.offCentre <= 1, `the current page sits under the pointer (${s.offCentre}px off)`);
assert.equal(s.group, "Instruments");
assert.equal(s.back, false, "no way back is offered while the aim is the current page");
assert.equal(s.overflow, 0, "the page does not scroll sideways");

// --- the wheel turns one row per detent and stays on the page ------------------
await page.mouse.move(150, 540);
for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 40);
s = await state(page);
assert.equal(s.aimed, "Trend", "three wheel detents aim three pages on");
assert.ok(s.offCentre <= 1, "the aimed row settles under the pointer");
assert.equal(s.path, "/docs/instruments/gauge/", "turning does not navigate");
assert.equal(s.back, true, "the readout offers a way back");
await page.click("[data-dial-return]");
assert.equal((await state(page)).aimed, "Gauge", "the way back turns to the current page");

// --- a drag turns the drum and does not open the row it started on -------------
await page.mouse.move(150, 540);
await page.mouse.down();
for (let y = 540; y >= 400; y -= 10) await page.mouse.move(150, y);
await page.mouse.up();
s = await state(page);
assert.equal(s.aimed, "Flow", "a 140px drag turns four rows");
assert.equal(s.path, "/docs/instruments/gauge/", "a drag does not navigate");

// A drag released outside the dial produces no click; the next real click must still open its row.
await page.mouse.move(150, 540);
await page.mouse.down();
for (let y = 540; y <= 640; y += 10) await page.mouse.move(150 + (y - 540) * 6, y);
await page.mouse.up();
const dragged = (await state(page)).aimed;
await page.waitForTimeout(300);
await page.mouse.click(200, 540);
await page.waitForLoadState("networkidle");
assert.notEqual((await state(page)).path, "/docs/instruments/gauge/", `a click after a drag that ended off the dial opens the aimed row (${dragged})`);

// --- keyboard: the reel is one tab stop; Tab from it reaches the page content ----
await page.goto(GAUGE, { waitUntil: "networkidle" });
assert.equal(await page.locator('.dial__link[tabindex="0"]').count(), 1, "one dial link is a tab stop");
await page.focus('.dial__link[aria-current="page"]');
let tabs = 0;
while (tabs < 3 && !(await page.evaluate(() => !!document.activeElement?.closest("#content")))) {
  await page.keyboard.press("Tab");
  tabs++;
}
assert.equal(await page.evaluate(() => !!document.activeElement?.closest("#content")), true, `Tab from the dial reaches the page content within 3 presses (${tabs})`);

// --- keyboard: arrows move focus and the drum follows; Page keys jump groups ----
await page.focus('.dial__link[aria-current="page"]');
await page.keyboard.press("ArrowDown");
await page.keyboard.press("ArrowDown");
s = await state(page);
assert.equal(s.aimed, "Range");
assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Range", "focus moves with the aim");
await page.keyboard.press("PageDown");
assert.deepEqual([(await state(page)).aimed, (await state(page)).group], ["Chart", "Charts"], "PageDown aims the next group's first page");
await page.keyboard.press("PageUp");
assert.equal((await state(page)).aimed, "Overview", "PageUp from a group's first page aims the previous group's first page");
await page.keyboard.press("Enter");
await page.waitForURL("**/docs/instruments/overview/");

// --- a click on the aimed row opens it -----------------------------------------
await page.mouse.move(150, 540);
await page.mouse.wheel(0, 40);
const target = (await state(page)).aimed;
await page.mouse.click(200, 540);
await page.waitForLoadState("networkidle");
s = await state(page);
assert.equal(s.aimed, target, "the opened page is the one that was aimed");
assert.notEqual(s.path, "/docs/instruments/overview/", "a click on the aimed row navigates");

// --- other widths -----------------------------------------------------------------
for (const [width, height] of [[1280, 800], [2560, 1440]]) {
  await page.setViewportSize({ width, height });
  await page.goto(GAUGE, { waitUntil: "networkidle" });
  s = await state(page);
  assert.deepEqual([s.height, s.aimed, s.overflow], [height, "Gauge", 0], `${width}px: full height, current page, no sideways scroll`);
}

// --- phone: the bar opens the reel over the screen; Escape closes it ----------------
const phone = await browser.newPage({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true });
await phone.addInitScript(skipViewTransitions);
phone.on("pageerror", (e) => errors.push(`430px: ${e.message}`));
await phone.goto(GAUGE, { waitUntil: "networkidle" });
assert.equal(await phone.locator(".dial__panel").isVisible(), false, "the reel stays closed behind the bar");
assert.equal(await phone.locator(".dial__page").textContent(), "Gauge", "the bar names the page");
await phone.tap(".dial__bar");
s = await state(phone);
assert.equal(s.aimed, "Gauge");
assert.equal(await phone.evaluate(() => document.activeElement?.textContent?.trim()), "Gauge", "opening focuses the current page");
const panel = await phone.locator(".dial__panel").boundingBox();
assert.ok(panel && panel.width === 430 && panel.y + panel.height === 932, "the open reel covers the screen below the nav");
await phone.keyboard.press("End");
for (let i = 0; i < 3; i++) await phone.keyboard.press("Tab");
assert.equal(await phone.evaluate(() => !!document.activeElement?.closest(".dial__panel")), true, "Tab past the last stop stays inside the open sheet");
await phone.evaluate(() => (document.activeElement as HTMLElement).blur());
await phone.keyboard.press("Escape");
assert.equal(await phone.locator("[data-dial]").getAttribute("data-open"), null, "Escape closes the reel from anywhere");
assert.equal(await phone.evaluate(() => document.activeElement?.classList.contains("dial__bar")), true, "focus returns to the bar");

// --- without script: a scrolling list of every page ---------------------------------
const plain = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, javaScriptEnabled: false })).newPage();
await plain.goto(GAUGE);
const list = await plain.evaluate(() => {
  const body = document.querySelector<HTMLElement>(".dial__body")!;
  return { links: document.querySelectorAll(".dial__link").length, scrolls: body.scrollHeight > body.clientHeight && getComputedStyle(body).overflowY === "auto" };
});
const pages = await page.evaluate(() => document.querySelectorAll(".dial__link").length);
assert.equal(list.links, pages, "every page is listed");
assert.equal(list.scrolls, true, "the list scrolls");
const plainPhone = await (await browser.newContext({ viewport: { width: 430, height: 932 }, javaScriptEnabled: false })).newPage();
await plainPhone.goto(GAUGE);
assert.ok((await plainPhone.locator(".dial__link").filter({ visible: true }).count()) > 0, "a phone without script still shows the page list");

assert.deepEqual(errors, [], "no page errors");
await browser.close();
console.log(`docs-dial: ${pages} pages; full height at 1280/1920/2560, wheel, drag, keys, click, phone sheet and no-script list checked`);
