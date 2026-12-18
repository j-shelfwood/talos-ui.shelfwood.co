/**
 * Browser check of the landing page (`/`), the scroll-driven fly-through,
 * against a served build:
 * - every node the page script injects (sparkline paths, dot-matrix dots,
 *   stars, ruler ticks, progress ticks, mesh legend cells, strip units) takes
 *   its styles, which Astro's scoping would otherwise withhold from it;
 * - with motion on at 1920x1080, a wheel scroll that stops between two scenes
 *   settles on one scene at full opacity;
 * - at 430 and 600 px every orbital node label of scene 4 lies inside the scene and
 *   the viewport;
 * - no console cell's content spills past the cell (1280, 1920);
 * - scene 2's Flux window panel ends at its last row and its values share one
 *   right edge;
 * - at 430 the scene-tick rail draws over no panel value; at 1280 the scene-1
 *   core-load plot stays clear of its % budget readout;
 * - Tab, with and without motion, only stops in the current, fully opaque
 *   scene; the scroll cue shows on scene 0 only.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:<port> bun test/landing.ts
 */
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4931";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const fails: string[] = [];
const check = (ok: boolean, msg: string) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) fails.push(msg); };

async function open(width: number, height: number, motion: "reduce" | "no-preference") {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: motion });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200); // the telemetry loop paints every 280 ms
  return { page, ctx, errors };
}

/** Scroll to scene i (reduced motion: the camera follows the scroll directly). */
async function toScene(page: Page, i: number) {
  await page.evaluate((i) => {
    const n = document.querySelectorAll("[data-scene]").length;
    const limit = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: (i / (n - 1)) * limit, behavior: "instant" });
  }, i);
  await page.waitForTimeout(600);
}

// ---- injected nodes take their styles --------------------------------------
{
  const { page, ctx, errors } = await open(1920, 1080, "reduce");
  const s = await page.evaluate(() => {
    const cs = (e: Element | null) => (e ? getComputedStyle(e) : null);
    const sparks = [...document.querySelectorAll(".spark polyline")].map((p) => {
      const c = getComputedStyle(p);
      return { id: p.closest("svg")!.id, fill: c.fill, stroke: c.stroke };
    });
    const fills = [...document.querySelectorAll(".spark .sparkfill")].map((p) => getComputedStyle(p).stroke);
    const sv = document.querySelector("#st-pressure"), small = sv?.querySelector("small");
    return {
      sparks,
      fills,
      dot: cs(document.querySelector(".dotmx i"))?.width,
      star: cs(document.querySelector(".star"))?.width,
      tick: cs(document.querySelector(".ruler__tick"))?.width,
      progress: cs(document.querySelector(".hud-progress span"))?.height,
      meshCell: cs(document.querySelector("#mesh-rows .mesh-row > span"))?.overflow,
      small: small ? parseFloat(getComputedStyle(small).fontSize) <= 0.6 * parseFloat(getComputedStyle(sv!).fontSize) : false,
    };
  });
  check(s.sparks.length >= 6, `${s.sparks.length} sparkline polylines painted`);
  const badSpark = s.sparks.filter((p) => p.fill !== "none" || p.stroke === "none");
  check(badSpark.length === 0, `every .spark polyline: fill none, stroke set (bad: ${JSON.stringify(badSpark)})`);
  check(s.fills.every((f) => f === "none"), `every .sparkfill: stroke none (${[...new Set(s.fills)].join(",")})`);
  check(parseFloat(s.dot ?? "0") > 4.5, `.dotmx i width ~5px (${s.dot})`);
  check(s.star === "2px", `.star width 2px (${s.star})`);
  check(s.tick === "6px" || s.tick === "11px", `.ruler__tick width 6/11px (${s.tick})`);
  check(s.progress === "1px", `.hud-progress span height 1px (${s.progress})`);
  check(s.meshCell === "hidden", `mesh legend cell overflow hidden (${s.meshCell})`);
  check(s.small, "stat-strip unit <small> at most 0.6 of its value");
  check(errors.length === 0, `no page errors (${errors.join(" | ")})`);
  await ctx.close();
}

