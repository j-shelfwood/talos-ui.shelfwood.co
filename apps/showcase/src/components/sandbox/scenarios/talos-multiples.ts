import type { Scenario } from "../schema";
import scene from "./talos-multiples.scene.astro";

export default {
  scene,
  surface: ["columns", "scale", "kind", "warn", "crit", "invert", "height", "min", "max", "label", "unit"],
  labels: {
    columns: "Columns",
    scale: "Scale",
    kind: "Cell kind",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    height: "Cell height (px)",
    min: "Lowest",
    max: "Highest",
    label: "Caption",
    unit: "Unit",
    "x-type": "X axis",
  },
} satisfies Scenario;
