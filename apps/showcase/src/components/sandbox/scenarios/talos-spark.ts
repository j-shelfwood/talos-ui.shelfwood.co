import type { Scenario } from "../schema";
import scene from "./talos-spark.scene.astro";

export default {
  scene,
  surface: ["warn", "crit", "invert", "fill", "min", "max", "cap", "label", "state"],
  labels: {
    data: "Seed series",
    points: "Points",
    cap: "Window (samples)",
    min: "Scale bottom",
    max: "Scale top",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    fill: "Shade area",
    label: "Accessible name",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;
