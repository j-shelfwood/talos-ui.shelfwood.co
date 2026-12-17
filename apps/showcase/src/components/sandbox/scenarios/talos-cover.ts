import type { Scenario } from "../schema";
import scene from "./talos-cover.scene.astro";

export default {
  scene,
  labels: { open: "Uncovered", from: "Slides to", label: "Accessible name" },
} satisfies Scenario;
