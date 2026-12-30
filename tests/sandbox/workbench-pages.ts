/**
 * Browser sweep of the Actions, Lists and Page chapters: per sandbox the
 * target is visible and one control writes its attribute or class; on every
 * page one interaction puts the expected event in the event log.
 *
 * Run: bun run build && bun run test:pages
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { changeSetting, codePane, openStage, sweep, waitForText } from "../support/sandbox-probe";

interface Case {
  /** The setting the sweep changes, and the value it gives it (a switch flips). */
  control?: { setting: string; value?: string };
  /** Drive the stage so the target fires `event`. */
  act: (page: Page) => Promise<unknown>;
  /** What the log must show; with its detail where the page logs the same event on load. */
  event: string;
  /** Run before the stage checks (e.g. scroll so a scroll-revealed target shows). */
  prepare?: (page: Page) => Promise<unknown>;
  /** Selector of the event log to read. Default: the first on the page. */
  log?: string;
  /** Lines the code pane must print, in order: a wrapping element shows its children. */
  code?: string[];
}

const t = (page: Page) => page.locator("[data-sandbox-target]");

/** Hold the pointer down on `loc` for `ms`. */
async function press(page: Page, sel: string, ms: number) {
  const box = (await page.locator(sel).first().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/** Scroll the page down until the back-to-top button has shown. */
async function scrolled(p: Page) {
  await p.evaluate(() => window.scrollTo(0, 400));
  await p.waitForFunction(() => document.querySelector("talos-back-to-top[data-sandbox-target]")?.hasAttribute("data-shown"));
}

/** By path: a sandbox, or a docs page of a helper with a demo and no sandbox. */
const CASES: Record<string, Case> = {
  "/sandbox/actions/action/": {
    control: { setting: "done-label", value: "Queued" },
    code: [
      '<talos-action busy-label="Re-running {progress}" done-label="Re-run queued" failed-label="Re-run failed">',
      '  <button type="button" class="talos-button">',
      '    <span class="talos-action__icon" aria-hidden="true">↻</span>',
      '    <span class="talos-button__label">Re-run</span>',
      "  </button>",
      "</talos-action>",
    ],
    act: (p) => t(p).locator("button").click(),
    event: "talos:done",
  },
  "/sandbox/actions/copy/": {
    control: { setting: "value", value: "tk_test" },
    act: (p) => t(p).locator("button").click(),
    event: "talos:done",
  },
  "/sandbox/actions/download/": {
    control: { setting: "filename", value: "runs.csv" },
    act: (p) => t(p).locator("button").click(),
    event: "talos:done",
  },
  "/sandbox/actions/delete/": {
    control: { setting: "undo-label", value: "Restore {seconds}" },
    act: (p) => t(p).locator("button").click(),
    event: "talos:delete",
  },
  "/sandbox/actions/hold/": {
    control: { setting: "hint", value: "Hold it" },
    act: (p) => press(p, "[data-sandbox-target] button", 1800),
    event: "talos:confirm",
  },
  "/sandbox/actions/button-group/": {
    act: (p) => t(p).getByRole("button", { name: "Timeline" }).click(),
    event: "click",
  },
  "/sandbox/actions/split-button/": {
    act: async (p) => {
      await t(p).locator(".talos-split-button__toggle").click();
      await p.getByRole("menuitem", { name: "Dry run" }).click();
    },
    event: "talos:select",
  },
  "/sandbox/actions/context-menu/": {
    act: (p) => t(p).locator("article").click({ button: "right" }),
    event: "talos:open",
  },
  "/sandbox/actions/pin/": {
    control: { setting: "pinned" },
    act: (p) => t(p).click(),
    event: "talos:change",
  },
  "/sandbox/actions/count/": {
    control: { setting: "label", value: "alerts" },
    act: (p) => p.locator("[data-count-demo='add']").click(),
    event: "click",
  },
  "/sandbox/actions/private/": {
    act: (p) => press(p, "[data-sandbox-target] [data-reveal]", 300),
    event: "talos:change",
  },
  "/sandbox/actions/highlight/": {
    control: { setting: "items", value: "[role=tab]" },
    act: async (p) => {
      await t(p).getByRole("tab", { name: "Logs" }).hover();
      await p.waitForFunction(() => (document.querySelector("talos-highlight[data-sandbox-target]") as HTMLElement).dataset.target === "hover");
      await t(p).getByRole("tab", { name: "Logs" }).click();
    },
    event: "click",
  },
  "/sandbox/actions/cursor-caption/": {
    control: { setting: "caption", value: "Pan" },
    act: async (p) => {
      await t(p).getByRole("button", { name: /upload/ }).hover();
      await p.waitForFunction(() => document.querySelector("talos-cursor-caption[data-sandbox-target]")?.hasAttribute("data-showing"));
      await t(p).getByRole("button", { name: /upload/ }).click();
    },
    event: "click",
  },
  "/sandbox/lists/list-row/": {
    control: { setting: "dense" },
    act: (p) => t(p).getByRole("button", { name: "Retry" }).click(),
    event: "click",
  },
  "/sandbox/lists/task-list/": {
    act: (p) => t(p).getByRole("checkbox", { name: /Rotate/ }).check(),
    event: "change",
  },
  "/sandbox/lists/filter-toolbar/": {
    control: { setting: "summary", value: "{count} on" },
    act: async (p) => {
      await t(p).getByRole("button", { name: /Running/ }).click();
      assert.equal(await t(p).getAttribute("value"), "failed,running", "a chip press adds its filter to value");
      assert.equal(await p.locator("[data-filter-rows] > li:not([hidden])").count(), 3, "the scene shows the failed and running rows");
    },
    event: "talos:change",
  },
  "/sandbox/lists/bulk-actions/": {
    control: { setting: "count-label", value: "{count} picked" },
    act: async (p) => {
      await p.locator("#bulk-runs [data-select-all]").check();
      await p.waitForFunction(() => /4 selected/.test(document.querySelector("talos-bulk-actions[data-sandbox-target]")?.textContent ?? ""));
    },
    event: "talos:select",
  },
  "/sandbox/lists/load-more/": {
    control: { setting: "busy-label", value: "Fetching" },
    act: async (p) => {
      await t(p).locator("button").click();
      await p.waitForFunction(() => document.querySelectorAll("#audit-log > li").length === 6);
    },
    event: "talos:load",
  },
  "/sandbox/lists/reorder-list/": {
    control: { setting: "instructions", value: "Move with arrows" },
    code: ['<talos-reorder-list label="Failover priority" name="priority">', '  <ol class="talos-list talos-list--divided">', '    <li class="talos-list-row" data-value="eu-west">', '        <span class="talos-list-row__title">eu-west</span>', "</talos-reorder-list>"],
    act: async (p) => {
      await t(p).locator("[data-value='eu-west']").focus();
      await p.keyboard.press("Alt+ArrowDown");
      assert.equal(await t(p).getAttribute("value"), "eu-north,eu-west,us-east,ap-south", "Alt+ArrowDown moves the item one place");
    },
    event: "talos:change",
  },
  "/sandbox/page/back-to-top/": {
    prepare: scrolled,
    control: { setting: "label", value: "Top" },
    act: async (p) => {
      await scrolled(p);
      await t(p).click();
      await p.waitForFunction(() => window.scrollY === 0);
    },
    event: "talos:select",
  },
  "/sandbox/page/theme-toggle/": {
    control: { setting: "label", value: "Light mode" },
    act: async (p) => {
      await t(p).click();
      assert.equal(await p.locator("html").getAttribute("data-talos-scheme"), "light", "the toggle sets the light scheme on <html>");
    },
    event: 'talos:scheme  {"scheme":"light"',
  },
  "/sandbox/page/motion-switch/": {
    control: { setting: "label", value: "Animation" },
    act: async (p) => {
      await t(p).click();
      assert.equal(await p.locator("html").getAttribute("data-talos-motion"), "off", "the switch turns motion off on <html>");
    },
    event: "talos:motion",
  },
  "/sandbox/page/sound-toggle/": {
    control: { setting: "label", value: "Sounds" },
    act: async (p) => {
      await t(p).click();
      await p.locator("[data-sound-state]").filter({ hasText: "Sound is on" }).waitFor();
    },
    event: "talos:change",
  },
  "/sandbox/page/cover/": {
    control: { setting: "open" },
    act: (p) => t(p).click(),
    event: "talos:open",
    code: ['<talos-cover label="Reveal recovery code">', '  <span slot="cover">Reveal recovery code</span>', '  <div class="scene__secret">', "</talos-cover>"],
  },
  "/sandbox/page/text-reveal/": {
    control: { setting: "step", value: "80" },
    act: (p) => p.locator("[data-reveal-replay]").click(),
    event: "talos:done",
  },
  "/sandbox/page/icon/": {
    control: { setting: "label", value: "Incidents" },
    act: (p) => p.locator("[data-sandbox-scene] .scene__notice .talos-button").click(),
    event: "click",
  },
  "/docs/page/icon/": {
    act: (p) => p.getByRole("button", { name: "Copy download" }).click(),
    event: "talos:done",
    log: ".icon-browser [data-event-log]",
  },
  "/docs/page/scheme/": {
    act: (p) => p.getByRole("button", { name: 'setScheme("light")' }).click(),
    event: 'talos:scheme  {"scheme":"light"',
  },
  "/docs/page/speed/": {
    act: (p) => p.getByRole("button", { name: "Run the guard" }).click(),
    event: "talos:speed",
  },
  "/docs/page/gestures/": {
    act: async (p) => {
      const box = (await p.locator("[data-gesture-pad]").boundingBox())!;
      await p.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 4 });
      await p.mouse.up();
    },
    event: "talos:swipe",
  },
};

