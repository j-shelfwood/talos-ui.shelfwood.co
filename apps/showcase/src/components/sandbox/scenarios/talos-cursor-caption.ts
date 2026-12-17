import type { Scenario } from "../schema";
import scene from "./talos-cursor-caption.scene.astro";

export default {
  scene,
  labels: { caption: "Region caption", offset: "Offset (px)" },
} satisfies Scenario;
