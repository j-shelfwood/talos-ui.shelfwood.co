import type { Scenario } from "../schema";
import scene from "./talos-action.scene.astro";

export default {
  scene,
  surface: ["state", "busy-label", "done-label", "failed-label", "reset"],
  labels: {
    state: "Phase",
    "busy-label": "Busy label",
    "done-label": "Done label",
    "failed-label": "Failed label",
    reset: "Back to idle after (ms)",
    static: "Still",
  },
} satisfies Scenario;
