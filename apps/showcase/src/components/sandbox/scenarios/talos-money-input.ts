import type { Scenario } from "../schema";
import scene from "./talos-money-input.scene.astro";

export default {
  scene,
  surface: ["value", "currency", "locale", "step", "min", "max", "required", "readonly", "disabled", "aria-invalid"],
  labels: {
    value: "Amount",
    min: "Lowest",
    max: "Highest",
    step: "Step (shows the buttons)",
    precision: "Decimals",
    "aria-invalid": "Invalid (server)",
  },
} satisfies Scenario;
