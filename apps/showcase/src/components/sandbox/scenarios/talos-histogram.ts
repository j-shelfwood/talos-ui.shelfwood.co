import type { Scenario } from "../schema";
import scene from "./talos-histogram.scene.astro";

export default {
  scene,
  surface: ["bins", "warn", "crit", "invert", "min", "max", "label", "state"],
  labels: {
    bins: "Buckets",
    min: "Scale start",
    max: "Scale end",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;
