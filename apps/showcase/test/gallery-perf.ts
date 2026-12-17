/**
 * Load metrics of a page of the served build from headless Chromium: LCP, total
 * blocking time (the part of each long task past 50 ms, from navigation until
 * the page has been idle for a while) and, on the gallery, how many cards
 * mounted. Run with and without CPU throttling:
 * SANDBOX_BASE=http://127.0.0.1:4882 bun test/gallery-perf.ts [/gallery/] [throttle]
 */
import { chromium } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4882";
const path = process.argv[2] ?? "/gallery/";
const throttle = Number(process.argv[3] ?? 1);
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const cdp = await page.context().newCDPSession(page);
if (throttle > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
await page.addInitScript(() => {
  const w = window as any;
  w.__lcp = 0;
  w.__tbt = 0;
  w.__long = 0;
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (w.__lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      w.__long++;
      w.__tbt += Math.max(0, e.duration - 50);
    }),
  ).observe({ type: "longtask", buffered: true });
});
await page.goto(BASE + path, { waitUntil: "load" });
await page.waitForTimeout(5000);
const m = await page.evaluate(() => {
  const w = window as any;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
  return {
    lcp: Math.round(w.__lcp),
    tbt: Math.round(w.__tbt),
    longTasks: w.__long,
    domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
    load: Math.round(nav.loadEventEnd),
    mounted: document.querySelectorAll("[data-gcard][data-mounted]").length,
    cards: document.querySelectorAll("[data-gcard]").length,
  };
});
console.log(JSON.stringify({ path, throttle, ...m }));
await browser.close();
