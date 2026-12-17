/**
 * Browser sweep of the media and studies workbench pages against a served build.
 *
 * Per page: the stage renders the element, its pictures or recording load (or
 * its data draws), the control panel has controls, one control writes its
 * attribute on the live element, one interaction on the stage lands its event
 * in the page's event log, a form-valued element reaches the "Form value"
 * readout, the element fits the stage at 430 px, and the page logs no error. Screenshots at 1280 and 430 px go to
 * SHOTS for the pages named in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4911 bun test/media.ts
 * (ONLY=picture,crop to run some pages; PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Locator, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4911";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);

interface Case {
  path: string;
  /** True once the pictures, the recording or the data have arrived. */
  loaded: (target: Locator, page: Page) => Promise<boolean>;
  /** A panel control, the value to give it (`true` = switch on), and the attribute value it must write. */
  control: { name: string; value: string | true; attr?: string; expect: string };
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
  picture: {
    path: "media/picture",
    loaded: (t) => t.evaluate((el) => el.hasAttribute("data-loaded")),
    control: { name: "ratio", value: "1", expect: "1" },
    act: async (_t, page) => page.locator("[data-pass-next]").click(),
    event: "talos:load",
  },
  "before-after": {
    path: "media/before-after",
    loaded: (t) => imgsLoaded(t),
    control: { name: "step", value: "5", expect: "5" },
    act: async (t) => {
      await t.locator('[part="handle"]').focus();
      await t.locator('[part="handle"]').press("ArrowRight");
    },
    event: "talos:change",
    readout: /^seam_at=51$/m,
  },
  "picture-viewer": {
    path: "media/picture-viewer",
    loaded: (_t, page) => imgsLoaded(page.locator("[data-sandbox-scene] [data-pass-strip]")),
    control: { name: "max-zoom", value: "6", expect: "6" },
    act: async (t, page) => {
      await page.locator("[data-sandbox-scene] [data-viewer-open]").nth(1).click();
      await page.waitForFunction(() => {
        const img = document.querySelector("[data-sandbox-target]")?.shadowRoot?.querySelector<HTMLImageElement>('[part="image"]');
        return !!img && img.complete && img.naturalWidth > 0;
      });
      await page.keyboard.press("Escape");
    },
    event: 'talos:open  {"index":1}',
  },
  gallery: {
    path: "media/gallery",
    loaded: (t) => imgsLoaded(t),
    control: { name: "min", value: "5rem", expect: "5rem" },
    act: async (t, page) => {
      await t.locator("img").nth(2).click();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Escape");
    },
    event: "talos:select",
  },
  carousel: {
    path: "media/carousel",
    loaded: (t) => imgsLoaded(t),
    control: { name: "loop", value: true, expect: "" },
    act: async (t) => t.locator('[part="next"]').click(),
    event: "talos:change",
  },
  "preview-rail": {
    path: "media/preview-rail",
    loaded: (_t, page) => imgsLoaded(page.locator("[data-sandbox-scene] talos-carousel")),
    control: { name: "thumbs", value: true, expect: "" },
    act: async (t) => t.locator('[part~="tick"]').nth(2).click(),
    event: "talos:select",
  },
  palette: {
    path: "media/palette",
    loaded: (t) => t.evaluate((el: any) => el.colors.length > 0),
    control: { name: "count", value: "3", expect: "3" },
    act: async (t) => t.locator('[part="swatch"]').first().click(),
    event: "talos:select",
  },
  audio: {
    path: "media/audio",
    loaded: (t) => t.evaluate((el: any) => Number.isFinite(el.audio.duration) && el.audio.duration > 3),
    control: { name: "label", value: "Beacon", expect: "Beacon" },
    act: async (t) => t.locator('[part="mute"]').click(),
    event: "talos:change",
  },
  "world-clock": {
    path: "studies/world-clock",
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part~="row"]').length === 5),
    control: { name: "span", value: "12", expect: "12" },
    act: async (t) => {
      await t.locator('[part="scale"]').focus();
      await t.locator('[part="scale"]').press("ArrowRight");
    },
    event: "talos:change",
  },
  "seat-map": {
    path: "studies/seat-map",
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part="seat"]').length === 48),
    control: { name: "pairs", value: true, expect: "" },
    act: async (t) => t.locator('[part="seat"][aria-label="D5"]').click(),
    event: "talos:change",
    readout: /^seats=C4\nseats=C5\nseats=D5$/m,
  },
  journey: {
    path: "studies/journey",
    loaded: (t) => t.evaluate((el) => el.shadowRoot!.querySelectorAll('[part~="stage"]').length === 5),
    control: { name: "progress", value: "0.8", expect: "0.8" },
    act: async (_t, page) => {
      const field = page.locator('[data-sandbox-panel] [data-setting="current"] input');
      await field.fill("4");
      await field.press("Enter");
    },
    event: "talos:band",
  },
  crop: {
    path: "studies/crop",
    loaded: (t) => t.evaluate((el: any) => el.rect !== null),
    control: { name: "min-size", value: "64", expect: "64" },
    act: async (t) => {
      await t.locator('[part="box"]').focus();
      await t.locator('[part="box"]').press("ArrowLeft");
    },
    event: "talos:change",
    readout: /^avatar_crop=\d+ \d+ \d+ \d+$/m,
  },
};

