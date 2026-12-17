import type { Scenario } from "../schema";
import scene from "./talos-ridge.scene.astro";

export default {
  scene,
  surface: ["overlap", "row-height", "min", "max", "width", "label", "unit"],
  labels: {
    overlap: "Overlap (rows)",
    "row-height": "Row height (px)",
    min: "Lowest",
    max: "Highest",
    width: "Width (px)",
    label: "Caption",
    unit: "Unit",
  },
} satisfies Scenario;
