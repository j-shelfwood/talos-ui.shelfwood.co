/**
 * Browser check for the tune panel on a served build. Drives the landing
 * page's appearance panel with real input (keyboard on the density slider, clicks
 * on accent and data state), asserts the tokens on <html> and an instrument's
 * data-state, checks local persistence and fresh contexts, checks Export lists
 * only the changed tokens, pushes a band, resets, and saves screenshots of two
 * presets and the phone layout.
 *
 *   SANDBOX_BASE=http://127.0.0.1:4983 bun tests/home/appearance.ts
 */
import { mkdirSync } from "node:fs";
import type { Page } from "playwright-core";
import { base as BASE, launchBrowser } from "../support/browser";

const OUT = process.env.OUT ?? "/tmp/tune-shots";
mkdirSync(OUT, { recursive: true });

let failed = 0;
const check = (name: string, ok: boolean, seen: unknown) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${JSON.stringify(seen)}`);
  if (!ok) failed++;
};

const browser = await launchBrowser();
const errors: string[] = [];

const rootState = (page: Page) =>
  page.evaluate(() => {
    const h = document.documentElement;
    const cs = getComputedStyle(h);
    const meter = document.querySelector(".preview talos-meter");
    return {
      density: cs.getPropertyValue("--talos-density-scale").trim(),
      brandHsl: cs.getPropertyValue("--talos-brand-hsl").trim(),
      brand: h.hasAttribute("data-talos-brand"),
      ink: h.getAttribute("data-talos-brand-ink"),
      scheme: h.getAttribute("data-talos-scheme"),
      meterState: meter?.getAttribute("data-state"),
      meterValue: meter?.getAttribute("value"),
    };
  });

const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
const bar = page.locator("[data-tune]").first();
check("appearance panel open at 1280", await bar.evaluate((d) => d instanceof HTMLDetailsElement && d.open), true);

// Density 1 -> 0.80: four ArrowLeft presses on the slider (step 0.05).
const density = bar.locator('[data-tune-key="density"]');
await density.focus();
for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
await bar.locator('[data-tune-accent="#f59e0b"]').click();
await bar.locator('[data-tune-set="data"][data-tune-value="offline"]').click();

// Talos reflects the state on the next render. Wait for every instrument,
// including the ones in the folded exhibition, before sampling the panel.
await page.waitForFunction(() => {
  const instruments = [...document.querySelectorAll("*")].filter((el) => {
    const ctor = customElements.get(el.localName) as { observedAttributes?: string[] } | undefined;
    return ctor?.observedAttributes?.includes("stale-after");
  });
  return instruments.length > 0 && instruments.every((el) => el.getAttribute("data-state") === "offline");
}, undefined, { timeout: 5000 });

const s1 = await rootState(page);
check("density token on <html>", s1.density === "0.8", s1.density);
check("brand on <html>", s1.brand && s1.brandHsl === "37.7 92.1% 50.2%" && s1.ink === "dark", [
  s1.brand,
  s1.brandHsl,
  s1.ink,
]);
check("meter follows data state", s1.meterState === "offline", s1.meterState);


const shared = page.url();
check("appearance leaves the URL clean", shared === BASE + "/", shared);

await bar.locator("[data-tune-export]").click();
const css = (await bar.locator("[data-tune-css]").textContent()) ?? "";
const props = [...css.matchAll(/(--talos-[a-z0-9-]+):/g)].map((m) => m[1]).sort();
check(
  "export lists only changed tokens",
  JSON.stringify(props) === JSON.stringify(["--talos-brand-hsl", "--talos-density-scale"]),
  props,
);
check("export names the brand attributes", /data-talos-brand data-talos-brand-ink="dark"/.test(css), css);

// A fresh browser starts with its own preferences.
const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page2 = await ctx2.newPage();
page2.on("pageerror", (e) => errors.push(String(e)));
await page2.goto(shared, { waitUntil: "networkidle" });
const s2 = await rootState(page2);
check("fresh context uses defaults", s2.density === "1" && !s2.brand && s2.meterState !== "offline", s2);
await ctx2.close();
await page.reload();
const restored = await rootState(page);
check(
  "preferences survive reload",
  restored.density === s1.density && restored.brandHsl === s1.brandHsl && restored.meterState === "offline",
  restored,
);
const docsPage = await ctx.newPage();
await docsPage.goto(BASE + "/docs/getting-started/");
check("preferences follow to docs", (await rootState(docsPage)).density === "0.8", docsPage.url());
await docsPage.close();

// Band push: warning puts the meter (warn 75, crit 90) at 82.5; live restores data-state.
await bar.locator('[data-tune-set="data"][data-tune-value="live"]').click();
await bar.locator('[data-tune-set="band"][data-tune-value="warning"]').click();
await page.waitForTimeout(600);
const s3 = await rootState(page);
check("band push writes value into the warning band", s3.meterValue === "82.5", s3.meterValue);
check("live returns the data state", s3.meterState !== "offline", s3.meterState);

// Reset clears every write and the URL.
await bar.locator("[data-tune-reset]").click();
const s4 = await rootState(page);
check("reset clears tokens", s4.density === "1" && !s4.brand, [s4.density, s4.brand]);
check(
  "reset clears the URL",
  ![...new URL(page.url()).searchParams.keys()].some((k) => k.startsWith("tune-")),
  page.url(),
);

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
await p3.locator("[data-tune] summary").first().click();
check(
  "folds at phone width",
  !(await p3
    .locator("[data-tune]")
    .first()
    .evaluate((d) => d instanceof HTMLDetailsElement && d.open)),
  "closed",
);
await p3.screenshot({ path: `${OUT}/landing-phone.png` });
await p3.locator("[data-tune] summary").first().click();
await p3.waitForTimeout(300);
await p3.screenshot({ path: `${OUT}/landing-phone-open.png` });

check("no page errors", errors.length === 0, errors);
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
