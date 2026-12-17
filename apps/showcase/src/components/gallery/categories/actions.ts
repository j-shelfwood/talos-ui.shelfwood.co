import type { Category } from "../types";

/** Buttons and the elements that report or guard an action. */
export default {
  label: "Actions",
  order: 3,
  cards: {
    "talos-action": { scene: `<talos-action><button type="button" class="talos-button talos-button--secondary">Rerun</button></talos-action>` },
    "talos-copy": { scene: `<talos-copy value="sha-4f2a91c"><button type="button" class="talos-button talos-button--secondary">Copy SHA</button></talos-copy>` },
    "talos-delete": { scene: `<talos-delete locale="en"><button type="button" class="talos-button talos-button--secondary">Delete run</button></talos-delete>` },
    "talos-download": { scene: `<talos-download href="/gallery/a.svg" filename="report.svg"><button type="button" class="talos-button talos-button--secondary">Download report</button></talos-download>` },
    "talos-hold": { scene: `<talos-hold><button type="button" class="talos-button talos-button--secondary">Hold to purge</button></talos-hold>` },
    "talos-load-more": { scene: `<talos-load-more><button type="button" class="talos-button talos-button--secondary">Load more</button></talos-load-more>` },
    "talos-pin": { scene: `<talos-pin label="Pin run 42"></talos-pin>` },
    "talos-private": {
      scene: `<talos-private mode="toggle" class="talos-row" style="gap:1rem"><span class="talos-private__value">€ 12.340,00</span><button type="button" class="talos-button talos-button--ghost talos-button--xs" data-reveal>Show</button></talos-private>`,
    },
    ".talos-button": {
      purpose: "The chamfered button: solid, secondary or ghost, in five sizes.",
      hints: { groups: { kind: { label: "Style", default: "primary", values: ["secondary", "ghost", "solid"] } }, text: { name: "label", label: "Label" } },
      scene: `<span class="talos-row" style="gap:.75rem"><button type="button" class="talos-button" data-sandbox-target>Deploy</button><span class="talos-button-group"><button type="button" class="talos-button talos-button--secondary talos-button--sm">Day</button><button type="button" class="talos-button talos-button--secondary talos-button--sm">Week</button></span></span>`,
    },
    ".talos-split-button": {
      purpose: "A main action with a toggle that opens the others.",
      scene: `<span class="talos-split-button"><button type="button" class="talos-button">Deploy</button><button type="button" class="talos-button talos-split-button__toggle" aria-label="More deploy options">▾</button></span>`,
    },
  },
} satisfies Category;
