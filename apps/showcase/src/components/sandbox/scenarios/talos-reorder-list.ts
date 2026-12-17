import type { Scenario } from "../schema";
import scene from "./talos-reorder-list.scene.astro";

export default {
  scene,
  surface: ["value", "orientation", "disabled", "instructions"],
  labels: { value: "Order", orientation: "Direction", disabled: "Disabled", instructions: "Key help", label: "Accessible name", name: "Field name" },
} satisfies Scenario;
