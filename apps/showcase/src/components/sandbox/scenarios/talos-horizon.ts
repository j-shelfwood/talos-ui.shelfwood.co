import type { Scenario } from "../schema";
import scene from "./talos-horizon.scene.astro";

export default {
  scene,
  surface: ["bands", "max", "row-height", "width", "label", "unit"],
  labels: {
    bands: "Folds",
    max: "Full stack at",
    "row-height": "Row height (px)",
    width: "Width (px)",
    label: "Caption",
    unit: "Unit",
    "x-type": "X axis",
  },
} satisfies Scenario;
