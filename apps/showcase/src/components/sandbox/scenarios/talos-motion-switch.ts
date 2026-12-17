import type { Scenario } from "../schema";
import scene from "./talos-motion-switch.scene.astro";

export default {
  scene,
  live: false,
  labels: { label: "Label" },
} satisfies Scenario;
