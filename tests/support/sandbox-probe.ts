/**
 * The steps every sandbox sweep shares: open each page of a suite and report
 * it, wait for its stage, change a setting through the control panel and check
 * what that wrote, and take screenshots. A suite adds its own table of cases
 * and the checks only its pages need.
 *
 * Every sweep reads the same switches from the environment:
 *   ONLY=forms/input,actions   only the pages whose path has one of these parts
 *   SHOTS=/tmp/dir             write 1280 and 430 px screenshots of the passing pages
 *   SHOT_PAGES=forms/input     screenshots of these pages only
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import type { Browser, BrowserContext, Locator, Page } from "playwright-core";
import type { Setting } from "@lib/sandbox/types";
import { base, launchBrowser } from "./browser";

const SHOTS = process.env.SHOTS;

/** Whether an env list such as `forms/input,actions` names the page; an empty list names every page. */
function names(list: string | undefined, path: string) {
  const parts = (list ?? "").split(",").map((part) => part.replace(/^\/|\/$/g, "")).filter(Boolean);
  return !parts.length || parts.some((part) => path.includes(`/${part}/`));
}

/**
 * Opens every path in a context of its own and runs `check` on it. A page fails
 * when it does not answer 200, when the check throws, or when it (or a page the
 * check opens beside it) logs an error. `check` returns a note for the report.
 * Ends the process with the result.
 */
export async function sweep(paths: string[], check: (page: Page, path: string) => Promise<string>) {
  const chosen = paths.filter((path) => names(process.env.ONLY, path));
  assert.ok(chosen.length > 0, `ONLY=${process.env.ONLY} names a page of this suite`);
  const browser = await launchBrowser();
  let failed = 0;
  for (const path of chosen) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const errors = trackContextErrors(context);
    try {
      const page = await openPage(context, path);
      const note = await check(page, path);
      await page.waitForTimeout(150);
      assert.deepEqual(errors, [], "no page errors");
      if (SHOTS && names(process.env.SHOT_PAGES, path)) await shoot(browser, path);
      console.log(`ok   ${path}  ${note}`);
    } catch (e) {
      failed++;
      console.log(`FAIL ${path}  ${(e as Error).message.split("\n")[0]}${errors.length ? `  errors: ${errors.join("; ")}` : ""}`);
    }
    await context.close();
  }
  await browser.close();
  console.log(`${chosen.length - failed}/${chosen.length} pages pass`);
  process.exit(failed ? 1 : 0);
}

/** Collects uncaught errors, console errors and failed requests of every page in the context. */
function trackContextErrors(context: BrowserContext): string[] {
  const errors: string[] = [];
  // The media scenes ask for one missing file on purpose, to show the failed state (passes.ts LOST_FRAME).
  const add = (message: string, url: string) => !url.includes("pass-0418") && errors.push(message);
  context.on("weberror", (e) => errors.push(e.error().message));
  context.on("console", (m) => m.type() === "error" && add(m.text(), m.location().url));
  context.on("response", (r) => r.status() >= 400 && add(`${r.status()} ${r.url()}`, r.url()));
  context.on("requestfailed", (r) => {
    // Chromium aborts a media preload once it has the metadata; that is not a failed load.
    const aborted = r.resourceType() === "media" && r.failure()?.errorText === "net::ERR_ABORTED";
    if (!aborted) add(`request failed: ${r.url()} ${r.failure()?.errorText}`, r.url());
  });
  return errors;
}

/** Opens a page of the site and waits until every custom element on it is defined. */
export async function openPage(context: BrowserContext, path: string): Promise<Page> {
  const page = await context.newPage();
  const response = await page.goto(base + path);
  assert.equal(response?.status(), 200, `${path} answers 200`);
  await page.waitForFunction(() => !document.querySelector(":not(:defined)"), null, { timeout: 10000 });
  return page;
}

/** Writes `<page>-<width>.png` of the page and its docs page, and `-variants` of the docs' Variants block. */
async function shoot(browser: Browser, path: string) {
  mkdirSync(SHOTS!, { recursive: true });
  for (const url of new Set([path, path.replace("/sandbox/", "/docs/")])) {
    for (const width of [1280, 430]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await openPage(context, url);
      const file = `${SHOTS}/${url.slice(1, -1).replaceAll("/", "-")}-${width}`;
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${file}.png` });
      const variants = page.locator(".variants").first();
      if (await variants.count()) {
        await variants.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${file}-variants.png` });
      }
      await context.close();
    }
  }
}

/** A sandbox page that is ready to operate. */
export interface Stage {
  page: Page;
  /** The live element the control panel writes to. */
  target: Locator;
  settings: Setting[];
}

/** Waits for the sandbox opened at `path`: one target on the stage, a control for every setting, an untouched URL. */
export async function openStage(page: Page, path: string): Promise<Stage> {
  await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent, null, { timeout: 10000 });
  assert.equal(page.url(), base + path, "loading the page leaves its URL alone");
  assert.equal(await page.locator("[data-sandbox-target]").count(), 1, "one target on the page");
  const target = page.locator("[data-sandbox] [data-sandbox-scene] [data-sandbox-target]");
  assert.equal(await target.count(), 1, "the target is on the stage");

  const { settings }: { settings: Setting[] } = JSON.parse((await page.locator("[data-sandbox-config]").textContent())!);
  const controls = await page.locator("[data-sandbox-panel] [data-setting]").evaluateAll((all) => all.map((c) => c.getAttribute("data-setting")!));
  assert.deepEqual([...new Set(controls)].sort(), settings.map((s) => s.name).sort(), "the panel has a control for every setting");
  return { page, target, settings };
}

