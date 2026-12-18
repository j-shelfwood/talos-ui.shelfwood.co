/**
 * Lane check for the feedback, data and nav workbench pages: per page the
 * stage target renders with a size, the control panel has controls, one
 * control (the page's first switch, else its first text field) writes its
 * attribute or modifier class on the live element and the code pane follows,
 * no page error fires, and on the interactive pages (menu button, command
 * palette, tabs, toast) one interaction on the stage lands in the event log.
 * SHOTS=dir writes 1280 and 430 px screenshots of the pages in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:<port> bun test/feedback-data-nav.ts
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import type { Setting } from "../src/components/sandbox/schema";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4937";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);

/** One interaction on the stage, and the event name it must log. */
type Interaction = { event: string; run: (page: Page) => Promise<void> };

const interactions: Record<string, Interaction> = {
  "nav/menu-button": {
    event: "talos:open",
    run: async (page) => {
      await page.keyboard.press("Escape");
      await page.locator("[data-sandbox-target] [slot=trigger]").click();
    },
  },
  "nav/command": {
    event: "talos:select",
    run: async (page) => {
      await page.locator("[data-sandbox-scene] [data-talos-dialog-open]").click();
      const box = await page.locator("[data-sandbox-target]").boundingBox();
      assert.ok(box && box.width > 0 && box.height > 0, "opened palette has no size");
      const input = page.locator("[data-sandbox-target] >> input");
      await input.fill("edge");
      await input.press("Enter");
    },
  },
  "nav/tabs": {
    event: "click",
    run: (page) => page.locator("[data-sandbox-target] .talos-tab").nth(1).click(),
  },
  "feedback/toast": {
    event: "talos:open",
    run: (page) => page.locator("[data-toast-send]").click(),
  },
};

const PAGES = (process.env.PAGES ?? [
  "feedback/badge", "feedback/alert", "feedback/toast", "feedback/progress", "feedback/spinner",
  "feedback/skeleton", "feedback/tooltip", "feedback/empty", "feedback/status",
  "data/table", "data/stat", "data/code", "data/log", "data/avatar", "data/meter", "data/definition-list",
  "nav/tabs", "nav/breadcrumbs", "nav/menu", "nav/menu-button", "nav/command", "nav/sidebar",
  "nav/pagination", "nav/stepper", "nav/toolbar",
].join(",")).split(",");

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });

/** The element a setting writes: the target, or its descendant for an element modifier. */
const holder = (s: Setting) => (s.writtenAs.kind === "modifier" && s.writtenAs.selector ? `[data-sandbox-target] ${s.writtenAs.selector}` : "[data-sandbox-target]");

/** Flip one control and return what it should have written and where. */
async function probe(page: Page, settings: Setting[]): Promise<string> {
  const code = page.locator("[data-sandbox-code]");
  const before = await code.textContent();
  const sw = settings.find((s) => s.kind === "switch");
  if (sw) {
    const box = page.locator(`.sandbox__panel input.talos-switch[data-setting="${sw.name}"]`);
    if (!(await box.isVisible())) await page.locator(".sandbox__more > summary").click();
    const was = await box.isChecked();
    await box.click();
    const w = sw.writtenAs;
    const el = page.locator(holder(sw)).first();
    if (w.kind === "attribute") {
      assert.equal(await el.evaluate((e, a) => e.hasAttribute(a), w.attr), !was, `${sw.name} attribute`);
      if (!was) assert.match((await code.textContent()) ?? "", new RegExp(`\\b${w.attr}\\b`), `${sw.name} in code pane`);
    } else if (w.kind === "modifier") {
      const cls = `${w.block}--${sw.options![0].value}`;
      assert.equal(await el.evaluate((e, c) => e.classList.contains(c), cls), !was, `${cls} class`);
      if (!was) assert.ok(((await code.textContent()) ?? "").includes(cls), `${cls} in code pane`);
    }
    assert.notEqual(await code.textContent(), before, `${sw.name}: code pane did not change`);
    return `${sw.name} ${was ? "off" : "on"}`;
  }
  const choice = settings.find((s) => s.kind === "choice" && (s.options?.length ?? 0) <= 4);
  if (choice) {
    const pick = choice.options!.filter((o) => o.value !== "" && o.value !== choice.default).at(-1)!;
    const toggle = page.locator(`.sandbox__panel [data-setting="${choice.name}"]`);
    if (!(await toggle.isVisible())) await page.locator(".sandbox__more > summary").click();
    await toggle.getByText(pick.label, { exact: true }).click();
    const w = choice.writtenAs;
    const el = page.locator(holder(choice)).first();
    const token = w.kind === "modifier" ? `${w.block}--${pick.value}` : w.kind === "attribute" ? `${w.attr}="${pick.value}"` : pick.value;
    if (w.kind === "modifier") assert.ok(await el.evaluate((e, c) => e.classList.contains(c), token), `${token} class`);
    if (w.kind === "attribute") assert.equal(await el.getAttribute(w.attr), pick.value, `${choice.name} attribute`);
    assert.ok(((await code.textContent()) ?? "").includes(token), `${token} in code pane`);
    return `${choice.name}=${pick.value}`;
  }
  const text = settings.find((s) => s.kind === "text");
  assert.ok(text, "no switch, choice or text control to probe");
  await page.locator(`.sandbox__panel input[data-setting="${text.name}"]`).fill("probe-77");
  const w = text.writtenAs;
  if (w.kind === "attribute") assert.equal(await page.locator("[data-sandbox-target]").getAttribute(w.attr), "probe-77", `${text.name} attribute`);
  if (w.kind === "text") {
    const got = await page.locator("[data-sandbox-target]").evaluate((e, sel) => (sel ? e.querySelector(sel) : e)?.textContent, w.selector ?? null);
    assert.equal(got?.trim(), "probe-77", `${text.name} text`);
  }
  assert.ok(((await code.textContent()) ?? "").includes("probe-77"), `${text.name} in code pane`);
  return `${text.name}=probe-77`;
}

