/**
 * Browser check for the tune panel on a served build. Drives the landing
 * page's hero tune bar with real input (keyboard on the density slider, clicks
 * on accent and data state), asserts the tokens on <html> and an instrument's
 * data-state, reloads the shared URL in a fresh context, checks Export lists
 * only the changed tokens, pushes a band, resets, and saves screenshots of two
 * presets and the phone layout.
 *
 *   BASE=http://127.0.0.1:4391 PLAYWRIGHT_CORE=/path/to/playwright-core/index.mjs \
 *   PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome-headless-shell \
 *   OUT=/tmp/tune-shots node scripts/tune-check.mjs
 *
 * The site has no Playwright dependency; point PLAYWRIGHT_CORE at any install.
 */
import { mkdirSync } from "node:fs";

const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:4321";
const OUT = process.env.OUT ?? "/tmp/tune-shots";
mkdirSync(OUT, { recursive: true });

let failed = 0;
const check = (name, ok, seen) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${JSON.stringify(seen)}`);
  if (!ok) failed++;
};

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const errors = [];

const rootState = (page) =>
  page.evaluate(() => {
    const h = document.documentElement;
    const cs = getComputedStyle(h);
    const meter = document.getElementById("mt-heap");
    return {
      density: cs.getPropertyValue("--talos-density-scale").trim(),
      brandHsl: cs.getPropertyValue("--talos-brand-hsl").trim(),
      brand: h.hasAttribute("data-talos-brand"),
      ink: h.getAttribute("data-talos-brand-ink"),
      scheme: h.getAttribute("data-talos-scheme"),
      meterState: meter?.getAttribute("data-state"),
      meterValue: meter?.getAttribute("value"),
      instruments: [...document.querySelectorAll("*")].filter((el) => customElements.get(el.localName)?.observedAttributes?.includes("stale-after")).length,
      offline: document.querySelectorAll('[data-state="offline"]').length,
    };
  });

const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
const bar = page.locator("[data-tune]").first();
check("hero bar open at 1280", await bar.evaluate((d) => d.open), true);

// Density 1 -> 0.80: four ArrowLeft presses on the slider (step 0.05).
const density = bar.locator('[data-tune-key="density"]');
await density.focus();
for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
await bar.locator('[data-tune-accent="#f59e0b"]').click();
await bar.locator('[data-tune-set="data"][data-tune-value="offline"]').click();

const s1 = await rootState(page);
check("density token on <html>", s1.density === "0.8", s1.density);
check("brand on <html>", s1.brand && s1.brandHsl === "37.7 92.1% 50.2%" && s1.ink === "dark", [s1.brand, s1.brandHsl, s1.ink]);
check("meter follows data state", s1.meterState === "offline", s1.meterState);
check("every instrument offline", s1.instruments > 0 && s1.offline >= s1.instruments, [s1.offline, s1.instruments]);

const shared = page.url();
const q = new URL(shared).searchParams;
const tuneKeys = [...q.keys()].filter((k) => k.startsWith("tune-")).sort();
check("URL holds only the changed settings", JSON.stringify(tuneKeys) === JSON.stringify(["tune-accent", "tune-data", "tune-density"]), shared);

await bar.locator("[data-tune-export]").click();
const css = await bar.locator("[data-tune-css]").textContent();
const props = [...css.matchAll(/(--talos-[a-z0-9-]+):/g)].map((m) => m[1]).sort();
check("export lists only changed tokens", JSON.stringify(props) === JSON.stringify(["--talos-brand-hsl", "--talos-density-scale"]), props);
check("export names the brand attributes", /data-talos-brand data-talos-brand-ink="dark"/.test(css), css);

// A shared link in a fresh browser (no storage) reproduces the state.
const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page2 = await ctx2.newPage();
page2.on("pageerror", (e) => errors.push(String(e)));
await page2.goto(shared, { waitUntil: "networkidle" });
const s2 = await rootState(page2);
check("shared link: same tokens", s2.density === s1.density && s2.brandHsl === s1.brandHsl, [s2.density, s2.brandHsl]);
check("shared link: same data state", s2.meterState === "offline", s2.meterState);
const pressed = await page2.locator('[data-tune] [aria-pressed="true"]').evaluateAll((els) => els.map((e) => e.dataset.tuneAccent ?? e.dataset.tuneValue));
check("shared link: panel shows the state", pressed.includes("#f59e0b") && pressed.includes("offline"), pressed);

// Stored look follows to a docs page (BaseLayout boot + runtime).
await page2.goto(`${BASE}/docs/getting-started/`, { waitUntil: "networkidle" });
const docs = await page2.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--talos-density-scale").trim());
check("look persists to a docs page", docs === "0.8", docs);
await ctx2.close();

// Band push: warning puts the meter (warn 70, crit 90) at 80; live restores data-state.
await bar.locator('[data-tune-set="data"][data-tune-value="live"]').click();
await bar.locator('[data-tune-set="band"][data-tune-value="warning"]').click();
await page.waitForTimeout(600);
const s3 = await rootState(page);
check("band push writes value into the warning band", s3.meterValue === "80", s3.meterValue);
check("live returns the data state", s3.meterState !== "offline", s3.meterState);

// Reset clears every write and the URL.
await bar.locator("[data-tune-reset]").click();
const s4 = await rootState(page);
check("reset clears tokens", s4.density === "1" && !s4.brand, [s4.density, s4.brand]);
check("reset clears the URL", ![...new URL(page.url()).searchParams.keys()].some((k) => k.startsWith("tune-")), page.url());

// Screenshots: two presets on the landing page, and the phone layout.
for (const preset of ["dense-ops", "light"]) {
  await bar.locator(`[data-tune-preset="${preset}"]`).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/landing-${preset}.png` });
}
const scheme = await rootState(page);
check("light preset sets the scheme", scheme.scheme === "light", scheme.scheme);
await bar.locator("[data-tune-reset]").click();

const phone = await browser.newContext({ viewport: { width: 430, height: 900 }, isMobile: true });
const p3 = await phone.newPage();
await p3.goto(`${BASE}/`, { waitUntil: "networkidle" });
check("folded at phone width", !(await p3.locator("[data-tune]").first().evaluate((d) => d.open)), "closed");
await p3.screenshot({ path: `${OUT}/landing-phone.png` });
await p3.locator("[data-tune] summary").first().click();
await p3.waitForTimeout(300);
await p3.screenshot({ path: `${OUT}/landing-phone-open.png` });

check("no page errors", errors.length === 0, errors);
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
