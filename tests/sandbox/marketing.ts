/**
 * Browser sweep of the marketing-section and Astro-wrapper sandboxes: per page
 * the stage target carries its block class, a rule of the block's stylesheet
 * matches it and its computed style differs from a class-less twin (the CSS is
 * applied, not only loaded), and every switch, choice and text control writes
 * onto the target.
 *
 * Run: bun run build && bun run test:marketing
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { assertRendered, changeEverySetting, openStage, sweep } from "../support/sandbox-probe";

/** Page path → the CSS block its workbench names. */
const BLOCKS: Record<string, string> = {
  "/sandbox/marketing/section/": "talos-section",
  "/sandbox/marketing/page-heading/": "talos-page-heading",
  "/sandbox/marketing/call-to-action/": "talos-cta",
  "/sandbox/marketing/feature-grid/": "talos-feature",
  "/sandbox/marketing/pricing-plans/": "talos-plan",
  "/sandbox/marketing/testimonials/": "talos-testimonial",
  "/sandbox/marketing/logo-row/": "talos-logos",
  "/sandbox/marketing/article-grid/": "talos-article-card",
  "/sandbox/marketing/contact-section/": "talos-contact",
  "/sandbox/marketing/sign-in-form/": "talos-signin",
  "/sandbox/marketing/not-found/": "talos-notfound",
  "/sandbox/marketing/release-notes/": "talos-release",
  "/sandbox/marketing/preview-card/": "talos-preview-card",
  "/sandbox/astro/navbar/": "talos-navbar",
  "/sandbox/astro/tag/": "talos-flag",
  "/sandbox/astro/back-button/": "talos-backbtn",
  "/sandbox/astro/footer/": "talos-footer",
};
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

await sweep(Object.keys(BLOCKS), async (page, path) => {
  const block = BLOCKS[path];
  const stage = await openStage(page, path);
  await assertRendered(stage.target);
  assert.ok(await stage.target.evaluate((e, b) => e.classList.contains(b), block), `the target carries .${block}`);
  for (const { name, writtenAs } of stage.settings) {
    if (writtenAs.kind === "modifier") assert.equal(writtenAs.block, block, `${name} writes a modifier of .${block}`);
  }

  const css = await applied(page, block);
  assert.ok(css.matching.length > 0, `a .${block} rule matches the target`);
  assert.ok(css.differs.length > 0, "the target computes unlike an unstyled element");

  const changed = await changeEverySetting(stage);
  return `.${block} rules=${css.matching.length} computed≠[${css.differs.slice(0, 3).join(",")}] ${changed}`;
});
