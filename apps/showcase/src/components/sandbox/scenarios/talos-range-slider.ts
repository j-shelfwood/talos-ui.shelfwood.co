import type { Scenario } from "../schema";
import scene from "./talos-range-slider.scene.astro";

export default {
  scene,
  surface: ["value", "min", "max", "step", "unit", "format", "disabled"],
  labels: {
    value: "Low,high",
    min: "Lowest",
    max: "Highest",
    "low-label": "Low thumb name",
    "high-label": "High thumb name",
  },
} satisfies Scenario;
