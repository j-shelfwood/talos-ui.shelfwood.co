import type { Scenario } from "../schema";
import scene from "./talos-color-picker.scene.astro";

export default {
  scene,
  surface: ["value", "required", "disabled"],
  labels: { value: "Colour (#rrggbb)" },
} satisfies Scenario;
