import type { Scenario } from "../schema";
import scene from "./talos-rating.scene.astro";

export default {
  scene,
  surface: ["value", "max", "step", "required", "readonly", "disabled"],
  labels: {
    value: "Score",
    max: "Marks",
    step: "Step (1 or 0.5)",
  },
} satisfies Scenario;
