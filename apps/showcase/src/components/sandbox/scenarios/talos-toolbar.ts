import type { Scenario } from "../schema";
import scene from "./talos-toolbar.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "trailing", label: "Trailing action", selector: ":scope > .talos-button:last-child", description: "the action after the spacer, flush with the far edge" },
  },
} satisfies Scenario;