/** Asserts that the code pane prints these lines, in order, and none of Astro's scoping attributes. */
async function assertPrints(page: Page, wanted: string[]) {
  const html = await codePane(page);
  const lines = html.split("\n");
  let at = -1;
  for (const want of wanted) {
    const i = lines.indexOf(want, at + 1);
    assert.ok(i > at, `the code pane prints ${JSON.stringify(want)} in order:\n${html}`);
    at = i;
  }
  assert.ok(!html.includes("data-astro"), "the code pane drops Astro's scoping attributes");
}

await sweep(Object.keys(CASES), async (page, path) => {
  const c = CASES[path];
  let changed = "";
  await c.prepare?.(page);
  if (path.startsWith("/sandbox/")) {
    const stage = await openStage(page, path);
    // Two targets have no box of their own (`display: contents`): visible means their content shows.
    assert.ok(await stage.target.isVisible(), "the target is visible");
    if (c.code) await assertPrints(page, c.code);
    if (c.control) {
      changed = await changeSetting(stage, c.control.setting, c.control.value);
      await page.locator("[data-sandbox-reset]").click();
    }
  }
  await c.act(page);
  const log = page.locator(c.log ?? "[data-event-log]").first();
  await waitForText(log, c.event);
  return `${changed}  ${c.event}  ${(await log.locator("li").first().textContent())?.trim()}`;
});
