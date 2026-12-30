/**
 * Browser sweep of the chart sandboxes: per page, the stage chart and every
 * Variants instance on its docs page draw SVG shapes, the chart stays inside
 * its window, and the label text control and the first slider write their
 * attributes. Variants instances get their data through `props`
 * (Variants.astro `data-props`).
 *
 * Run: bun run build && bun run test:charts
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { assertRendered, changeSetting, openPage, openStage, sweep } from "../support/sandbox-probe";

const CHARTS = [
  "chart", "stat-chart", "multiples", "horizon", "bars", "waterfall", "share", "treemap",
  "sunburst", "rings", "ribbon", "slope", "scatter", "swarm", "ridge",
];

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

/** How far the chart, its shadow content included, reaches past the right edge of its window. */
const spill = (page: Page) =>
  page.locator("[data-sandbox-target]").evaluate((e) => {
    const box = e.closest("section")!.getBoundingClientRect();
    const parts = [e, ...(e.shadowRoot?.querySelectorAll("*") ?? [])];
    return Math.round(Math.max(...parts.map((p) => p.getBoundingClientRect().right)) - box.right);
  });

/** A value at 60% of the first slider's range, on its step. */
const sliderTarget = (page: Page) =>
  page.locator('.sandbox__controls input[type="range"][data-setting]').first().evaluate((i: HTMLInputElement) => {
    const [min, max, step] = [i.min, i.max, i.step].map(Number);
    return { name: i.dataset.setting!, value: String(Math.round((min + (max - min) * 0.6) / step) * step) };
  });

await sweep(CHARTS.map((name) => `/sandbox/charts/${name}/`), async (page, path) => {
  const stage = await openStage(page, path);
  await assertRendered(stage.target);
  await page.waitForTimeout(400);
  const tag = await stage.target.evaluate((e) => e.localName);
  if (tag === "talos-stat-chart") {
    await stage.target.evaluate((e: any) => (e.open = true));
    await page.waitForTimeout(600);
  }
  const [marks] = await shapes(page, "[data-sandbox-target]");
  assert.ok(marks > 0, "the stage chart draws marks");
  const past = await spill(page);
  assert.ok(past <= 1, `the stage chart spills ${past}px past its window`);

  const docs = await openPage(page.context(), path.replace("/sandbox/", "/docs/"));
  await docs.waitForTimeout(800);
  const variants = await shapes(docs, `.variants ${tag}`);
  await docs.close();
  assert.ok(variants.length > 0, "the docs page has Variants instances");
  assert.ok(variants.every((n) => n > 0), `every Variants instance draws: ${variants.join(",")}`);

  const label = await changeSetting(stage, "label", "probe caption");
  const slider = await sliderTarget(page);
  const slid = await changeSetting(stage, slider.name, slider.value);
  const [after] = await shapes(page, "[data-sandbox-target]");
  assert.ok(after > 0, `the stage chart still draws after ${slid}`);
  return `stage=${marks} variants=[${variants.join(",")}] ${label} ${slid}`;
});
