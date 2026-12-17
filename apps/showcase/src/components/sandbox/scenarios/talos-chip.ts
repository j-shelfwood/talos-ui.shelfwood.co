import type { Scenario } from "../schema";
import scene from "./talos-chip.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-chip__title", description: "the entity name; truncates first" },
    groups: {
      tone: { label: "Tone", default: "neutral", values: ["nominal", "warning", "critical", "info", "muted"] },
    },
    attributes: [{ name: "disabled", description: "dims the chip; a disabled button chip is no target" }],
  },
  describe: {
    tone: "one colour channel for the kind, the dot, the edge and a faint fill: the band names, info, or a muted chip",
    solid: "filled with the tone, text in the page colour: the loud chip",
    size: "sm for dense rows: tighter padding, a smaller cut and dot",
  },
} satisfies Scenario;
