import type { Scenario } from "../schema";
import scene from "./talos-trend.scene.astro";

export default {
  scene,
  surface: ["warn", "crit", "invert", "min", "max", "fill", "label", "unit", "width", "height", "cap", "state"],
  labels: {
    value: "Latest sample",
    data: "Seed series",
    points: "Points",
    min: "Scale bottom",
    max: "Scale top",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    fill: "Shade area",
    cap: "Window (samples)",
    width: "Width (px)",
    height: "Height (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;
