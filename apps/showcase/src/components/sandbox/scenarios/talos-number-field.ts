import type { Scenario } from "../schema";
import scene from "./talos-number-field.scene.astro";

export default {
  scene,
  surface: ["value", "min", "max", "step", "precision", "required", "readonly", "disabled", "aria-invalid"],
  labels: {
    value: "Number",
    min: "Lowest",
    max: "Highest",
    step: "Step",
    precision: "Decimals",
    "aria-invalid": "Invalid (server)",
  },
} satisfies Scenario;
