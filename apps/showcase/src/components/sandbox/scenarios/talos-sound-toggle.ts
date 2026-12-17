import type { Scenario } from "../schema";
import scene from "./talos-sound-toggle.scene.astro";

export default {
  scene,
  labels: { label: "Label", disabled: "Disabled" },
} satisfies Scenario;
