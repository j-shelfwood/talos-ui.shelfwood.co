import type { Scenario } from "../schema";
import scene from "./talos-percentile.scene.astro";

export default {
  scene,
  surface: ["warn", "crit", "invert", "label", "unit", "width", "min", "max", "state"],
  labels: {
    p05: "p5",
    p25: "p25",
    p50: "p50",
    p75: "p75",
    p90: "p90",
    p99: "p99",
    min: "Scale start",
    max: "Scale end",
    warn: "p99 warning at",
    crit: "p99 critical at",
    invert: "Low is bad",
    width: "Width (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;
