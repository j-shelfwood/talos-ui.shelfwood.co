import type { Scenario } from "../schema";
import scene from "./talos-waterfall.scene.astro";

export default {
  scene,
  surface: ["total-label", "warn", "crit", "invert", "min", "max", "label", "unit", "format"],
  labels: {
    "total-label": "Closing label",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    min: "Scale start",
    max: "Scale end",
    label: "Caption",
    unit: "Unit",
    format: "Number format",
    static: "Still",
    duration: "Tween (ms)",
  },
} satisfies Scenario;
