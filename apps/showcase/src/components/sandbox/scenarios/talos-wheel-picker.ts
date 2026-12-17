import type { Scenario } from "../schema";
import scene from "./talos-wheel-picker.scene.astro";

export default {
  scene,
  surface: ["value", "options", "min", "max", "step", "rows", "unit", "disabled"],
  labels: {
    value: "Selected row",
    options: "Rows (value:Label, …)",
    min: "First number",
    max: "Last number",
    step: "Number step",
    rows: "Visible rows",
    static: "Still",
  },
} satisfies Scenario;
