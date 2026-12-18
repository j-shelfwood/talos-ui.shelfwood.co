/**
 * Browser sweep of the Actions, Lists and Page docs against a served build.
 *
 * Every page: no page error or console error; a workbench page renders its
 * stage with the target in it and, where the piece has settings, a control
 * panel, and one control writes its attribute or class on the target; one
 * interaction on the stage puts the expected event in the page's event log.
 * Screenshots of the SHOT pages at desktop and phone width go to SHOTS when set.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4887 bun test/workbench-pages.ts
 * (PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium; ONLY=<path part> to run one page)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4887";
const SHOTS = process.env.SHOTS;
const ONLY = process.env.ONLY;

interface Control {
  /** `data-setting` of the control. */
  setting: string;
  /** Text, number or slider value to fill; or `true` to switch a checkbox on. */
  value: string | true;
  /** What must land on the target: an attribute and its value, or a class. */
  attr?: [string, string];
  cls?: string;
  /** A text setting: the target descendant and the text it must hold. */
  text?: [string, string];
}

interface Check {
  path: string;
  /** A workbench page (stage, panel, target). False for a helper page with a demo. */
  workbench?: boolean;
  control?: Control;
  /** Drive the stage so the target fires `event`. */
  act: (page: Page) => Promise<unknown>;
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

const checks: Check[] = [
  {
    path: "/sandbox/actions/action/",
    control: { setting: "done-label", value: "Queued", attr: ["done-label", "Queued"] },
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
  {
    path: "/sandbox/actions/copy/",
    control: { setting: "value", value: "tk_test", attr: ["value", "tk_test"] },
    act: (p) => t(p).locator("button").click(),
    event: "talos:done",
  },
  {
    path: "/sandbox/actions/download/",
    control: { setting: "filename", value: "runs.csv", attr: ["filename", "runs.csv"] },
    act: (p) => t(p).locator("button").click(),
    event: "talos:done",
  },
  {
    path: "/sandbox/actions/delete/",
    control: { setting: "undo-label", value: "Restore {seconds}", attr: ["undo-label", "Restore {seconds}"] },
    act: (p) => t(p).locator("button").click(),
    event: "talos:delete",
  },
  {
    path: "/sandbox/actions/hold/",
    control: { setting: "hint", value: "Hold it", attr: ["hint", "Hold it"] },
    act: (p) => press(p, "[data-sandbox-target] button", 1800),
    event: "talos:confirm",
  },
  {
    path: "/sandbox/actions/button-group/",
    act: (p) => t(p).getByRole("button", { name: "Timeline" }).click(),
    event: "click",
  },
  {
    path: "/sandbox/actions/split-button/",
    act: async (p) => {
      await t(p).locator(".talos-split-button__toggle").click();
      await p.getByRole("menuitem", { name: "Dry run" }).click();
    },
    event: "talos:select",
  },
  {
    path: "/sandbox/actions/context-menu/",
    act: (p) => t(p).locator("article").click({ button: "right" }),
    event: "talos:open",
  },
  {
    path: "/sandbox/actions/pin/",
    control: { setting: "pinned", value: true, attr: ["pinned", ""] },
    act: (p) => t(p).click(),
    event: "talos:change",
  },
  {
    path: "/sandbox/actions/count/",
    control: { setting: "label", value: "alerts", attr: ["label", "alerts"] },
    act: (p) => p.locator("[data-count-demo='add']").click(),
    event: "click",
  },
  {
    path: "/sandbox/actions/private/",
    act: (p) => press(p, "[data-sandbox-target] [data-reveal]", 300),
    event: "talos:change",
  },
  {
    path: "/sandbox/actions/highlight/",
    control: { setting: "items", value: "[role=tab]", attr: ["items", "[role=tab]"] },
    act: async (p) => {
      await t(p).getByRole("tab", { name: "Logs" }).hover();
      await p.waitForFunction(() => (document.querySelector("talos-highlight[data-sandbox-target]") as HTMLElement).dataset.target === "hover");
      await t(p).getByRole("tab", { name: "Logs" }).click();
    },
    event: "click",
  },
  {
    path: "/sandbox/actions/cursor-caption/",
    control: { setting: "caption", value: "Pan", attr: ["caption", "Pan"] },
    act: async (p) => {
      await t(p).getByRole("button", { name: /upload/ }).hover();
      await p.waitForFunction(() => document.querySelector("talos-cursor-caption[data-sandbox-target]")?.hasAttribute("data-showing"));
      await t(p).getByRole("button", { name: /upload/ }).click();
    },
    event: "click",
  },
  {
    path: "/sandbox/lists/list-row/",
    control: { setting: "dense", value: true, cls: "talos-list-row--dense" },
    act: (p) => t(p).getByRole("button", { name: "Retry" }).click(),
    event: "click",
  },
  {
    path: "/sandbox/lists/task-list/",
    act: (p) => t(p).getByRole("checkbox", { name: /Rotate/ }).check(),
    event: "change",
  },
  {
    path: "/sandbox/lists/filter-toolbar/",
    control: { setting: "summary", value: "{count} on", attr: ["summary", "{count} on"] },
    act: async (p) => {
      await t(p).getByRole("button", { name: /Running/ }).click();
      assert.equal(await t(p).getAttribute("value"), "failed,running", "a chip press adds its filter to value");
      assert.equal(await p.locator("[data-filter-rows] > li:not([hidden])").count(), 3, "the scene shows the failed and running rows");
    },
    event: "talos:change",
  },
  {
    path: "/sandbox/lists/bulk-actions/",
    control: { setting: "count-label", value: "{count} picked", attr: ["count-label", "{count} picked"] },
    act: async (p) => {
      await p.locator("#bulk-runs [data-select-all]").check();
      await p.waitForFunction(() => /4 selected/.test(document.querySelector("talos-bulk-actions[data-sandbox-target]")?.textContent ?? ""));
    },
    event: "talos:select",
  },
  {
    path: "/sandbox/lists/load-more/",
    control: { setting: "busy-label", value: "Fetching", attr: ["busy-label", "Fetching"] },
    act: async (p) => {
      await t(p).locator("button").click();
      await p.waitForFunction(() => document.querySelectorAll("#audit-log > li").length === 6);
    },
    event: "talos:load",
  },
  {
    path: "/sandbox/lists/reorder-list/",
    control: { setting: "instructions", value: "Move with arrows", attr: ["instructions", "Move with arrows"] },
    code: ['<talos-reorder-list label="Failover priority" name="priority">', '  <ol class="talos-list talos-list--divided">', '    <li class="talos-list-row" data-value="eu-west">', '        <span class="talos-list-row__title">eu-west</span>', "</talos-reorder-list>"],
    act: async (p) => {
      await t(p).locator("[data-value='eu-west']").focus();
      await p.keyboard.press("Alt+ArrowDown");
      assert.equal(await t(p).getAttribute("value"), "eu-north,eu-west,us-east,ap-south", "Alt+ArrowDown moves the item one place");
    },
    event: "talos:change",
  },
  {
    path: "/sandbox/page/back-to-top/",
    prepare: scrolled,
    control: { setting: "label", value: "Top", attr: ["label", "Top"] },
    act: async (p) => {
      await scrolled(p);
      await t(p).click();
      await p.waitForFunction(() => window.scrollY === 0);
    },
    event: "talos:select",
  },
  {
    path: "/sandbox/page/theme-toggle/",
    control: { setting: "label", value: "Light mode", attr: ["label", "Light mode"] },
    act: async (p) => {
      await t(p).click();
      assert.equal(await p.locator("html").getAttribute("data-talos-scheme"), "light", "the toggle sets the light scheme on <html>");
    },
    event: "talos:scheme",
  },
  {
    path: "/sandbox/page/motion-switch/",
    control: { setting: "label", value: "Animation", attr: ["label", "Animation"] },
    act: async (p) => {
      await t(p).click();
      assert.equal(await p.locator("html").getAttribute("data-talos-motion"), "off", "the switch turns motion off on <html>");
    },
    event: "talos:motion",
  },
  {
    path: "/sandbox/page/sound-toggle/",
    control: { setting: "label", value: "Sounds", attr: ["label", "Sounds"] },
    act: async (p) => {
      await t(p).click();
      await p.locator("[data-sound-state]").filter({ hasText: "Sound is on" }).waitFor();
    },
    event: "talos:change",
  },
  {
    path: "/sandbox/page/cover/",
    control: { setting: "open", value: true, attr: ["open", ""] },
    act: (p) => t(p).click(),
    event: "talos:open",
    code: ['<talos-cover label="Reveal recovery code">', '  <span slot="cover">Reveal recovery code</span>', '  <div class="scene__secret">', "</talos-cover>"],
  },
  {
    path: "/sandbox/page/text-reveal/",
    control: { setting: "step", value: "80", attr: ["step", "80"] },
    act: (p) => p.locator("[data-reveal-replay]").click(),
    event: "talos:done",
  },
  {
    path: "/sandbox/page/icon/",
    control: { setting: "label", value: "Alerts", attr: ["label", "Alerts"] },
    act: (p) => p.locator("[data-sandbox-scene] .scene__notice .talos-button").click(),
    event: "click",
  },
  {
    path: "/docs/page/icon/",
    workbench: false,
    act: (p) => p.getByRole("button", { name: "Copy download" }).click(),
    event: "talos:done",
    log: ".icon-browser [data-event-log]",
  },
  {
    path: "/docs/page/scheme/",
    workbench: false,
    act: (p) => p.getByRole("button", { name: 'setScheme("light")' }).click(),
    event: "talos:scheme",
  },
  {
    path: "/docs/page/speed/",
    workbench: false,
    act: (p) => p.getByRole("button", { name: "Run the guard" }).click(),
    event: "talos:speed",
  },
  {
    path: "/docs/page/gestures/",
    workbench: false,
    act: async (p) => {
      const box = (await p.locator("[data-gesture-pad]").boundingBox())!;
      await p.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 4 });
      await p.mouse.up();
    },
    event: "talos:swipe",
  },
];

