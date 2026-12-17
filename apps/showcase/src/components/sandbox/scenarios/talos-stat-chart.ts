import type { Scenario } from "../schema";
import scene from "./talos-stat-chart.scene.astro";

export default {
  scene,
  surface: ["open", "warn", "crit", "invert", "label", "unit", "min", "max", "static"],
  labels: {
    open: "Chart open",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    label: "Caption",
    unit: "Unit",
    min: "Lowest",
    max: "Highest",
    static: "Still",
    duration: "Replay (ms)",
    data: "Readings",
    "x-type": "X axis",
  },
} satisfies Scenario;
