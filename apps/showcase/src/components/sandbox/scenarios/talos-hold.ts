import type { Scenario } from "../schema";
import scene from "./talos-hold.scene.astro";

export default {
  scene,
  surface: ["duration", "hint", "done-label", "reset"],
  labels: {
    duration: "Hold for (ms)",
    hint: "Hint",
    "done-label": "Done label",
    reset: "Back to idle after (ms)",
  },
} satisfies Scenario;
