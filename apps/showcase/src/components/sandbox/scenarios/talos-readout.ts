import type { Scenario } from "../schema";
import scene from "./talos-readout.scene.astro";

export default {
  scene,
  surface: ["value", "warn", "crit", "invert", "label", "unit", "duration", "state"],
  labels: {
    value: "Value",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    duration: "Decode (ms)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
