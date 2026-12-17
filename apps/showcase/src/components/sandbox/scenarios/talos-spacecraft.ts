import type { Scenario } from "../schema";
import scene from "./talos-spacecraft.scene.astro";

export default {
  scene,
  surface: ["selected", "eclipse", "label", "state"],
  labels: {
    selected: "Selected part",
    eclipse: "In eclipse",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    format: "Number format",
  },
} satisfies Scenario;
