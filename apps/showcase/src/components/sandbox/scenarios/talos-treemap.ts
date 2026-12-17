import type { Scenario } from "../schema";
import scene from "./talos-treemap.scene.astro";

export default {
  scene,
  surface: ["ratio", "warn", "crit", "invert", "label", "unit", "format"],
  labels: {
    ratio: "Aspect ratio",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    label: "Caption",
    unit: "Unit",
    format: "Number format",
    static: "Still",
    duration: "Tween (ms)",
  },
} satisfies Scenario;
