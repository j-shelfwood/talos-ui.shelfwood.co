import type { Scenario } from "../schema";
import scene from "./talos-stat.block.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "value", label: "Value", selector: ".talos-stat__value", description: "the figure, large and tabular" },
    parts: {
      __delta: { label: "Delta" },
    },
  },
  describe: {
    delta: "direction of the change: up is ▲ in success, down ▼ in danger, none a neutral line without a glyph",
    compact: "smaller label and value, tighter padding, no sub-line: for a dense strip",
  },
} satisfies Scenario;
