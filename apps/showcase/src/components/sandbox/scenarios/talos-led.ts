import type { Scenario } from "../schema";
import scene from "./talos-led.scene.astro";

export default {
  scene,
  surface: ["state", "live", "value", "warn", "crit", "invert", "size", "label"],
  labels: {
    state: "State",
    live: "Pulse (reporting)",
    value: "Reading",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    size: "Size (px)",
    label: "Accessible name",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
