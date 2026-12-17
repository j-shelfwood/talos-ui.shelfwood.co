import type { Scenario } from "../schema";
import scene from "./talos-compass.scene.astro";

export default {
  scene,
  surface: ["heading", "target", "warn", "crit", "label", "size", "state"],
  labels: {
    heading: "Heading (°)",
    target: "Target bearing (°)",
    warn: "Warning off by (°)",
    crit: "Critical off by (°)",
    invert: "Low is bad",
    size: "Size (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;
