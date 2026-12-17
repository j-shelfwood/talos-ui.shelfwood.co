import type { Scenario } from "../schema";
import scene from "./talos-gauge.scene.astro";

export default {
  scene,
  surface: ["value", "warn", "crit", "invert", "label", "unit", "sweep", "size", "state"],
  labels: {
    value: "Reading",
    min: "Lowest",
    max: "Highest",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    sweep: "Arc (degrees)",
    size: "Size (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;
