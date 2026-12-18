/**
 * Lane check for the chart workbench pages: per page, the stage chart and every
 * Variants instance draw SVG shapes, the control panel has controls, the label
 * text control and a slider write their attributes, and no page error fires.
 * Variants instances get their data through `props` (Variants.astro `data-props`).
 * SHOTS=dir writes 1280 and 430 px screenshots of the pages named in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:<port> bun test/charts-sweep.ts
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4917";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);
const PAGES = (process.env.PAGES ??
  "chart,stat-chart,multiples,horizon,bars,waterfall,share,treemap,sunburst,rings,ribbon,slope,scatter,swarm,ridge").split(",");

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });

/**
 * Painted marks under each matching element, through nested shadow roots: SVG
 * shapes with geometry, plus the HTML bars, tiles and split-bar parts of bars,
 * waterfall, treemap and share. A closed stat chart is a number, so it counts 1 when it shows digits.
 */
const shapes = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const out: number[] = [];
    for (const host of document.querySelectorAll(sel)) {
      let n = 0;
      const walk = (root: Element | ShadowRoot) => {
        for (const el of root.querySelectorAll("*")) {
          if (el instanceof SVGGeometryElement) {
            const b = (el as SVGGraphicsElement).getBBox();
            if (b.width > 0 || b.height > 0) n++;
          }
          const part = el.getAttribute("part") ?? "";
          if (el instanceof HTMLElement && /\b(bar|tile|part)\b/.test(part)) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) n++;
          }
          if (el.shadowRoot) walk(el.shadowRoot);
        }
      };
      if (host.shadowRoot) walk(host.shadowRoot);
      walk(host);
      if (!n && host.localName === "talos-stat-chart" && !host.hasAttribute("open") && /\d/.test(host.shadowRoot?.textContent ?? "")) n = 1;
      out.push(n);
    }
    return out;
  }, selector);

const failures: string[] = [];
const rows: string[] = [];
for (const name of PAGES) {
  const path = `/sandbox/charts/${name}/`;
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try {
    const res = await page.goto(BASE + path);
    assert.equal(res?.status(), 200, `${path} status`);
    await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
    await page.waitForTimeout(400);
    const tag = await page.locator("[data-sandbox-target]").evaluate((e) => e.localName);
    if (tag === "talos-stat-chart") {
      await page.locator("[data-sandbox-target]").evaluate((e: any) => (e.open = true));
      await page.waitForTimeout(600);
    }
    const [stage] = await shapes(page, "[data-sandbox-target]");
    assert.ok(stage > 0, `${path} stage chart draws no marks`);
    const spill = await page.locator("[data-sandbox-target]").evaluate((e) => {
      const box = e.closest("section")!.getBoundingClientRect();
      const r = e.getBoundingClientRect();
      const inner = e.shadowRoot ? Math.max(...[...e.shadowRoot.querySelectorAll("*")].map((c) => c.getBoundingClientRect().right)) : r.right;
      return Math.round(Math.max(r.right, inner) - box.right);
    });
    assert.ok(spill <= 1, `${path} stage chart spills ${spill}px past its window`);
    const docs = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    docs.on("pageerror", (e) => errors.push(e.message));
    await docs.goto(`${BASE}/docs/charts/${name}/`);
    await docs.waitForFunction((t) => !!customElements.get(t) && !!document.querySelector(`.variants ${t}`), tag);
    await docs.waitForTimeout(800);
    const variants = await shapes(docs, `.variants ${tag}`);
    await docs.close();
    assert.ok(variants.length > 0, `${path} has no Variants instances`);
    assert.ok(variants.every((n) => n > 0), `${path} a Variants instance draws nothing: ${variants.join(",")}`);
    const controls = await page.locator(".sandbox__panel [data-setting]").count();
    assert.ok(controls > 0, `${path} empty control panel`);

    await page.locator('.sandbox__panel input[type="text"][data-setting="label"]').fill("probe caption");
    assert.equal(await page.locator("[data-sandbox-target]").getAttribute("label"), "probe caption", `${path} label control`);
    assert.match((await page.locator("[data-sandbox-code]").textContent()) ?? "", /label="probe caption"/, `${path} code pane`);

    const slider = page.locator('.sandbox__controls input[type="range"][data-setting]').first();
    let sliderNote = "no slider";
    if (await slider.count()) {
      const [attr, min, max, step] = await slider.evaluate((i: HTMLInputElement) => [i.dataset.setting!, i.min, i.max, i.step]);
      const v = String(Math.round((Number(min) + (Number(max) - Number(min)) * 0.6) / Number(step)) * Number(step));
      const visible = await slider.isVisible();
      if (!visible) await page.locator(".sandbox__more > summary").click();
      await slider.fill(v);
      const got = await page.locator("[data-sandbox-target]").getAttribute(attr);
      assert.equal(Number(got), Number(v), `${path} slider ${attr}`);
      sliderNote = `${attr}=${got}`;
      const [after] = await shapes(page, "[data-sandbox-target]");
      assert.ok(after > 0, `${path} stage draws nothing after ${attr}=${got}`);
    }
    assert.deepEqual(errors, [], `${path} page errors`);
    rows.push(`${name.padEnd(11)} stage=${stage} variants=[${variants.join(",")}] controls=${controls} label✓ ${sliderNote}`);
  } catch (e) {
    failures.push((e as Error).message);
    rows.push(`${name.padEnd(11)} FAIL ${(e as Error).message.split("\n")[0]}`);
  }
  await page.close();
}

if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const name of SHOT_PAGES) {
    for (const width of [1280, 430]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`${BASE}/docs/charts/${name}/`);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${SHOTS}/${name}-${width}.png` });
      await page.locator(".variants").first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/${name}-${width}-variants.png` });
      await page.close();
    }
  }
}
await browser.close();
console.log(rows.join("\n"));
console.log(failures.length ? `${failures.length} failing` : `all ${PAGES.length} pages pass`);
process.exit(failures.length ? 1 : 0);
