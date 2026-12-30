/**
 * Browser sweep of the media and studies sandboxes: per page the element's
 * pictures or recording load (or its data draws), one interaction on the stage
 * lands its event in the event log, a form-valued element reaches the "Form
 * value" readout, one control writes its attribute, and the element fits the
 * stage at 430 px.
 *
 * Run: bun run build && bun run test:media
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Locator, Page } from "playwright-core";
import { assertRendered, changeSetting, openStage, sweep, waitForText } from "../support/sandbox-probe";

interface Case {
  /** True once the pictures, the recording or the data have arrived. */
  loaded: (target: Locator, page: Page) => Promise<boolean>;
  /** The setting the sweep changes, and the value it gives it (a switch flips). */
  control: { name: string; value?: string };
  /** Interact with the stage; `event` must then show in the event log. */
  act: (target: Locator, page: Page) => Promise<void>;
  event: string;
  /** For a form-valued element: a line the "Form value" readout shows afterwards. */
  readout?: RegExp;
}

const imgsLoaded = (scope: Locator) =>
  scope.evaluate((el) => {
    const imgs = [...el.querySelectorAll("img")];
    return imgs.length > 0 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  });

const CASES: Record<string, Case> = {
  "/sandbox/media/picture/": {
    loaded: (t) => t.evaluate((el) => el.hasAttribute("data-loaded")),
    control: { name: "ratio", value: "1" },
    act: async (_t, page) => page.locator("[data-pass-next]").click(),
    event: "talos:load",
  },
  "/sandbox/media/before-after/": {
    loaded: (t) => imgsLoaded(t),
    control: { name: "step", value: "5" },
    act: async (t) => {
      await t.locator('[part="handle"]').focus();
      await t.locator('[part="handle"]').press("ArrowRight");
    },
    event: "talos:change",
    readout: /^seam_at=51$/m,
  },
  "/sandbox/media/picture-viewer/": {
    loaded: (_t, page) => imgsLoaded(page.locator("[data-sandbox-scene] [data-pass-strip]")),
    control: { name: "max-zoom", value: "6" },
    act: async (_t, page) => {
      await page.locator("[data-sandbox-scene] [data-viewer-open]").nth(1).click();
      await page.waitForFunction(() => {
        const img = document.querySelector("[data-sandbox-target]")?.shadowRoot?.querySelector<HTMLImageElement>('[part="image"]');
        return !!img && img.complete && img.naturalWidth > 0;
      });
      await page.keyboard.press("Escape");
    },
    event: 'talos:open  {"index":1}',
  },
  "/sandbox/media/gallery/": {
    loaded: (t) => imgsLoaded(t),
    control: { name: "min", value: "5rem" },
    act: async (t, page) => {
      await t.locator("img").nth(2).click();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Escape");
    },
    event: "talos:select",
  },
  "/sandbox/media/carousel/": {
    loaded: (t) => imgsLoaded(t),
    control: { name: "loop" },
    act: async (t) => t.locator('[part="next"]').click(),
    event: "talos:change",
  },
  "/sandbox/media/preview-rail/": {
    loaded: (_t, page) => imgsLoaded(page.locator("[data-sandbox-scene] talos-carousel")),
    control: { name: "thumbs" },
    act: async (t) => t.locator('[part~="tick"]').nth(2).click(),
    event: "talos:select",
  },
  "/sandbox/media/palette/": {
    loaded: (t) => t.evaluate((el: any) => el.colors.length > 0),
    control: { name: "count", value: "3" },
    act: async (t) => t.locator('[part="swatch"]').first().click(),
    event: "talos:select",
  },
  "/sandbox/media/audio/": {
    loaded: (t) => t.evaluate((el: any) => Number.isFinite(el.audio.duration) && el.audio.duration > 3),
    control: { name: "label", value: "Beacon" },
    act: async (t) => t.locator('[part="mute"]').click(),
    event: "talos:change",
  },
  "/sandbox/studies/world-clock/": {
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part~="row"]').length === 5),
    control: { name: "span", value: "12" },
    act: async (t) => {
      await t.locator('[part="scale"]').focus();
      await t.locator('[part="scale"]').press("ArrowRight");
    },
    event: "talos:change",
  },
  "/sandbox/studies/seat-map/": {
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part="seat"]').length === 48),
    control: { name: "pairs" },
    act: async (t) => t.locator('[part="seat"][aria-label="D5"]').click(),
    event: "talos:change",
    readout: /^seats=C4\nseats=C5\nseats=D5$/m,
  },
  "/sandbox/studies/journey/": {
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part~="stage"]').length === 5),
    control: { name: "progress", value: "0.8" },
    act: async (_t, page) => {
      const field = page.locator('[data-sandbox-panel] [data-setting="current"] input');
      await field.fill("4");
      await field.press("Enter");
    },
    event: "talos:band",
  },
  "/sandbox/studies/crop/": {
    loaded: (t) => t.evaluate((el: any) => el.rect !== null),
    control: { name: "min-size", value: "64" },
    act: async (t) => {
      await t.locator('[part="box"]').focus();
      await t.locator('[part="box"]').press("ArrowLeft");
    },
    event: "talos:change",
    readout: /^avatar_crop=\d+ \d+ \d+ \d+$/m,
  },
};

/** How far the element reaches past either side of the stage. */
const spill = (page: Page) =>
  page.evaluate(() => {
    const scene = document.querySelector("[data-sandbox-scene]")!.getBoundingClientRect();
    // A closed viewer has no box of its own: measure the window it sits in.
    const target = document.querySelector("[data-sandbox-target]")!.getBoundingClientRect();
    const t = target.width ? target : document.querySelector("[data-sandbox-scene] > *")!.getBoundingClientRect();
    return Math.max(0, Math.round(t.right - scene.right), Math.round(scene.left - t.left));
  });

await sweep(Object.keys(CASES), async (page, path) => {
  const c = CASES[path];
  const stage = await openStage(page, path);
  const tag = path.replace(/^\/sandbox\/\w+\//, "talos-").slice(0, -1);
  assert.equal(await stage.target.evaluate((el) => el.localName), tag, "the stage target is the element");
  await assertRendered(page.locator("[data-sandbox-scene]"));
  const deadline = Date.now() + 5000;
  while (!(await c.loaded(stage.target, page)) && Date.now() < deadline) await page.waitForTimeout(100);
  assert.ok(await c.loaded(stage.target, page), "the pictures, recording or data have loaded");

  await c.act(stage.target, page);
  const notes = [(await waitForText(page.locator("[data-sandbox-scene] [data-event-log]"), c.event)).slice(0, 90)];
  if (c.readout) notes.push(await waitForText(page.locator("[data-form-value]"), c.readout));
  notes.push(await changeSetting(stage, c.control.name, c.control.value));

  await page.setViewportSize({ width: 430, height: 932 });
  await page.waitForTimeout(300);
  assert.equal(await spill(page), 0, "at 430 px the element fits the stage");
  return notes.join(" | ").replaceAll("\n", " ");
});