/** Asserts that the element is visible and takes up space. */
export async function assertRendered(element: Locator) {
  const box = await element.boundingBox();
  assert.ok(box && box.width > 0 && box.height > 0, `${element} renders a box: ${JSON.stringify(box)}`);
  assert.ok(await element.isVisible(), `${element} is visible`);
}

/** Waits until the element is visible with matching text, and returns that text. */
export async function waitForText(element: Locator, expected: string | RegExp): Promise<string> {
  const matches = (text: string) => (typeof expected === "string" ? text.includes(expected) : expected.test(text));
  const deadline = Date.now() + 8000;
  let text = "";
  do {
    text = (await element.isVisible()) ? ((await element.textContent()) ?? "") : "";
    if (matches(text)) return text;
    await element.page().waitForTimeout(50);
  } while (Date.now() < deadline);
  assert.fail(`${element} shows ${expected}, not ${JSON.stringify(text)}`);
}

export const codePane = (page: Page) => page.locator("[data-sandbox-code]").textContent().then((text) => text ?? "");

/**
 * What a setting reads on the live element: its attribute, modifier or text.
 * A switch reads "" when on; an absent attribute or modifier reads null.
 */
export function readSetting(target: Locator, setting: Setting): Promise<string | null> {
  return target.evaluate((el, { kind, writtenAs: w, options }) => {
    if (w.kind === "attribute") return el.getAttribute(w.attr);
    const holder = w.selector ? el.querySelector(w.selector) : el;
    if (!holder) throw new Error(`no ${w.selector} in the target`);
    if (w.kind === "text") return holder.textContent!.trim();
    if (!holder.classList.contains(w.block)) throw new Error(`the target is not a .${w.block}`);
    const on = options!.map((o) => o.value).filter((v) => v && holder.classList.contains(`${w.block}--${v}`));
    if (!on.length) return null;
    return kind === "switch" ? "" : on.join(" ");
  }, setting);
}

/** The markup that shows a setting's value in the code pane. */
function markupOf({ kind, writtenAs: w, options }: Setting, value: string): string {
  if (w.kind === "text") return value;
  if (w.kind === "modifier") return `${w.block}--${kind === "switch" ? options![0].value : value}`;
  return kind === "switch" ? ` ${w.attr}` : `${w.attr}="${value}"`;
}

/**
 * Changes a setting through its panel control: flips a switch, gives any other
 * control `value`. Checks that the live element holds the new value and that
 * the code pane follows. Returns a note for the report.
 */
export async function changeSetting({ page, target, settings }: Stage, name: string, value = ""): Promise<string> {
  const setting = settings.find((s) => s.name === name);
  assert.ok(setting, `${name} is a setting: ${settings.map((s) => s.name).join(", ")}`);
  if (setting.writtenAs.kind === "attribute") assert.equal(setting.writtenAs.attr, name, "a setting is named after its attribute");
  const codeBefore = await codePane(page);
  const turnsOff = setting.kind === "switch" && (await readSetting(target, setting)) !== null;

  await operate(page, setting, turnsOff, value);

  const wanted = turnsOff ? null : value;
  assert.equal(await readSetting(target, setting), wanted, `the ${name} control writes ${JSON.stringify(wanted)}`);
  const code = await codePane(page);
  const markup = markupOf(setting, value);
  assert.equal(code.includes(markup), !turnsOff, `the code pane ${turnsOff ? "drops" : "shows"} ${markup}: ${code}`);
  assert.notEqual(code, codeBefore, `the code pane follows ${name}`);
  return `${name}=${JSON.stringify(wanted)}`;
}

/**
 * Changes every switch, choice and text setting of the page in turn: a choice
 * to the last value it does not have already. Numbers need a value that fits
 * their range, so a suite names those itself.
 */
export async function changeEverySetting(stage: Stage): Promise<string> {
  const notes: string[] = [];
  for (const setting of stage.settings.filter((s) => s.kind !== "number")) {
    let value: string | undefined;
    if (setting.kind === "text") value = "probe-77";
    if (setting.kind === "choice") {
      const taken = ["", setting.default, await readSetting(stage.target, setting)];
      value = setting.options!.findLast((o) => !taken.includes(o.value))!.value;
    }
    notes.push(await changeSetting(stage, setting.name, value));
  }
  assert.ok(notes.length > 0, "the page has a switch, choice or text setting");
  return notes.join(" ");
}

/** Works the panel control of a setting, opening "More settings" when it sits there. */
async function operate(page: Page, setting: Setting, turnsOff: boolean, value: string) {
  // A number that also takes named values has a mode toggle before its own control.
  const control = page.locator(`[data-sandbox-panel] [data-setting="${setting.name}"]`).last();
  if (!(await control.isVisible())) await page.locator(".sandbox__more > summary").click();
  if (setting.kind === "switch") return control.setChecked(!turnsOff);
  if (setting.kind === "text" || (setting.kind === "number" && setting.range)) return control.fill(value);
  if (setting.kind === "number") {
    await control.locator("input").fill(value);
    return control.locator("input").press("Enter");
  }
  const label = setting.options!.find((o) => o.value === value)!.label;
  if (setting.options!.length <= 4) return control.getByText(label, { exact: true }).click();
  await control.click();
  await control.getByRole("option", { name: label, exact: true }).click();
}
