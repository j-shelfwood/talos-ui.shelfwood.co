/**
 * Browser sweep of the sandboxes of the CSS form pieces, the pickers and the
 * components chapter: per page the stage target renders and one named control
 * writes its attribute, modifier class or text. Form pieces also take a value
 * on the stage and the "Form value" readout (what `new FormData(form)`
 * submits) shows it.
 *
 * Run: bun run build && bun run test:workbench
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Locator, Page } from "playwright-core";
import { assertRendered, changeSetting, openStage, sweep, waitForText } from "../support/sandbox-probe";

interface Case {
  /** The setting the sweep changes, and the value it picks (a switch flips). */
  control: { setting: string; value?: string };
  /** Form pieces: interact with the stage, then the readout must match `expect` and not `absent`. */
  form?: { act: (target: Locator, page: Page) => Promise<void>; expect: RegExp; absent?: RegExp };
}

const CASES: Record<string, Case> = {
  "/sandbox/forms/input/": {
    control: { setting: "state", value: "error" },
    form: { act: (t) => t.fill("atlas-02"), expect: /^hostname=atlas-02$/m },
  },
  "/sandbox/forms/checkbox/": {
    control: { setting: "disabled" },
    form: {
      act: (t) => t.click(),
      expect: /^notify=pager$/m,
    },
  },
  "/sandbox/forms/switch/": {
    control: { setting: "disabled" },
    form: { act: (t) => t.click(), expect: /^maintenance=on$/m },
  },
  "/sandbox/forms/radio/": {
    control: { setting: "disabled" },
    form: { act: (t) => t.click(), expect: /^strategy=canary$/m, absent: /strategy=rolling/ },
  },
  "/sandbox/forms/select/": {
    control: { setting: "state", value: "error" },
    form: { act: async (t) => void (await t.selectOption("us-east-1")), expect: /^region=us-east-1$/m },
  },
  "/sandbox/forms/range/": {
    control: { setting: "disabled" },
    form: {
      act: async (t) => {
        await t.focus();
        await t.press("ArrowRight");
      },
      expect: /^canary_percent=15$/m,
    },
  },
  "/sandbox/forms/field/": {
    control: { setting: "state", value: "error" },
    form: { act: (t) => t.locator("input").fill("9443"), expect: /^port=9443$/m },
  },
  "/sandbox/forms/fieldset/": {
    control: { setting: "disabled" },
    form: { act: (t) => t.getByText("Copy to a second region").click(), expect: /^offsite=on$/m },
  },
  "/sandbox/forms/input-group/": {
    control: { setting: "size", value: "lg" },
    form: { act: (t) => t.locator("input").fill("2000"), expect: /^monthly_cap=2000$/m },
  },
  "/sandbox/forms/calendar/": {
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
  "/sandbox/forms/combobox/": {
    control: { setting: "multiple" },
    form: {
      act: async (t) => {
        await t.getByRole("combobox").click();
        await t.getByRole("option", { name: "eu-central-1 · Frankfurt" }).click();
      },
      expect: /^region=eu-central-1$/m,
    },
  },
  "/sandbox/forms/date-picker/": {
    control: { setting: "disabled" },
    form: {
      act: async (t) => {
        await t.locator("input").fill("21/01/2027");
        await t.locator("input").press("Enter");
      },
      expect: /^window_date=2027-01-21$/m,
    },
  },
  "/sandbox/components/accordion/": { control: { setting: "open" } },
  "/sandbox/components/chamfer/": { control: { setting: "shape", value: "btn" } },
  "/sandbox/components/chip/": { control: { setting: "tone", value: "critical" } },
  "/sandbox/components/dialog/": { control: { setting: "size", value: "sm" } },
  "/sandbox/components/glass-panel/": { control: { setting: "variant", value: "reading" } },
  "/sandbox/components/notched-panel/": { control: { setting: "animate" } },
  "/sandbox/components/popover/": { control: { setting: "placement", value: "top-end" } },
  "/sandbox/components/sheen/": { control: { setting: "selector", value: ".sheen-target" } },
  "/sandbox/components/terminal/": { control: { setting: "wrap" } },
  "/sandbox/components/window/": { control: { setting: "frame", value: "inset" } },
};

await sweep(Object.keys(CASES), async (page, path) => {
  const { control, form } = CASES[path];
  const stage = await openStage(page, path);
  await assertRendered(stage.target);
  let submitted = "";
  if (form) {
    const readout = page.locator("[data-form-value]");
    await waitForText(readout, /\S/);
    await form.act(stage.target, page);
    submitted = await waitForText(readout, form.expect);
    if (form.absent) assert.doesNotMatch(submitted, form.absent, `the readout dropped the old value: ${submitted}`);
  }
  const changed = await changeSetting(stage, control.setting, control.value);
  return `${changed}  ${submitted.split("\n").join(" | ")}`;
});
