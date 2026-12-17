import type { Scenario } from "../schema";
import scene from "./talos-swarm.scene.astro";

export default {
  scene,
  surface: ["radius", "legend", "min", "max", "width", "height", "label", "unit"],
  labels: {
    radius: "Dot radius (px)",
    legend: "Legend",
    min: "Lowest",
    max: "Highest",
    width: "Width (px)",
    height: "Height (px)",
    label: "Caption",
    unit: "Unit",
    data: "Values",
  },
} satisfies Scenario;
