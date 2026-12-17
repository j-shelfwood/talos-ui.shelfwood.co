import type { Scenario } from "../schema";
import scene from "./talos-flow.scene.astro";

export default {
  scene,
  surface: ["rate", "max", "warn", "crit", "invert", "reverse", "curve", "width", "height", "state"],
  labels: {
    rate: "Throughput",
    label: "Accessible name",
    max: "Full speed at",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    reverse: "Reverse direction",
    curve: "Bow (px)",
    width: "Width (px)",
    height: "Height (px)",
    x1: "Start x",
    y1: "Start y",
    x2: "End x",
    y2: "End y",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;
