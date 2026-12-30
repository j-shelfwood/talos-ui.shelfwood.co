/**
 * Browser sweep of the form element sandboxes: per page the element renders, a
 * value typed or clicked on the stage appears in the "Form value" readout (what
 * `new FormData(form)` submits), one switch writes its attribute, and a
 * disabled element submits nothing.
 *
 * Run: bun run build && bun run test:forms
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Locator, Page } from "playwright-core";
import { assertRendered, changeSetting, openStage, sweep, waitForText } from "../support/sandbox-probe";

interface Case {
  /** The switch the sweep flips. */
  toggle: string;
  /** Interact with the live element on the stage. */
  act: (target: Locator, page: Page) => Promise<void>;
  /** A line the readout shows afterwards. */
  expect: RegExp;
}

const CASES: Record<string, Case> = {
  "/sandbox/forms/number-field/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").focus();
      await t.locator("input").press("ArrowUp");
    },
    expect: /^replicas=4$/m,
  },
  "/sandbox/forms/money-input/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").focus();
      await t.locator("input").press("ArrowUp");
    },
    expect: /^monthly_cap=1251$/m,
  },
  "/sandbox/forms/phone-number/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator("input").fill("020 794 6000");
      await t.locator("input").press("Enter");
    },
    expect: /^oncall_phone=\+31207946000$/m,
  },
  "/sandbox/forms/password-field/": {
    toggle: "strength",
    act: async (t) => {
      await t.locator("input").fill("Correct-Horse-9");
    },
    expect: /^password=Correct-Horse-9$/m,
  },
  "/sandbox/forms/one-time-code/": {
    toggle: "disabled",
    act: async (t, page) => {
      await t.locator("input").first().click();
      await page.keyboard.type("482913");
    },
    expect: /^code=482913$/m,
  },
  "/sandbox/forms/tag-input/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="input"]').fill("sev1");
      await t.locator('[part="input"]').press("Enter");
    },
    expect: /^labels=database\nlabels=eu-west\nlabels=sev1$/m,
  },
  "/sandbox/forms/edit-in-place/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="display"]').click();
      await t.locator('[part="input"]').fill("Patch Tuesday");
      await t.locator('[part="input"]').press("Enter");
    },
    expect: /^title=Patch Tuesday$/m,
  },
  "/sandbox/forms/number-pad/": {
    toggle: "disabled",
    act: async (t) => {
      await t.getByRole("button", { name: "7", exact: true }).click();
    },
    expect: /^affected_hosts=127$/m,
  },
  "/sandbox/forms/range-slider/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="low"]').focus();
      await t.locator('[part~="low"]').press("ArrowRight");
    },
    expect: /^replicas=3\nreplicas=8$/m,
  },
  "/sandbox/forms/rating/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="marks"]').focus();
      await t.locator('[part="marks"]').press("ArrowRight");
    },
    expect: /^runbook_score=4$/m,
  },
  "/sandbox/forms/color-picker/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="hex"]').fill("#E4572E");
      await t.locator('[part="hex"]').press("Enter");
    },
    expect: /^accent=#e4572e$/m,
  },
  "/sandbox/forms/file-upload/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('input[type="file"]').setInputFiles({ name: "replica-lag.log", mimeType: "text/plain", buffer: Buffer.from("lag 9s\n") });
    },
    expect: /^attachments=File\(replica-lag\.log, 7 bytes\)$/m,
  },
  "/sandbox/forms/signature-pad/": {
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
  "/sandbox/forms/time-picker/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="hour"]').focus();
      await t.locator('[part~="hour"]').press("ArrowUp");
    },
    expect: /^start=03:00$/m,
  },
  "/sandbox/forms/wheel-picker/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="wheel"]').focus();
      await t.locator('[part="wheel"]').press("ArrowDown");
    },
    expect: /^duration=75$/m,
  },
  "/sandbox/forms/arc-picker/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part="dial"]').focus();
      await t.locator('[part="dial"]').press("ArrowRight");
    },
    expect: /^cpu_limit=70$/m,
  },
  "/sandbox/forms/expanding-picker/": {
    toggle: "disabled",
    act: async (t) => {
      await t.locator('[part~="header"]').nth(2).click();
      await t.locator('[part~="choose"]').nth(2).click();
    },
    expect: /^strategy=canary$/m,
  },
};

await sweep(Object.keys(CASES), async (page, path) => {
  const c = CASES[path];
  const stage = await openStage(page, path);
  const tag = path.replace("/sandbox/forms/", "talos-").slice(0, -1);
  assert.equal(await stage.target.evaluate((el) => el.localName), tag, "the stage target is the element");
  await assertRendered(stage.target);
  const readout = page.locator("[data-form-value]");
  await waitForText(readout, /\S/);

  await c.act(stage.target, page);
  const submitted = await waitForText(readout, c.expect);

  const changed = await changeSetting(stage, c.toggle);
  if (c.toggle === "disabled") {
    await page.waitForTimeout(100);
    assert.doesNotMatch((await readout.textContent()) ?? "", c.expect, "a disabled control submits nothing");
  }
  return `${changed}  ${submitted.split("\n").join(" | ")}`;
});
