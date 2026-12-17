import type { Scenario } from "../schema";
import scene from "./talos-ticker.scene.astro";

export default {
  scene,
  surface: ["cap", "label", "duration", "state"],
  labels: {
    cap: "Window (events)",
    duration: "Slide in (ms)",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