// ---- a wheel scroll that stops between scenes settles on one scene ----------
{
  const { page, ctx } = await open(1920, 1080, "no-preference");
  await page.mouse.move(960, 540);
  for (let k = 0; k < 9; k++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(16); }
  // One sample per frame for 4 s: rounded scrollY and the most opaque scene.
  const samples = await page.evaluate(() => new Promise<{ t: number; y: number; max: number }[]>((done) => {
    const out: { t: number; y: number; max: number }[] = [], t0 = performance.now();
    (function tick() {
      const max = Math.max(...[...document.querySelectorAll("[data-scene]")].map((e) => +getComputedStyle(e).opacity));
      out.push({ t: performance.now() - t0, y: Math.round(scrollY), max });
      if (performance.now() - t0 < 4000) requestAnimationFrame(tick); else done(out);
    })();
  }));
  // The wheel's scroll stops at the first sample whose y holds for 60 ms.
  const stop = samples.findIndex((s) => samples.filter((o) => o.t > s.t && o.t <= s.t + 60).every((o) => o.y === s.y));
  const finalY = samples.at(-1)!.y;
  const full = samples.findIndex((s, i) => i >= stop && s.max >= 0.99 && samples.slice(i).every((o) => o.y === finalY));
  const ms = stop >= 0 && full >= 0 ? Math.round(samples[full].t - samples[stop].t) : -1;
  check(ms >= 0 && ms <= 1200, `1920 motion: wheel stopped at ${samples[stop]?.y}px, one scene at full opacity ${ms} ms later (settled ${finalY}px, max opacity ${samples.at(-1)!.max.toFixed(2)})`);
  await ctx.close();
}

// ---- reduced motion: a stop between scenes jumps to one, no animation -------
{
  const { page, ctx } = await open(1920, 1080, "reduce");
  await page.evaluate(() => scrollTo({ top: 3600, behavior: "instant" }));
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => ({
    y: Math.round(scrollY),
    max: Math.max(...[...document.querySelectorAll("[data-scene]")].map((e) => +getComputedStyle(e).opacity)),
  }));
  check(r.y % 1080 === 0 && r.max >= 0.99, `1920 reduced motion: stop at 3600px settles at ${r.y}px, max opacity ${r.max.toFixed(2)}`);
  await ctx.close();
}

// ---- 430, 600: scene 4 orbital labels inside the scene and viewport ---------
for (const w of [430, 600]) {
  const { page, ctx } = await open(w, 932, "reduce");
  await toScene(page, 4);
  const r = await page.evaluate(() => {
    const scene = document.querySelectorAll("[data-scene]")[4] as HTMLElement;
    const sr = scene.getBoundingClientRect();
    const orb = document.getElementById("orb")!;
    return [...orb.shadowRoot!.querySelectorAll(".label")]
      .filter((l) => l.textContent)
      .map((l) => {
        const b = l.getBoundingClientRect();
        return { t: l.textContent, l: Math.round(b.left), r: Math.round(b.right), sl: Math.round(sr.left), sr: Math.round(sr.right), vw: innerWidth };
      });
  });
  const out = r.filter((x) => x.l < Math.max(0, x.sl) - 0.5 || x.r > Math.min(x.vw, x.sr) + 0.5);
  check(r.length >= 8, `${w}: ${r.length} orbital labels`);
  check(out.length === 0, `${w}: every orbital label inside scene and viewport (out: ${JSON.stringify(out)})`);
  await ctx.close();
}

// ---- console cells hold their content; scene 2 Flux window -----------------
for (const w of [1280, 1920]) {
  const { page, ctx } = await open(w, w === 1280 ? 800 : 1080, "reduce");
  await toScene(page, 3);
  const spill = await page.evaluate(() =>
    [...document.querySelectorAll(".console-cell")].flatMap((cell) => {
      const cr = cell.getBoundingClientRect();
      return [...cell.querySelectorAll(".metric *")]
        .filter((e) => e.getBoundingClientRect().right > cr.right + 0.5)
        .map((e) => `${cell.querySelector(".console-cell__title")?.textContent} ${e.className || e.tagName} ${e.getBoundingClientRect().right.toFixed(1)}>${cr.right.toFixed(1)}`);
    }));
  check(spill.length === 0, `${w}: console cell content inside its cell (${spill.join("; ")})`);
  await toScene(page, 2);
  const s2 = await page.evaluate(() => {
    const panel = document.querySelector(".signal-stats")!;
    const rows = [...panel.querySelectorAll(".metric")];
    const zoom = Number((panel.closest("[data-scene]") as HTMLElement).style.zoom || 1);
    const pb = panel.getBoundingClientRect().bottom, lb = rows.at(-1)!.getBoundingClientRect().bottom;
    const rights = rows.map((m) => Math.round(m.querySelector(".mv")!.getBoundingClientRect().right));
    return { gap: (pb - lb) / zoom, rights };
  });
  check(s2.gap < 20, `${w}: Flux window panel ends at its last row (gap ${s2.gap.toFixed(0)} css px)`);
  check(Math.max(...s2.rights) - Math.min(...s2.rights) <= 1, `${w}: Flux window values share one right edge (${s2.rights.join(",")})`);
  await ctx.close();
}

