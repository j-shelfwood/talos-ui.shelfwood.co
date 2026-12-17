import type { Scenario } from "../schema";
import scene from "./talos-date-picker.scene.astro";

export default {
  scene,
  surface: ["value", "min", "max", "weekdays-only", "placement", "locale", "range", "required", "disabled"],
  labels: {
    value: "Date",
    min: "Earliest",
    max: "Latest",
    "weekdays-only": "Weekdays only",
    range: "Pick a range",
  },
} satisfies Scenario;
