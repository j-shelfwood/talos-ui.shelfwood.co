import type { Scenario } from "../schema";
import scene from "./talos-time-picker.scene.astro";

export default {
  scene,
  surface: ["value", "step", "min", "max", "hour-cycle", "locale", "required", "disabled"],
  labels: {
    value: "Time (HH:MM)",
    step: "Minute step",
    min: "Earliest",
    max: "Latest",
    "hour-cycle": "Clock",
  },
} satisfies Scenario;
