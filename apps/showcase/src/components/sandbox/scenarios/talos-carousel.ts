import type { Scenario } from "../schema";
import scene from "./talos-carousel.scene.astro";

export default {
  scene,
  surface: ["index", "per-view", "loop", "autoplay", "static"],
  labels: { index: "Slide (0-based)", "per-view": "Slides in view", loop: "Wrap at the ends", autoplay: "Rotate every (ms)", static: "No motion" },
} satisfies Scenario;
