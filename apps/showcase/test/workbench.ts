/**
 * Browser sweep of the forms and components workbench pages migrated from
 * their demo pages, against a served build.
 *
 * Per page: the stage target renders a box, a fresh URL carries no settings,
 * the control panel has controls,
 * one named control writes its attribute, modifier class or text on the live
 * element and the code pane shows it, and the page logs no error. Form pieces
 * also take a value on the stage and the "Form value" readout (what
 * `new FormData(form)` submits) shows it. Screenshots at 1280 and 430 px go to
 * SHOTS for the pages named in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4881 bun test/workbench.ts
 * (ONLY=forms/input,components/chip to run some pages; PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Locator, type Page } from "playwright-core";
import type { Setting } from "../src/components/sandbox/schema";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4881";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);

interface Case {
  /** The setting the sweep changes, and the value it picks (a switch flips). */
  control: { setting: string; value?: string };
  /** Form pieces: interact with the stage, then the readout must match `expect` and not `absent`. */
  form?: { act: (target: Locator, page: Page) => Promise<void>; expect: RegExp; absent?: RegExp };
}

const CASES: Record<string, Case> = {
  "forms/input": {
    control: { setting: "state", value: "error" },
    form: { act: (t) => t.fill("atlas-02"), expect: /^hostname=atlas-02$/m },
  },
  "forms/checkbox": {
    control: { setting: "disabled" },
    form: {
      act: async (t, page) => {
        await t.click();
        await page.locator("[data-sandbox-scene]").getByText("Mail the service owner").click();
      },
      expect: /^notify=chat\nnotify=mail$/m,
      absent: /notify=pager/,
    },
  },
  "forms/switch": {
    control: { setting: "disabled" },
    form: { act: (t) => t.click(), expect: /^maintenance=on$/m },
  },
  "forms/radio": {
    control: { setting: "disabled" },
    form: { act: (t) => t.click(), expect: /^strategy=canary$/m, absent: /strategy=rolling/ },
  },
  "forms/select": {
    control: { setting: "state", value: "error" },
    form: { act: async (t) => void (await t.selectOption("us-east-1")), expect: /^region=us-east-1$/m },
  },
  "forms/range": {
    control: { setting: "disabled" },
    form: {
      act: async (t) => {
        await t.focus();
        await t.press("ArrowRight");
      },
      expect: /^canary_percent=15$/m,
    },
  },
  "forms/field": {
    control: { setting: "state", value: "error" },
    form: { act: (t) => t.locator("input").fill("9443"), expect: /^port=9443$/m },
  },
  "forms/fieldset": {
    control: { setting: "disabled" },
    form: { act: (t) => t.getByText("Copy to a second region").click(), expect: /^offsite=on$/m },
  },
  "forms/input-group": {
    control: { setting: "size", value: "lg" },
    form: { act: (t) => t.locator("input").fill("2000"), expect: /^monthly_cap=2000$/m },
  },
  "forms/calendar": {
    control: { setting: "disabled" },
    form: {
      act: async (t) => {
        const day = t.locator('[aria-selected="true"]');
        await day.focus();
        await day.press("ArrowRight");
        await t.locator(":focus").press("Enter");
      },
      expect: /^freeze_start=2027-01-12$/m,
    },
  },
  "forms/combobox": {
    control: { setting: "multiple" },
    form: {
      act: async (t) => {
        await t.getByRole("combobox").click();
        await t.getByRole("option", { name: "eu-central-1 · Frankfurt" }).click();
      },
      expect: /^region=eu-central-1$/m,
    },
  },
  "forms/date-picker": {
    control: { setting: "disabled" },
    form: {
      act: async (t) => {
        await t.locator("input").fill("21/01/2027");
        await t.locator("input").press("Enter");
      },
      expect: /^window_date=2027-01-21$/m,
    },
  },
  "components/accordion": { control: { setting: "open" } },
  "components/chamfer": { control: { setting: "shape", value: "btn" } },
  "components/chip": { control: { setting: "tone", value: "critical" } },
  "components/dialog": { control: { setting: "size", value: "sm" } },
  "components/glass-panel": { control: { setting: "variant", value: "reading" } },
  "components/notched-panel": { control: { setting: "animate" } },
  "components/popover": { control: { setting: "placement", value: "top-end" } },
  "components/sheen": { control: { setting: "selector", value: ".sheen-target" } },
  "components/terminal": { control: { setting: "wrap" } },
  "components/window": { control: { setting: "frame", value: "inset" } },
};

/** What the setting reads on the live element now: attribute value, "" for a set switch, modifier, or text. */
const readSetting = (target: Locator, s: Setting) =>
  target.evaluate((el, s) => {
    const w = s.writtenAs;
    if (w.kind === "attribute") return s.kind === "switch" ? (el.hasAttribute(w.attr) ? "" : null) : el.getAttribute(w.attr);
    if (w.kind === "modifier") {
      const on = (s.options ?? []).find((o) => o.value && el.classList.contains(`${w.block}--${o.value}`));
      return on ? (s.kind === "switch" ? "" : on.value) : null;
    }
    return ((w.selector ? el.querySelector(w.selector) : el)?.textContent ?? "").trim();
  }, s);

