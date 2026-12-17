import type { Scenario } from "../schema";
import scene from "./talos-share.scene.astro";

export default {
  scene,
  surface: ["shape", "label", "unit", "value", "max", "warn", "crit", "invert"],
  labels: {
    shape: "Shape",
    label: "Caption",
    unit: "Unit",
    value: "One share",
    max: "Whole",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    static: "Still",
    duration: "Tween (ms)",
  },
} satisfies Scenario;
