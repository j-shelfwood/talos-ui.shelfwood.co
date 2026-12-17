import type { Scenario } from "../schema";
import scene from "./talos-crop.scene.astro";

export default {
  scene,
  surface: ["aspect", "value", "min-size", "required", "disabled"],
  labels: { aspect: "Shape lock", value: "Box (x y w h)", "min-size": "Smallest side (px)" },
} satisfies Scenario;
