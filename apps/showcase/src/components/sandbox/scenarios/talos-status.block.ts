import type { Scenario } from "../schema";
import scene from "./talos-status.block.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Label", selector: ".talos-status__item", description: "the state in words" },
    parts: {
      __item: { label: "State", values: ["online", "degraded", "offline", "idle"] },
    },
  },
  describe: {
    item: "the dot's colour and motion: online, degraded and offline pulse in success, warning and danger; idle is steady and muted (nominal, warning and critical are the severity names of the first three)",
  },
} satisfies Scenario;
