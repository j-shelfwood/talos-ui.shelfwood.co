import type { Scenario } from "../schema";
import scene from "./talos-arc-picker.scene.astro";

export default {
  scene,
  live: false,
  surface: ["value", "step", "warn", "crit", "invert", "unit", "sweep", "size", "required", "disabled"],
  labels: {
    value: "Level",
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
  },
} satisfies Scenario;
