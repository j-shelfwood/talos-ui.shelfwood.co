/**
 * Browser check of the marketing-section and Astro-wrapper workbench pages
 * against a served build. Per page: the stage target carries its block class,
 * a rule of the block's stylesheet matches it and its computed style differs
 * from a class-less twin (the CSS is applied, not only loaded), the control
 * panel has controls, a modifier choice or switch (else the text control)
 * writes onto the target and the code pane follows, and no page error fires.
 * SHOTS=dir writes 1280 and 430 px screenshots of the pages in SHOT_PAGES.
 *
 * Run: bun run build && (serve apps/showcase/dist) && SANDBOX_BASE=http://127.0.0.1:<port> bun test/marketing.ts
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4931";
const SHOTS = process.env.SHOTS;
const SHOT_PAGES = (process.env.SHOT_PAGES ?? "").split(",").filter(Boolean);

/** Page path → the CSS block its workbench names. */
const PAGES: Record<string, string> = {
  "marketing/section": "talos-section",
  "marketing/page-heading": "talos-page-heading",
  "marketing/call-to-action": "talos-cta",
  "marketing/feature-grid": "talos-feature",
  "marketing/pricing-plans": "talos-plan",
  "marketing/testimonials": "talos-testimonial",
  "marketing/logo-row": "talos-logos",
  "marketing/article-grid": "talos-article-card",
  "marketing/contact-section": "talos-contact",
  "marketing/sign-in-form": "talos-signin",
  "marketing/not-found": "talos-notfound",
  "marketing/release-notes": "talos-release",
  "marketing/preview-card": "talos-preview-card",
  "astro/navbar": "talos-navbar",
  "astro/tag": "talos-flag",
  "astro/back-button": "talos-backbtn",
  "astro/footer": "talos-footer",
};
const only = (process.env.PAGES ?? "").split(",").filter(Boolean);
const pages = Object.entries(PAGES).filter(([p]) => !only.length || only.includes(p));

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });

/** Rules naming `.block` that match the target, and the computed properties a class-less twin does not share. */
const applied = (page: Page, block: string) =>
  page.locator("[data-sandbox-target]").evaluate((el: HTMLElement, block: string) => {
    const matching: string[] = [];
    const walk = (rules: CSSRuleList) => {
      for (const r of rules) {
        if (r instanceof CSSStyleRule && r.selectorText.includes(`.${block}`)) {
          try {
            if (el.matches(r.selectorText)) matching.push(r.selectorText);
          } catch {}
        }
        if ("cssRules" in r && (r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {}
    }
    const twin = document.createElement(el.localName);
    el.parentElement!.append(twin);
    const a = getComputedStyle(el);
    const b = getComputedStyle(twin);
    const props = ["display", "position", "padding-top", "gap", "border-top-width", "background-color", "font-family", "text-align", "max-width", "margin-top", "grid-template-columns", "flex-direction", "clip-path"];
    const differs = props.filter((p) => a.getPropertyValue(p) !== b.getPropertyValue(p));
    twin.remove();
    return { matching, differs };
  }, block);

const failures: string[] = [];
const rows: string[] = [];
for (const [name, block] of pages) {
  const path = `/sandbox/${name}/`;
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try {
    const res = await page.goto(BASE + path);
    assert.equal(res?.status(), 200, `${path} status`);
    await page.waitForFunction(() => !!document.querySelector("[data-sandbox-code]")?.textContent);
    const target = page.locator("[data-sandbox-target]");
    assert.equal(await target.count(), 1, `${path} has one stage target`);
    assert.ok(await target.evaluate((e, b) => e.classList.contains(b), block), `${path} target carries .${block}`);

    const css = await applied(page, block);
    assert.ok(css.matching.length > 0, `${path} no .${block} rule matches the target`);
    assert.ok(css.differs.length > 0, `${path} target computes like an unstyled element`);

    const controls = await page.locator(".sandbox__panel [data-setting]").count();
    assert.ok(controls > 0, `${path} empty control panel`);
    const code = () => page.locator("[data-sandbox-code]").textContent().then((t) => t ?? "");

    const toggle = page.locator(".sandbox__panel input.talos-switch[data-setting]").first();
    const choice = page.locator(".sandbox__panel talos-toggle[data-setting]").first();
    let wrote: string;
    if (await choice.count()) {
      const setting = (await choice.getAttribute("data-setting"))!;
      const [value, label] = (await choice.getAttribute("options"))!.split(",").map((o) => o.split(":")).find(([v]) => v !== "-")!;
      await choice.getByText(label, { exact: true }).click();
      const cls = `${block}--${value}`;
      assert.ok(await target.evaluate((e, c) => e.classList.contains(c), cls), `${path} the ${setting} choice writes .${cls}`);
      assert.ok((await code()).includes(cls), `${path} code pane follows .${cls}`);
      wrote = `${setting}→.${cls}`;
    } else if (await toggle.count()) {
      const mod = (await toggle.getAttribute("data-setting"))!;
      const cls = `${block}--${mod}`;
      const before = await target.evaluate((e, c) => e.classList.contains(c), cls);
      await toggle.click();
      const after = await target.evaluate((e, c) => e.classList.contains(c), cls);
      assert.equal(after, !before, `${path} the ${mod} switch toggles .${cls}`);
      assert.equal((await code()).includes(cls), after, `${path} code pane follows .${cls}`);
      wrote = `${after ? "+" : "-"}.${cls}`;
    } else {
      const text = page.locator('.sandbox__panel input[type="text"][data-setting]').first();
      assert.ok(await text.count(), `${path} has neither a modifier switch nor a text control`);
      await text.fill("Probe text");
      assert.ok((await target.textContent())?.includes("Probe text"), `${path} text control writes the target`);
      assert.ok((await code()).includes("Probe text"), `${path} code pane follows the text`);
      wrote = `text=${await text.getAttribute("data-setting")}`;
    }
    await page.waitForTimeout(150);
    assert.deepEqual(errors, [], `${path} page errors`);
    rows.push(`${name.padEnd(26)} .${block.padEnd(19)} rules=${css.matching.length} computed≠[${css.differs.slice(0, 3).join(",")}] controls=${controls} ${wrote}`);
  } catch (e) {
    failures.push((e as Error).message);
    rows.push(`${name.padEnd(26)} FAIL ${(e as Error).message.split("\n")[0]}`);
  }
  await page.close();
}

if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const name of SHOT_PAGES) {
    for (const width of [1280, 430]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`${BASE}/sandbox/${name}/`);
      await page.waitForTimeout(900);
      await page.locator("[data-sandbox]").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${SHOTS}/${name.replace("/", "-")}-${width}.png` });
      await page.close();
    }
  }
}
await browser.close();
console.log(rows.join("\n"));
console.log(failures.length ? `${failures.length} failing` : `all ${pages.length} pages pass`);
process.exit(failures.length ? 1 : 0);
