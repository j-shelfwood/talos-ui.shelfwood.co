/**
 * Browser check of the docs variant matrices (`Variants.astro`) on the input
 * page, against a served build.
 *
 * At 1280 px the one-row States matrix fits its box: every cell and every
 * input ends inside the scroll box, which does not scroll. At 430 px it is a
 * list with no sideways scroll, every state inside the box. The size x state
 * matrix still overflows at 430 px and shows its cue on the side that scrolls.
 *
 * Run: SANDBOX_BASE=http://127.0.0.1:4881 bun test/docs-variants.ts
 */
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4881";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
let failed = 0;

/** Each matrix on the page: its box, whether it scrolls, its cells and inputs, and the cue flag. */
async function measure(width: number) {
  const page = await browser.newPage({ viewport: { width, height: 1000 } });
  await page.goto(`${BASE}/docs/forms/input/`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const out = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".variants")].map((v) => {
      const box = v.querySelector<HTMLElement>(".variants__scroll")!;
      const r = box.getBoundingClientRect();
      const edges = (sel: string) => [...v.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()).map((e) => [e.left, e.right]);
      return {
        left: r.left,
        right: r.right,
        scrolls: box.scrollWidth > box.clientWidth + 1,
        cells: edges("td"),
        inputs: edges("td > input"),
        cue: v.hasAttribute("data-more-end"),
      };
    }),
  );
  await page.close();
  return out;
}

function check(name: string, fn: () => void) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    failed++;
    console.error(`FAIL ${name}\n  ${(e as Error).message.split("\n").join("\n  ")}`);
  }
}

const inside = (m: { left: number; right: number }, edges: number[][]) =>
  edges.filter(([l, r]) => l < m.left - 0.5 || r > m.right + 0.5).map(([l, r]) => `${Math.round(l)}-${Math.round(r)}`);

const wide = await measure(1280);
check("1280: the States matrix does not scroll", () => assert.equal(wide[0].scrolls, false));
check("1280: every States cell ends inside its box", () => assert.deepEqual(inside(wide[0], wide[0].cells), []));
check("1280: no States input is clipped", () => {
  assert.equal(wide[0].inputs.length, 6);
  assert.deepEqual(inside(wide[0], wide[0].inputs), []);
});

const narrow = await measure(430);
check("430: the States matrix is a list with no sideways scroll", () => assert.equal(narrow[0].scrolls, false));
check("430: every state sits inside the box", () => {
  assert.equal(narrow[0].inputs.length, 6);
  assert.deepEqual(inside(narrow[0], narrow[0].inputs), []);
});
check("430: the size x state matrix scrolls and shows its cue", () => {
  assert.equal(narrow[1].scrolls, true);
  assert.equal(narrow[1].cue, true);
});

await browser.close();
console.log(failed ? `docs-variants: ${failed} failed` : "docs-variants: all pass");
process.exit(failed ? 1 : 0);
