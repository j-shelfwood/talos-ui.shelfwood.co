import type { Scenario } from "../schema";
import scene from "./talos-has-tooltip.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      side: { label: "Side", default: "top", values: ["bottom"] },
      align: { label: "Align", default: "center", values: ["start", "end"] },
    },
  },
  describe: {
    side: "above the trigger, or below it",
    align: "centred on the trigger, or flush with its start or end edge",
  },
} satisfies Scenario;