const SHOT = new Set(["/sandbox/actions/hold/", "/sandbox/actions/private/", "/sandbox/actions/delete/", "/sandbox/lists/bulk-actions/", "/sandbox/lists/reorder-list/", "/sandbox/page/sound-toggle/", "/sandbox/page/icon/"]);

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const failures: string[] = [];

async function open(path: string, width = 1280): Promise<{ page: Page; errors: string[] }> {
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const res = await page.goto(BASE + path);
  assert.equal(res?.status(), 200, `${path} answers 200`);
  await page.waitForFunction(() => !!customElements.get("talos-copy"));
  return { page, errors };
}

for (const c of checks.filter((c) => !ONLY || c.path.includes(ONLY))) {
  try {
    const { page, errors } = await open(c.path);
    await c.prepare?.(page);
    if (c.workbench !== false) {
      await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
      assert.equal(await page.locator("[data-sandbox-scene] [data-sandbox-target]").count(), 1, "one target on the stage");
      assert.ok(await t(page).isVisible(), "the target is visible");
      if (c.code) {
        const html = (await page.locator("[data-sandbox-code]").textContent())!;
        const lines = html.split("\n");
        let at = -1;
        for (const want of c.code) {
          const i = lines.findIndex((l, n) => n > at && l === want);
          assert.ok(i > at, `code pane prints ${JSON.stringify(want)} in order:\n${html}`);
          at = i;
        }
        assert.ok(!html.includes("data-astro"), "code pane drops Astro's scoping attributes");
      }
      if (c.control) {
        assert.ok((await page.locator("[data-sandbox-panel] [data-setting]").count()) > 0, "the control panel has controls");
        const more = page.locator(".sandbox__more > summary");
        const control = page.locator(`[data-sandbox-panel] [data-setting="${c.control.setting}"]`).first();
        if (!(await control.isVisible()) && (await more.count())) await more.click();
        if (c.control.value === true) await control.check();
        else await control.fill(c.control.value);
        if (c.control.attr) assert.equal(await t(page).getAttribute(c.control.attr[0]), c.control.attr[1], `control ${c.control.setting} writes ${c.control.attr[0]}`);
        if (c.control.text) assert.equal((await t(page).locator(c.control.text[0]).textContent())?.trim(), c.control.text[1], `control ${c.control.setting} writes its text`);
        if (c.control.cls) assert.ok((await t(page).getAttribute("class"))?.split(" ").includes(c.control.cls), `control ${c.control.setting} writes .${c.control.cls}`);
        await page.locator("[data-sandbox-reset]").click();
      }
    }
    await c.act(page);
    const log = page.locator(c.log ?? "[data-event-log]").first();
    await log.filter({ hasText: c.event }).waitFor({ timeout: 8000 });
    assert.deepEqual(errors, [], "no page or console errors");
    console.log(`ok   ${c.path}  ${c.event}  ${(await log.locator("li").first().textContent())?.trim()}`);
    await page.close();
  } catch (e) {
    failures.push(`${c.path}: ${(e as Error).message.split("\n")[0]}`);
    console.log(`FAIL ${c.path}  ${(e as Error).message.split("\n")[0]}`);
  }
}

if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const path of SHOT) {
    for (const width of [1280, 430]) {
      const { page } = await open(path, width);
      await page.waitForTimeout(400);
      const name = `${path.replace(/^\/(docs|sandbox)\/|\/$/g, "").replace(/\//g, "-")}-${width}.png`;
      await page.screenshot({ path: `${SHOTS}/${name}`, fullPage: width === 430 ? false : false });
      await page.close();
    }
  }
}

await browser.close();
console.log(failures.length ? `${failures.length} failed` : `${checks.filter((c) => !ONLY || c.path.includes(ONLY)).length} pages ok`);
process.exit(failures.length ? 1 : 0);