/** Operate the panel control of `s` so it writes `value` (a switch flips). */
async function operate(page: Page, s: Setting, value: string | undefined, before: string | null) {
  const control = page.locator(`[data-sandbox-panel] [data-setting="${s.name}"]`).first();
  if (!(await control.isVisible())) await page.locator(".sandbox__more > summary").click();
  if (s.kind === "switch") return control.setChecked(before === null);
  if (s.kind === "text") return control.fill(value!);
  const label = s.options!.find((o) => o.value === value)!.label;
  if ((s.options ?? []).length <= 4) return control.getByText(label, { exact: true }).click();
  await control.click();
  await control.getByRole("option", { name: label, exact: true }).click();
}

/** The markup the code pane must hold once `s` reads `v`. */
function snippet(s: Setting, v: string | null): string {
  const w = s.writtenAs;
  if (w.kind === "modifier") return `${w.block}--${s.kind === "switch" ? s.options![0].value : v}`;
  if (w.kind === "text") return v!;
  return s.kind === "switch" ? ` ${w.attr}` : `${w.attr}="${v}"`;
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const results: string[] = [];
let failed = 0;

for (const [slug, c] of Object.entries(CASES)) {
  if (ONLY.length && !ONLY.includes(slug)) continue;
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try {
    await page.goto(`${BASE}/docs/${slug}/`);
    await page.waitForFunction(() => !!customElements.get("talos-toggle") && !!document.querySelector("[data-sandbox-code]")?.textContent, null, {
      timeout: 10000,
    });
    const cfg: { settings: Setting[] } = JSON.parse((await page.locator("[data-sandbox-config]").textContent())!);
    const target = page.locator("[data-sandbox] [data-sandbox-target]");
    const tag = await target.evaluate((el) => el.localName);
    if (tag.includes("-")) await page.waitForFunction((t) => !!customElements.get(t), tag);

    const box = await target.boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, `the stage target renders a box: ${JSON.stringify(box)}`);
    assert.equal(new URL(page.url()).search, "", "a fresh page has no settings in its URL");
    const controls = await page.locator("[data-sandbox-panel] [data-setting]").count();
    assert.ok(controls > 0, "the control panel has controls");

    let readout = "";
    if (c.form) {
      const out = page.locator("[data-form-value]");
      assert.notEqual((await out.textContent())?.trim(), "", "the readout is filled on load");
      await c.form.act(target, page);
      await page
        .waitForFunction(
          ([re, flags]) => new RegExp(re, flags).test(document.querySelector("[data-form-value]")?.textContent ?? ""),
          [c.form.expect.source, c.form.expect.flags] as const,
          { timeout: 3000 },
        )
        .catch(() => {});
      readout = (await out.textContent()) ?? "";
      assert.match(readout, c.form.expect, `the readout shows the stage value: ${readout}`);
      if (c.form.absent) assert.doesNotMatch(readout, c.form.absent, `the readout dropped the old value: ${readout}`);
    }

    const s = cfg.settings.find((x) => x.name === c.control.setting);
    assert.ok(s, `setting ${c.control.setting} is in the panel: ${cfg.settings.map((x) => x.name).join(", ")}`);
    const before = await readSetting(target, s);
    await operate(page, s, c.control.value, before);
    const after = await readSetting(target, s);
    const want = s.kind === "switch" ? (before === null ? "" : null) : c.control.value!;
    assert.equal(after, want, `the ${s.name} control writes ${JSON.stringify(want)} (was ${JSON.stringify(before)})`);
    const code = (await page.locator("[data-sandbox-code]").textContent())!;
    const part = snippet(s, after ?? before);
    assert.equal(code.includes(part), after !== null, `the code pane ${after !== null ? "shows" : "drops"} ${part}: ${code}`);

    if (SHOTS && SHOT_PAGES.includes(slug)) {
      mkdirSync(SHOTS, { recursive: true });
      const name = slug.replace("/", "-");
      await page.locator("[data-sandbox-reset]").click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/${name}-1280.png` });
      await page.setViewportSize({ width: 430, height: 932 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/${name}-430.png` });
    }
    assert.deepEqual(errors, [], "no page errors");
    results.push(`ok   ${slug}  ${s.name}=${JSON.stringify(after)}${readout ? `  | ${readout.split("\n").join(" | ")}` : ""}`);
  } catch (e) {
    failed++;
    results.push(`FAIL ${slug}  ${(e as Error).message.split("\n")[0]}${errors.length ? `  errors: ${errors.join("; ")}` : ""}`);
  }
  await page.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(`${results.length - failed}/${results.length} pages pass`);
process.exit(failed ? 1 : 0);
