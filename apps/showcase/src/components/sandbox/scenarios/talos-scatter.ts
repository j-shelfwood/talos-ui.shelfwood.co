import type { Scenario } from "../schema";
import scene from "./talos-scatter.scene.astro";

export default {
  scene,
  surface: ["fit", "legend", "size-max", "x-label", "y-label", "min", "max", "x-min", "x-max", "label", "unit"],
  labels: {
    fit: "Fitted line",
    legend: "Legend",
    "size-max": "Largest mark (px)",
    "x-label": "X title",
    "y-label": "Y title",
    min: "Y lowest",
    max: "Y highest",
    "x-min": "X lowest",
    "x-max": "X highest",
    label: "Caption",
    unit: "Unit",
    width: "Width (px)",
    height: "Height (px)",
    "x-type": "X axis",
  },
} satisfies Scenario;
