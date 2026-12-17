import type { Scenario } from "../schema";
import scene from "./talos-chart.scene.astro";

export default {
  scene,
  surface: ["kind", "stacked", "marks", "legend", "brush", "warn", "crit", "limit", "forecast", "replay", "label", "unit"],
  labels: {
    kind: "Series kind",
    stacked: "Stacking",
    marks: "Point marks",
    legend: "Legend",
    brush: "Drag to zoom",
    warn: "Warning at",
    crit: "Critical at",
    limit: "Limit",
    forecast: "Forecast to limit",
    replay: "Replay on load",
    "x-type": "X axis",
    min: "Lowest",
    max: "Highest",
    invert: "Low is bad",
    duration: "Replay (ms)",
    static: "Still",
    width: "Width (px)",
    height: "Height (px)",
    label: "Caption",
    unit: "Unit",
  },
} satisfies Scenario;
