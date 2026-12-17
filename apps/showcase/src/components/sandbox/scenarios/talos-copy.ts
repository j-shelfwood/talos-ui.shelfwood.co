import type { Scenario } from "../schema";
import scene from "./talos-copy.scene.astro";

export default {
  scene,
  surface: ["for", "value", "done-label", "failed-label", "state"],
  labels: {
    for: "Copy from (id)",
    value: "Text to copy",
    "done-label": "Done label",
    "failed-label": "Failed label",
    "busy-label": "Busy label",
    state: "Phase",
    reset: "Back to idle after (ms)",
  },
} satisfies Scenario;
