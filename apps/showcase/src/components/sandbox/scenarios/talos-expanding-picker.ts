import type { Scenario } from "../schema";
import scene from "./talos-expanding-picker.scene.astro";

export default {
  scene,
  surface: ["value", "choose-label", "required", "disabled", "static"],
  labels: {
    value: "Chosen option",
    "choose-label": "Choose button text",
    static: "Still",
  },
} satisfies Scenario;
