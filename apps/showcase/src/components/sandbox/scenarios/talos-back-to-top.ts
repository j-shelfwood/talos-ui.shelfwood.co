import type { Scenario } from "../schema";
import scene from "./talos-back-to-top.scene.astro";

export default {
  scene,
  pageScroll: true,
  labels: { threshold: "Show after (px)", label: "Accessible name", target: "Focus target (id)" },
} satisfies Scenario;
