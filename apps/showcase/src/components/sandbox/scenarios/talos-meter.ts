import type { Scenario } from "../schema";
import scene from "./talos-meter.scene.astro";

export default {
  scene,
  surface: ["value", "warn", "crit", "invert", "ticks", "compact", "label", "unit", "width", "state"],
  labels: {
    value: "Reading",
    min: "Lowest",
    max: "Highest",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    ticks: "Threshold ticks",
    compact: "Micro bar",
    width: "Width (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;
