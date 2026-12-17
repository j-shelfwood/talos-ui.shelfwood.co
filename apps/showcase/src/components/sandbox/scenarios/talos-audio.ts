import type { Scenario } from "../schema";
import scene from "./talos-audio.scene.astro";

export default {
  scene,
  surface: ["src", "label", "preload"],
  labels: { src: "Recording URL", label: "Player name", preload: "Preload" },
} satisfies Scenario;