// ---- 430: the scene-tick rail never draws over a panel value ----------------
{
  const { page, ctx } = await open(430, 932, "reduce");
  for (let i = 0; i < 8; i++) {
    await toScene(page, i);
    // A scene taller than the frame scrolls in place: check every stop of it.
    const hits = await page.evaluate(async () => {
      const ticks = [...document.querySelectorAll(".hud-progress span")]
        .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
      const scene = [...document.querySelectorAll<HTMLElement>("[data-scene]")].find((s) => +getComputedStyle(s).opacity >= 0.99)!;
      const values = [...scene.querySelectorAll(".mv, .uv, .sv, .rv, .ires-num, .rcon-bignum, .rcon-foot-v, .delta, .mx")];
      const out = new Set<string>();
      for (let top = 0; top <= scene.scrollHeight; top += 60) {
        scene.scrollTop = top;
        await new Promise(requestAnimationFrame);
        for (const v of values) {
          const b = v.getBoundingClientRect();
          if (b.width && ticks.some((t) => t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top)) out.add(`${v.id || v.className} "${v.textContent}"`);
        }
      }
      scene.scrollTop = 0;
      return [...out];
    });
    check(hits.length === 0, `430 scene ${i}: no scene-tick over a panel value (${hits.join("; ")})`);
  }
  await ctx.close();
}

// ---- 1280: the core-load line stays clear of the budget readout ------------
{
  const { page, ctx } = await open(1280, 800, "reduce");
  await toScene(page, 1);
  const r = await page.evaluate(() => {
    const svg = document.getElementById("t-frame")!.shadowRoot!.querySelector("svg")!.getBoundingClientRect();
    const num = document.querySelector(".rcon-bignum")!.getBoundingClientRect();
    return { svgTop: Math.round(svg.top), numBottom: Math.round(num.bottom), overlap: svg.left < num.right && svg.right > num.left && svg.top < num.bottom && svg.bottom > num.top };
  });
  check(!r.overlap, `1280 scene 1: trend plot (top ${r.svgTop}) clear of the % budget readout (bottom ${r.numBottom})`);
  await ctx.close();
}

// ---- keyboard: Tab only reaches what the camera shows ----------------------
for (const motion of ["reduce", "no-preference"] as const) {
  const { page, ctx } = await open(1280, 800, motion);
  const bad: string[] = [];
  for (const start of [0, 3]) {
    await toScene(page, start);
    await page.waitForTimeout(motion === "reduce" ? 0 : 1200);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    for (let k = 0; k < 30; k++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(80);
      const f = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        const scene = el?.closest<HTMLElement>("[data-scene]");
        if (!el || el === document.body || !scene) return null;
        const scenes = [...document.querySelectorAll("[data-scene]")];
        const current = Number(document.getElementById("hud-scene")!.textContent!.match(/SCENE (\d+)/)![1]);
        return { tag: el.tagName.toLowerCase(), scene: scenes.indexOf(scene), current, opacity: +getComputedStyle(scene).opacity };
      });
      if (f && (f.scene !== f.current || f.opacity < 0.99)) bad.push(`from ${start} tab ${k + 1}: ${f.tag} in scene ${f.scene} (current ${f.current}, opacity ${f.opacity})`);
    }
  }
  check(bad.length === 0, `1280 ${motion}: every Tab stop lies in the current, fully opaque scene (${bad.slice(0, 3).join("; ")})`);
  await ctx.close();
}

// ---- the scroll cue only shows on the first scene --------------------------
{
  const { page, ctx } = await open(1280, 800, "reduce");
  const first = await page.evaluate(() => getComputedStyle(document.querySelector(".scroll-cue")!).visibility);
  await toScene(page, 7);
  const last = await page.evaluate(() => getComputedStyle(document.querySelector(".scroll-cue")!).visibility);
  check(first === "visible" && last === "hidden", `scroll cue: scene 0 ${first}, scene 7 ${last}`);
  await ctx.close();
}

await browser.close();
console.log(fails.length ? `\n${fails.length} failing` : "\nall passed");
process.exit(fails.length ? 1 : 0);
