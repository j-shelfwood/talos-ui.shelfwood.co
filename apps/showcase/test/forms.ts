/**
 * Browser sweep of the form element workbench pages against a served build.
 *
 * Per page: the target element is defined and rendered, the control panel has
 * controls, one control writes its attribute on the live element, a value
 * typed or clicked on the stage appears in the "Form value" readout (what
 * `new FormData(form)` submits), and the page logs no error. Screenshots at
 * 1280 and 430 px go to SHOTS for the pages named in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4881 bun test/forms.ts
 * (ONLY=number-field,rating to run some pages; PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Locator, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4881";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);

interface Case {
  /** The `switch` control the sweep turns on, and the attribute it must write. */
  toggle: string;
  /** Interact with the live element on the stage. */
  act: (target: Locator, page: Page) => Promise<void>;
  /** A line the readout shows afterwards. */
  expect: RegExp;
}

const CASES: Record<string, Case> = {
  "number-field": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").focus();
      await t.locator("input").press("ArrowUp");
    },
    expect: /^replicas=4$/m,
  },
  "money-input": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").focus();
      await t.locator("input").press("ArrowUp");
    },
    expect: /^monthly_cap=1251$/m,
  },
  "phone-number": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").fill("020 794 6000");
      await t.locator("input").press("Enter");
    },
    expect: /^oncall_phone=\+31207946000$/m,
  },
  "password-field": {
    toggle: "strength",
    act: async (t) => {
      await t.locator("input").fill("Correct-Horse-9");
    },
    expect: /^password=Correct-Horse-9$/m,
  },
  "one-time-code": {
    toggle: "disabled",
    act: async (t, page) => {
      await t.locator("input").first().click();
      await page.keyboard.type("482913");
    },
    expect: /^code=482913$/m,
  },
  "tag-input": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="input"]').fill("sev1");
      await t.locator('[part="input"]').press("Enter");
    },
    expect: /^labels=database\nlabels=eu-west\nlabels=sev1$/m,
  },
  "edit-in-place": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="display"]').click();
      await t.locator('[part="input"]').fill("Patch Tuesday");
      await t.locator('[part="input"]').press("Enter");
    },
    expect: /^title=Patch Tuesday$/m,
  },
  "number-pad": {
    toggle: "disabled",
    act: async (t) => {
      await t.getByRole("button", { name: "7", exact: true }).click();
    },
    expect: /^affected_hosts=127$/m,
  },
  "range-slider": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="low"]').focus();
      await t.locator('[part~="low"]').press("ArrowRight");
    },
    expect: /^replicas=3\nreplicas=8$/m,
  },
  rating: {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="marks"]').focus();
      await t.locator('[part="marks"]').press("ArrowRight");
    },
    expect: /^runbook_score=4$/m,
  },
  "color-picker": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="hex"]').fill("#E4572E");
      await t.locator('[part="hex"]').press("Enter");
    },
    expect: /^accent=#e4572e$/m,
  },
  "file-upload": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('input[type="file"]').setInputFiles({ name: "replica-lag.log", mimeType: "text/plain", buffer: Buffer.from("lag 9s\n") });
    },
    expect: /^attachments=File\(replica-lag\.log, 7 bytes\)$/m,
  },
  "signature-pad": {
    toggle: "disabled",
    act: async (t, page) => {
      const box = (await t.locator('[part="canvas"]').boundingBox())!;
      await page.mouse.move(box.x + 20, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, box.y + 15, { steps: 8 });
      await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2, { steps: 8 });
      await page.mouse.up();
    },
    expect: /^signature=data:image\/png;base64,/m,
  },
  "time-picker": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="hour"]').focus();
      await t.locator('[part~="hour"]').press("ArrowUp");
    },
    expect: /^start=03:00$/m,
  },
  "wheel-picker": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="wheel"]').focus();
      await t.locator('[part="wheel"]').press("ArrowDown");
    },
    expect: /^duration=75$/m,
  },
  "arc-picker": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="dial"]').focus();
      await t.locator('[part="dial"]').press("ArrowRight");
    },
    expect: /^cpu_limit=70$/m,
  },
  "expanding-picker": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="header"]').nth(2).click();
      await t.locator('[part~="choose"]').nth(2).click();
    },
    expect: /^strategy=canary$/m,
  },
};

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const results: string[] = [];
let failed = 0;

for (const [slug, c] of Object.entries(CASES)) {
  if (ONLY.length && !ONLY.includes(slug)) continue;
  const tag = `talos-${slug}`;
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try {
    await page.goto(`${BASE}/sandbox/forms/${slug}/`);
    await page.waitForFunction((t) => !!customElements.get(t) && !!document.querySelector("[data-sandbox-code]")?.textContent, tag, { timeout: 10000 });
    const target = page.locator(`[data-sandbox] [data-sandbox-target]`);
    const readout = page.locator("[data-form-value]");

    assert.equal(await target.evaluate((el) => el.localName), tag, "the stage target is the element");
    const box = await target.boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, `the element renders a box: ${JSON.stringify(box)}`);
    const controls = await page.locator("[data-sandbox-panel] [data-setting]").count();
    assert.ok(controls > 0, "the control panel has controls");
    assert.notEqual((await readout.textContent())?.trim(), "", "the readout is filled on load");

    await c.act(target, page);
    await page.waitForFunction(
      ([re, flags]) => new RegExp(re, flags).test(document.querySelector("[data-form-value]")?.textContent ?? ""),
      [c.expect.source, c.expect.flags] as const,
      { timeout: 3000 },
    ).catch(() => {});
    const after = (await readout.textContent()) ?? "";
    assert.match(after, c.expect, `the readout shows the stage value: ${after}`);

    const toggle = page.locator(`[data-sandbox-panel] [data-setting="${c.toggle}"]`);
    if (!(await toggle.isVisible())) await page.locator(".sandbox__more > summary").click();
    const was = await target.evaluate((el, a) => el.hasAttribute(a), c.toggle);
    await toggle.setChecked(!was);
    assert.equal(await target.evaluate((el, a) => el.hasAttribute(a), c.toggle), !was, `the ${c.toggle} switch writes its attribute`);
    assert.equal((await page.locator("[data-sandbox-code]").textContent())!.includes(` ${c.toggle}`), !was, "the code pane follows it");
    if (c.toggle === "disabled") {
      await page.waitForTimeout(100);
      assert.doesNotMatch((await readout.textContent()) ?? "", c.expect, "a disabled control submits nothing");
    }

    if (SHOTS && SHOT_PAGES.includes(slug)) {
      mkdirSync(SHOTS, { recursive: true });
      await toggle.setChecked(was);
      await page.locator("[data-sandbox]").screenshot({ path: `${SHOTS}/${slug}-1280.png` });
      await page.setViewportSize({ width: 430, height: 932 });
      await page.waitForTimeout(150);
      await page.locator(".sandbox__stage").screenshot({ path: `${SHOTS}/${slug}-430.png` });
    }
    assert.deepEqual(errors, [], "no page errors");
    results.push(`ok   ${slug}  ${after.split("\n").join(" | ")}`);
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
