import type { Scenario } from "../schema";
import scene from "./talos-orbital.scene.astro";

export default {
  scene,
  omit: ["core-label"],
  surface: ["rings", "warn", "crit", "invert", "size", "label", "core-sub", "selected", "state"],
  labels: {
    rings: "Rings",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    size: "Size (px)",
    label: "Core label",
    "core-sub": "Core subline",
    selected: "Selected node id",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    format: "Number format",
  },
} satisfies Scenario;
