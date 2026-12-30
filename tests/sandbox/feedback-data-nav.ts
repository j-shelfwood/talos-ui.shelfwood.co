/**
 * Browser sweep of the feedback, data and nav sandboxes: per page the stage
 * target renders, every switch, choice and text control writes its setting, on
 * the interactive pages (menu button, command palette, tabs, toast) one
 * interaction on the stage lands in the event log, and the changed page's URL
 * restores every setting.
 *
 * Run: bun run build && bun run test:feedback-data-nav
 * (ONLY, SHOTS and SHOT_PAGES: see tests/support/sandbox-probe.ts)
 */
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { base } from "../support/browser";
import { assertRendered, changeEverySetting, codePane, openPage, openStage, readSetting, sweep, waitForText, type Stage } from "../support/sandbox-probe";

const PAGES = [
  "feedback/badge", "feedback/alert", "feedback/toast", "feedback/progress", "feedback/spinner",
  "feedback/skeleton", "feedback/tooltip", "feedback/empty", "feedback/status",
  "data/table", "data/stat", "data/code", "data/log", "data/avatar", "data/meter", "data/definition-list",
  "nav/tabs", "nav/breadcrumbs", "nav/menu", "nav/menu-button", "nav/command", "nav/sidebar",
  "nav/pagination", "nav/stepper", "nav/toolbar",
];

/** One interaction on the stage, and the event name it must log. */
type Interaction = { event: string; run: (page: Page) => Promise<void> };

const INTERACTIONS: Record<string, Interaction> = {
  "/sandbox/nav/menu-button/": {
    event: "talos:open",
    run: async (page) => {
      await page.keyboard.press("Escape");
      await page.locator("[data-sandbox-target] [slot=trigger]").click();
    },
  },
  "/sandbox/nav/command/": {
    event: "talos:select",
    run: async (page) => {
      await page.locator("[data-sandbox-scene] [data-talos-dialog-open]").click();
      await assertRendered(page.locator("[data-sandbox-target]"));
      const input = page.locator("[data-sandbox-target] >> input");
      await input.fill("edge");
      await input.press("Enter");
    },
  },
  "/sandbox/nav/tabs/": {
    event: "click",
    run: (page) => page.locator("[data-sandbox-target] .talos-tab").nth(1).click(),
  },
  "/sandbox/feedback/toast/": {
    event: "talos:open",
    run: (page) => page.locator("[data-toast-send]").click(),
  },
};

/** Opens the page's current URL afresh and asserts that every setting and the code pane come back the same. */
async function assertUrlRestores({ page, target, settings }: Stage) {
  const url = page.url().slice(base.length);
  const fresh = await openPage(page.context(), url);
  const restored = await openStage(fresh, url);
  for (const setting of settings) {
    assert.equal(await readSetting(restored.target, setting), await readSetting(target, setting), `${url} restores ${setting.name}`);
  }
  assert.equal(await codePane(fresh), await codePane(page), `${url} restores the code pane`);
  await fresh.close();
}

await sweep(PAGES.map((name) => `/sandbox/${name}/`), async (page, path) => {
  const stage = await openStage(page, path);
  // A target in a closed dialog (the command palette) is measured once the interaction opens it.
  const inClosedDialog = await stage.target.evaluate((e) => !!e.closest("dialog:not([open])"));
  await assertRendered(inClosedDialog ? page.locator("[data-sandbox-scene] [data-talos-dialog-open]") : stage.target);
  const notes = [await changeEverySetting(stage)];
  await assertUrlRestores(stage);

  const interaction = INTERACTIONS[path];
  if (interaction) {
    await interaction.run(page);
    await waitForText(page.locator("[data-event-log]").first(), interaction.event);
    notes.push(`log:${interaction.event}`);
  }

  return notes.join(" ");
});
