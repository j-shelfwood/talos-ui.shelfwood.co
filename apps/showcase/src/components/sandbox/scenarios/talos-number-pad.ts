import type { Scenario } from "../schema";
import scene from "./talos-number-pad.scene.astro";

export default {
  scene,
  surface: ["value", "max", "max-length", "placeholder", "locale", "required", "disabled"],
  labels: {
    value: "Number",
    max: "Largest",
    "max-length": "Most digits",
  },
} satisfies Scenario;
