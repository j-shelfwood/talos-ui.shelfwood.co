/**
 * Browser check of the component workbench against a served build.
 *
 * Gauge: the arc and size are sliders with the manifest's `x-talos-range`;
 * a switch, two sliders and a choice write their attributes on the live
 * element (the choice a value of the manifest's union type); warn's slider is
 * bounded by max (a named range bound) and follows a change of max; the code
 * pane shows only non-default settings; the URL holds exactly the changed
 * settings; loading that URL restores them; Reset clears them. Button: the
 * style toggle writes its modifier class. Trend: min, a `number | "auto"`
 * setting, starts on auto with no attribute, Number writes the slider's value,
 * Auto removes it. Ground track: every instance of a `live` Variants
 * matrix is fed by the live-driver. Meter: ticks, a `boolean | "off"` choice, writes the bare
 * attribute for On (code pane, URL and restore agree) and its literal for Off.
 * At 1280x800 the input and chart scenes keep a zoom of at least 0.8 with no
 * document scroll: the code pane starts collapsed to its bar there.
 * Screenshots of both pages at desktop
 * and phone width go to SHOTS when set.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:4881 bun test/sandbox.ts
 * (PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to reuse a cached Chromium; SHOTS=/tmp/dir for screenshots)
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4881";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const errors: string[] = [];

async function open(path: string, width = 1280): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on("pageerror", (e) => errors.push(`${path}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${path}: ${m.text()}`));
  await page.goto(BASE + path);
  await page.waitForFunction(() => !!customElements.get("talos-number-field") && !!document.querySelector("[data-sandbox-code]")?.textContent);
  return page;
}

const target = (page: Page) => page.locator("[data-sandbox-target]");
const code = (page: Page) => page.locator("[data-sandbox-code]").textContent();
const params = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);

const rangeOf = (page: Page, name: string) =>
  page.locator(`input[type="range"][data-setting="${name}"]`).evaluate((i: HTMLInputElement) => [i.min, i.max, i.step]);

// --- gauge: manifest ranges ---------------------------------------------------
const gauge = await open("/sandbox/instruments/gauge/");
assert.deepEqual(params(gauge), {}, "a fresh page has no settings in its URL");
assert.equal(await gauge.locator("[data-sandbox-feed]").isChecked(), true, "the live feed starts on");
assert.deepEqual(await rangeOf(gauge, "sweep"), ["180", "300", "10"], "arc is a slider over the manifest range");
assert.deepEqual(await rangeOf(gauge, "size"), ["48", "320", "8"], "size is a slider over the manifest range");

// --- a named range bound: warn runs min..max and follows max -------------------
assert.deepEqual(await rangeOf(gauge, "warn"), ["0", "100", "1"], "warn is bounded by min and max (their defaults)");
await gauge.locator(".sandbox__more > summary").click();
await gauge.locator('[data-setting="max"]').fill("150");
assert.equal(await target(gauge).getAttribute("max"), "150", "slider writes max");
assert.deepEqual(await rangeOf(gauge, "warn"), ["0", "150", "1"], "warn's slider follows max");
await gauge.locator('[data-setting="stale-after"]').fill("100");
await gauge.locator("[data-sandbox-reset]").click();
assert.deepEqual(await rangeOf(gauge, "warn"), ["0", "100", "1"], "Reset puts warn's bound back");
assert.equal(await target(gauge).getAttribute("stale-after"), null);
assert.equal(await gauge.locator('[data-setting="stale-after"]').inputValue(), "0", "Reset parks an unset slider at its minimum, not a stale position");
assert.equal(
  await gauge.locator('[data-setting="stale-after"]').evaluate((i) => i.closest(".sb-row")!.hasAttribute("data-unset")),
  true,
  "an unset slider is marked unset (dimmed; its readout shows —)",
);

// --- gauge: change four controls ---------------------------------------------
await gauge.locator('[data-setting="invert"]').check();
await gauge.locator('[data-setting="warn"]').fill("55");
await gauge.locator('[data-setting="sweep"]').fill("200");
const state = gauge.locator('[data-setting="state"]');
await state.click();
await state.getByRole("option", { name: "Stale" }).click();

assert.equal(await target(gauge).getAttribute("invert"), "", "switch writes the boolean attribute");
assert.equal(await target(gauge).getAttribute("warn"), "55", "slider writes warn");
assert.equal(await target(gauge).getAttribute("sweep"), "200", "slider writes sweep");
assert.equal(await target(gauge).getAttribute("state"), "stale", "choice writes a value of the union type");

const html = (await code(gauge))!;
for (const part of [" invert", 'warn="55"', 'sweep="200"', 'state="stale"', 'crit="90"', 'label="cpu"', 'size="180"']) {
  assert.ok(html.includes(part), `code pane has ${part}: ${html}`);
}
for (const absent of ["min=", "max=", "static", "format="]) {
  assert.ok(!html.includes(absent), `code pane leaves out default ${absent}: ${html}`);
}
assert.deepEqual(
  params(gauge),
  { invert: "1", warn: "55", sweep: "200", state: "stale" },
  "URL holds only the changed settings (the fed value stays out)",
);

// --- choosing the union's default writes nothing ------------------------------
await state.click();
await state.getByRole("option", { name: "Live" }).click();
assert.equal(await target(gauge).getAttribute("state"), null, "the default value removes the attribute");
await state.click();
await state.getByRole("option", { name: "Stale" }).click();

// --- the URL restores the state ----------------------------------------------
const shared = gauge.url();
const restored = await open(new URL(shared).pathname + new URL(shared).search);
assert.equal(await target(restored).getAttribute("invert"), "");
assert.equal(await target(restored).getAttribute("warn"), "55");
assert.equal(await target(restored).getAttribute("sweep"), "200");
assert.equal(await restored.locator('[data-setting="invert"]').isChecked(), true, "switch reflects the URL");
assert.equal(await restored.locator('[data-setting="warn"]').inputValue(), "55", "slider reflects the URL");
assert.equal(await restored.locator('[data-setting="sweep"]').inputValue(), "200", "sweep slider reflects the URL");
assert.equal(await target(restored).getAttribute("state"), "stale");
assert.equal(await restored.locator('[data-setting="state"]').getAttribute("value"), "stale", "choice reflects the URL");
assert.equal(await restored.locator("[data-sandbox-link]").getAttribute("value"), shared, "copy link carries the settings");

// --- Reset --------------------------------------------------------------------
await restored.locator("[data-sandbox-reset]").click();
assert.equal(await target(restored).getAttribute("invert"), null);
assert.equal(await target(restored).getAttribute("warn"), "70");
assert.equal(await target(restored).getAttribute("sweep"), null);
assert.equal(await target(restored).getAttribute("state"), null);
assert.equal(await restored.locator('[data-setting="sweep"]').inputValue(), "240", "Reset puts the sweep slider back on its default");
assert.deepEqual(params(restored), {}, "Reset clears the URL");

// --- a control on the fed attribute stops the feed ----------------------------
await restored.locator('[data-setting="value"]').fill("88");
assert.equal(await restored.locator("[data-sandbox-feed]").isChecked(), false, "setting the reading stops the feed");
await restored.waitForTimeout(2500);
assert.equal(await target(restored).getAttribute("value"), "88", "the reading holds with the feed off");
assert.deepEqual(params(restored), { value: "88" });

// --- button: a CSS block -----------------------------------------------------
const button = await open("/sandbox/components/button/");
await button.locator('[data-setting="style"]').getByText("Ghost", { exact: true }).click();
await button.locator('[data-setting="label"]').fill("Ship it");
assert.ok((await target(button).getAttribute("class"))!.split(" ").includes("talos-button--ghost"), "toggle writes the modifier");
const bhtml = (await code(button))!;
assert.ok(bhtml.includes('class="talos-button talos-button--ghost"') && bhtml.includes("Ship it"), `button code: ${bhtml}`);
assert.deepEqual(params(button), { label: "Ship it", style: "ghost" });
assert.ok(!bhtml.includes("data-astro") && !bhtml.includes("data-sandbox"), `button code carries no build attributes: ${bhtml}`);

// --- trend: a `number | "auto"` setting ------------------------------------------
const trend = await open("/sandbox/instruments/trend/");
const minMode = trend.locator('[data-setting="min"][data-role="special"]');
const minSlider = trend.locator('input[type="range"][data-setting="min"]');
assert.equal(await minMode.getAttribute("value"), "auto", "min starts on its named default");
assert.equal(await target(trend).getAttribute("min"), null, "the auto default writes no attribute");
assert.ok(await minSlider.evaluate((i) => i.closest(".sb-row")!.hasAttribute("data-special")), "the slider is parked while auto");
await minMode.getByText("Number", { exact: true }).click();
assert.match((await target(trend).getAttribute("min"))!, /^-?\d+$/, "Number writes a number");
await minSlider.fill("20");
assert.equal(await target(trend).getAttribute("min"), "20", "the slider writes min");
assert.equal(await minMode.getAttribute("value"), "#", "the mode shows Number");
assert.equal(await minSlider.evaluate((i) => i.closest(".sb-row")!.hasAttribute("data-special")), false, "the slider is live");
assert.equal(params(trend).min, "20");
assert.ok((await code(trend))!.includes('min="20"'), "code pane has the number");
await minMode.getByText("Auto", { exact: true }).click();
assert.equal(await target(trend).getAttribute("min"), null, "Auto, the default, removes the attribute");
assert.equal(params(trend).min, undefined, "and leaves the URL");

// --- meter: a `boolean | "off"` choice with the bare attribute ---------------------
const meter = await open("/sandbox/instruments/meter/");
const ticks = meter.locator('[data-setting="ticks"]');
assert.equal(await target(meter).getAttribute("ticks"), null, "ticks start absent");
await ticks.getByText("On", { exact: true }).click();
assert.equal(await target(meter).getAttribute("ticks"), "", "On writes the bare attribute");
const mhtml = (await code(meter))!;
assert.ok(/ ticks[ >]/.test(mhtml) && !mhtml.includes("ticks="), `code pane shows bare ticks: ${mhtml}`);
assert.equal(params(meter).ticks, "on");
await ticks.getByText("Off", { exact: true }).click();
assert.equal(await target(meter).getAttribute("ticks"), "off", "Off writes its literal");
assert.ok((await code(meter))!.includes('ticks="off"'));
const bareUrl = new URL(meter.url());
bareUrl.searchParams.set("ticks", "on");
const meterRestored = await open(bareUrl.pathname + bareUrl.search);
assert.equal(await target(meterRestored).getAttribute("ticks"), "", "the URL restores the bare attribute");
assert.equal(await meterRestored.locator('[data-setting="ticks"]').getAttribute("value"), "on", "the choice reflects it");
await ticks.getByText("Default", { exact: true }).click();
assert.equal(await target(meter).getAttribute("ticks"), null, "Default removes it");

// --- live variants: property-fed instances on the docs page get data --------------
const track = await browser.newPage({ viewport: { width: 1280, height: 900 } });
track.on("pageerror", (e) => errors.push(`groundtrack docs: ${e.message}`));
await track.goto(`${BASE}/docs/instruments/groundtrack/`);
await track.waitForFunction(() =>
  [...document.querySelectorAll<HTMLElement & { sats?: unknown[] }>("[data-variants-live] talos-groundtrack")].every((el) => (el.sats?.length ?? 0) > 0),
);
assert.equal(await track.locator("[data-variants-live] talos-groundtrack").count(), 6, "every variant instance is fed");

// --- a short desktop viewport: the scene keeps legible size, the page does not scroll
for (const path of ["/sandbox/forms/input/", "/sandbox/charts/chart/"]) {
  const short = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  short.on("pageerror", (e) => errors.push(`${path} 1280x800: ${e.message}`));
  await short.goto(BASE + path);
  await short.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
  await short.waitForTimeout(500);
  const fit = () => short.locator("[data-sandbox-scene]").evaluate((s: HTMLElement) => Number(s.style.getPropertyValue("--sandbox-fit")));
  assert.ok((await fit()) >= 0.8, `${path} at 1280x800: scene zoom ${await fit()} >= 0.8`);
  assert.equal(await short.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, `${path} at 1280x800: no document scroll`);
  const toggle = short.locator("[data-sandbox-code-toggle]");
  assert.equal(await toggle.getAttribute("aria-expanded"), "false", "the code pane starts collapsed on a short viewport");
  await toggle.click();
  assert.equal(await short.locator("#sandbox-code-body").isVisible(), true, "Show code opens it");
  await short.close();
}
const tall = await open("/sandbox/forms/input/");
await tall.setViewportSize({ width: 1280, height: 1000 });
await tall.reload();
await tall.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
assert.equal(await tall.locator("[data-sandbox-code-toggle]").getAttribute("aria-expanded"), "true", "a tall viewport starts with the code pane open");
await tall.close();

// --- screenshots ----------------------------------------------------------------
if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const [name, path] of [["gauge", "/sandbox/instruments/gauge/"], ["button", "/sandbox/components/button/"]]) {
    const desk = await open(path, 1280);
    await desk.screenshot({ path: `${SHOTS}/${name}-desktop.png`, fullPage: true });
    const phone = await open(path, 430);
    await phone.screenshot({ path: `${SHOTS}/${name}-phone.png` });
    await phone.locator("[data-sandbox-tune]").click();
    await phone.waitForTimeout(400);
    await phone.screenshot({ path: `${SHOTS}/${name}-phone-sheet.png` });
  }
}

assert.deepEqual(errors, [], "no page errors");
await browser.close();
console.log("sandbox: gauge manifest ranges, named bound, union choice, code, URL, restore, reset, feed; button modifier; trend number|auto; live variants; meter bare choice; 1280x800 zoom floor: ok");
