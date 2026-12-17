import type { Scenario } from "../schema";
import scene from "./talos-stat.scene.astro";

export default {
  scene,
  surface: ["value", "warn", "crit", "invert", "label", "unit", "precision", "duration", "state"],
  labels: {
    value: "Reading",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    precision: "Decimals",
    duration: "Count (ms)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
