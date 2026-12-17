import type { Scenario } from "../schema";
import scene from "./talos-bars.scene.astro";

export default {
  scene,
  surface: ["orientation", "ranked", "warn", "crit", "invert", "min", "max", "label", "unit", "format"],
  labels: {
    orientation: "Direction",
    ranked: "Ranked",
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
