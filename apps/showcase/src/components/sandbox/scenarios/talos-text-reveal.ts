import type { Scenario } from "../schema";
import scene from "./talos-text-reveal.scene.astro";

export default {
  scene,
  labels: { by: "Reveal by", step: "Stagger (ms)", duration: "Each unit (ms)", trigger: "Start" },
} satisfies Scenario;