/** Give a panel control its value: check a switch, fill a slider or a text field. */
async function setControl(page: Page, name: string, value: string | true) {
  const control = page.locator(`[data-sandbox-panel] [data-setting="${name}"]`).first();
  if (!(await control.isVisible())) await page.locator(".sandbox__more > summary").click();
  if (value === true) return control.check();
  const tag = await control.evaluate((el) => el.localName);
  const input = tag === "input" ? control : control.locator("input").first();
  await input.fill(value);
  await input.press("Enter");
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
const results: string[] = [];
let failed = 0;

for (const [slug, c] of Object.entries(CASES)) {
  if (ONLY.length && !ONLY.includes(slug)) continue;
  const tag = `talos-${slug}`;
  const errors: string[] = [];
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/pass-0418/.test(m.location().url) && errors.push(m.text()));
  // Chromium aborts a media preload once it has the metadata; that is not a failed load.
  page.on("requestfailed", (r) => {
    const aborted = r.resourceType() === "media" && r.failure()?.errorText === "net::ERR_ABORTED";
    if (!aborted && !/pass-0418/.test(r.url())) errors.push(`request failed: ${r.url()} ${r.failure()?.errorText}`);
  });
  page.on("response", (r) => r.status() >= 400 && !/pass-0418/.test(r.url()) && errors.push(`${r.status()} ${r.url()}`));
  try {
    await page.goto(`${BASE}/docs/${c.path}/`);
    await page.waitForFunction((t) => !!customElements.get(t) && !!document.querySelector("[data-sandbox-code]")?.textContent, tag, { timeout: 10000 });
    const target = page.locator("[data-sandbox] [data-sandbox-target]");
    assert.equal(await target.evaluate((el) => el.localName), tag, "the stage target is the element");
    const scene = page.locator("[data-sandbox-scene]");
    const box = await scene.boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, `the stage renders a box: ${JSON.stringify(box)}`);
    const deadline = Date.now() + 5000;
    while (!(await c.loaded(target, page)) && Date.now() < deadline) await page.waitForTimeout(100);
    assert.ok(await c.loaded(target, page), "the pictures, recording or data have loaded");
    assert.ok((await page.locator("[data-sandbox-panel] [data-setting]").count()) > 0, "the control panel has controls");

    await c.act(target, page);
    const log = page.locator("[data-sandbox-scene] [data-event-log]");
    await page.waitForFunction(
      (ev) => [...document.querySelectorAll("[data-sandbox-scene] [data-event-log] li")].some((li) => li.textContent!.includes(ev)),
      c.event,
      { timeout: 3000 },
    ).catch(() => {});
    const logged = (await log.textContent()) ?? "";
    assert.ok(logged.includes(c.event), `the log shows ${c.event}: ${logged}`);

    let readout = "";
    if (c.readout) {
      const re = c.readout;
      await page.waitForFunction(([s, f]) => new RegExp(s, f).test(document.querySelector("[data-form-value]")?.textContent ?? ""), [re.source, re.flags] as const, { timeout: 3000 }).catch(() => {});
      readout = (await page.locator("[data-form-value]").textContent()) ?? "";
      assert.match(readout, re, `the readout shows the stage value: ${readout}`);
    }

    const attr = c.control.attr ?? c.control.name;
    await setControl(page, c.control.name, c.control.value);
    await page.waitForTimeout(50);
    assert.equal(await target.evaluate((el, a) => el.getAttribute(a), attr), c.control.expect, `the ${c.control.name} control writes ${attr}`);
    assert.ok((await page.locator("[data-sandbox-code]").textContent())!.includes(` ${attr}`), "the code pane follows it");

    await page.setViewportSize({ width: 430, height: 932 });
    await page.waitForTimeout(300);
    const spill = await page.evaluate(() => {
      const scene = document.querySelector("[data-sandbox-scene]")!.getBoundingClientRect();
      // A closed viewer has no box of its own: measure the window it sits in.
      const target = document.querySelector("[data-sandbox] [data-sandbox-target]")!.getBoundingClientRect();
      const t = target.width ? target : document.querySelector("[data-sandbox-scene] > *")!.getBoundingClientRect();
      return Math.max(0, Math.round(t.right - scene.right), Math.round(scene.left - t.left));
    });
    assert.equal(spill, 0, "at 430 px the element fits the stage");
    await page.setViewportSize({ width: 1280, height: 900 });

    if (SHOTS && SHOT_PAGES.includes(slug)) {
      mkdirSync(SHOTS, { recursive: true });
      await page.locator("[data-sandbox-reset]").click();
      await page.waitForTimeout(400);
      await page.locator("[data-sandbox]").screenshot({ path: `${SHOTS}/${slug}-1280.png` });
      await page.setViewportSize({ width: 430, height: 932 });
      await page.waitForTimeout(400);
      await page.locator(".sandbox__stage").screenshot({ path: `${SHOTS}/${slug}-430.png` });
    }
    assert.deepEqual(errors, [], "no page errors");
    results.push(`ok   ${slug}  ${logged.split("\n")[0].slice(0, 90)}${readout ? `  | ${readout.split("\n").join(" ")}` : ""}`);
  } catch (e) {
    failed++;
    results.push(`FAIL ${slug}  ${(e as Error).message.split("\n")[0]}${errors.length ? `  errors: ${errors.join("; ")}` : ""}`);
  }
  await page.close();
}

if (!ONLY.length || ONLY.includes("gallery-log")) {
  // A gallery card's log logs even when no card with a log mounted before it.
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/gallery/`);
    await page.waitForLoadState("load");
    const listening = await page.evaluate(() => (window as any).__talosEventLog === true);
    assert.ok(listening, "the event log listener is registered on page load, before any card mounts");
    const card = page.locator('[data-gcard][aria-label="<talos-carousel>"]:not([hidden])');
    await card.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-gcard][aria-label="<talos-carousel>"]:not([hidden])')?.hasAttribute("data-mounted"));
    await card.locator("talos-carousel").locator('[part="next"]').click();
    await page.waitForTimeout(200);
    const line = (await card.locator("[data-event-log] li").first().textContent()) ?? "";
    assert.ok(line.includes("talos:change"), `the carousel card's log shows talos:change: ${line}`);
    results.push(`ok   gallery-log  ${line}`);
  } catch (e) {
    failed++;
    results.push(`FAIL gallery-log  ${(e as Error).message.split("\n")[0]}`);
  }
  await page.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(`${results.length - failed}/${results.length} pages pass`);
process.exit(failed ? 1 : 0);
