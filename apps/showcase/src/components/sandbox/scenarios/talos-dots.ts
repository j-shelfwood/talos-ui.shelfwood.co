import type { Scenario } from "../schema";
import scene from "./talos-dots.scene.astro";

export default {
  scene,
  surface: ["value", "total", "warn", "crit", "invert", "label", "state"],
  labels: {
    value: "Lit",
    total: "Total",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;
