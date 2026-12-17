import type { Scenario } from "../schema";
import scene from "./talos-odometer.scene.astro";

export default {
  scene,
  surface: ["value", "group", "digits", "label", "unit", "duration", "state"],
  labels: {
    value: "Total",
    group: "Thousands separators",
    digits: "Minimum digits",
    duration: "Roll (ms)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