const failures: string[] = [];
const rows: string[] = [];
for (const name of PAGES) {
  const path = `/sandbox/${name}/`;
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try {
    const res = await page.goto(BASE + path);
    assert.equal(res?.status(), 200, `${path} status`);
    await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
    await page.waitForTimeout(300);
    const target = page.locator("[data-sandbox-target]");
    assert.equal(await target.count(), 1, `${path} stage target count`);
    // A target in a closed dialog (the command palette) is measured once the interaction opens it.
    const inClosedDialog = await target.evaluate((e) => !!e.closest("dialog:not([open])"));
    const box = await (inClosedDialog ? page.locator("[data-sandbox-scene] [data-talos-dialog-open]") : target).boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, `${path} stage target has no size`);
    assert.ok(await target.evaluate((e) => !e.localName.includes("-") || !!customElements.get(e.localName)), `${path} element not defined`);
    const controls = await page.locator(".sandbox__panel [data-setting]").count();
    assert.ok(controls > 0, `${path} empty control panel`);
    const settings: Setting[] = JSON.parse((await page.locator("[data-sandbox-config]").textContent())!).settings;
    const probed = await probe(page, settings);
    let logged = "";
    const act = interactions[name];
    if (act) {
      await act.run(page);
      await page.waitForTimeout(400);
      const log = (await page.locator("[data-event-log]").first().textContent()) ?? "";
      assert.ok(log.includes(act.event), `${path} event log lacks ${act.event}: ${log}`);
      logged = ` log:${act.event}✓`;
    }
    let parts = "";
    for (const s of settings.filter((s) => s.writtenAs.kind === "modifier" && s.writtenAs.selector)) {
      const w = s.writtenAs as { block: string };
      const v = s.options!.filter((o) => o.value !== "").at(-1)!.value;
      await page.goto(`${BASE}${path}?${s.name}=${s.kind === "switch" ? 1 : v}`);
      await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
      const cls = `${w.block}--${v}`;
      assert.ok(await page.locator(holder(s)).first().evaluate((e, c) => e.classList.contains(c), cls), `${path} ${s.name} from URL: no ${cls}`);
      assert.ok(((await page.locator("[data-sandbox-code]").textContent()) ?? "").includes(cls), `${path} ${cls} not in code pane`);
      parts += ` part:${cls}✓`;
    }
    assert.deepEqual(errors, [], `${path} page errors`);
    rows.push(`${name.padEnd(22)} controls=${controls} ${probed}${logged}${parts}`);
  } catch (e) {
    failures.push((e as Error).message);
    rows.push(`${name.padEnd(22)} FAIL ${(e as Error).message.split("\n")[0]}`);
  }
  await page.close();
}

if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const name of SHOT_PAGES) {
    for (const width of [1280, 430]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`${BASE}/docs/${name}/`);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${SHOTS}/${name.replace("/", "-")}-${width}.png` });
      await page.locator(".variants").first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/${name.replace("/", "-")}-${width}-variants.png` });
      await page.close();
    }
  }
}
await browser.close();
console.log(rows.join("\n"));
console.log(failures.length ? `${failures.length} failing` : `all ${PAGES.length} pages pass`);
process.exit(failures.length ? 1 : 0);
