import type { Scenario } from "../schema";
import scene from "./talos-rings.scene.astro";

export default {
  scene,
  surface: ["max", "warn", "crit", "invert", "label", "unit"],
  labels: {
    max: "Full turn",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    label: "Caption",
    unit: "Unit",
    static: "Still",
    duration: "Tween (ms)",
  },
} satisfies Scenario;
