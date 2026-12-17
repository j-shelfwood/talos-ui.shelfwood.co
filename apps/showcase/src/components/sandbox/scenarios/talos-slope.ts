import type { Scenario } from "../schema";
import scene from "./talos-slope.scene.astro";

export default {
  scene,
  surface: ["rank", "min", "max", "width", "height", "label", "unit"],
  labels: {
    rank: "Plot places",
    min: "Lowest",
    max: "Highest",
    width: "Width (px)",
    height: "Height (px)",
    label: "Caption",
    unit: "Unit",
    "x-type": "X axis",
  },
} satisfies Scenario;
