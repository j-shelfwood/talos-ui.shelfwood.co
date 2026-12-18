/**
 * Browser check of `/showcase/` against a served build: the two live-window
 * trends (`#b-trend` fleet power draw, `#c-trend` plane mean SOC) draw a line,
 * not a single dot, after 6 s at every width; each console rail brand reads as
 * one id ("SYS://PLANE-00").
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:<port> bun test/showcase.ts
 */
import { chromium } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4931";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const fails: string[] = [];
const check = (ok: boolean, msg: string) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) fails.push(msg); };

for (const [width, height] of [[430, 932], [1280, 800], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${BASE}/showcase/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(6000);
  const r = await page.evaluate(() => {
    const points = (id: string) => {
      const line = document.getElementById(id)?.shadowRoot?.querySelector("polyline.line");
      return (line?.getAttribute("points") ?? "").trim().split(/\s+/).filter(Boolean).length;
    };
    return {
      b: points("b-trend"),
      c: points("c-trend"),
      // The live id (`#c-plane-id`) sits flush against its prefix text.
      gaps: [...document.querySelectorAll<HTMLElement>(".console-rail__brand span[id]")].map((id) => {
        const range = document.createRange();
        range.selectNodeContents(id.previousSibling!);
        return { text: id.parentElement!.innerText.trim(), gap: id.getBoundingClientRect().left - range.getBoundingClientRect().right };
      }),
    };
  });
  check(r.b > 2 && r.c > 2, `${width}: live-window trends drew lines after 6 s (#b-trend ${r.b} points, #c-trend ${r.c})`);
  const split = r.gaps.filter((g) => Math.abs(g.gap) > 1);
  check(r.gaps.length >= 3 && split.length === 0, `${width}: ${r.gaps.length} rail ids flush with their prefix (${r.gaps.map((g) => `${g.text} ${g.gap.toFixed(1)}px`).join(", ")})`);
  check(errors.length === 0, `${width}: no page errors (${errors.join(" | ")})`);
  await ctx.close();
}

await browser.close();
console.log(fails.length ? `\n${fails.length} failing` : "\nall passed");
process.exit(fails.length ? 1 : 0);
