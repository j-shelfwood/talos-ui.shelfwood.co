import type { Scenario } from "../schema";
import scene from "./talos-picture.scene.astro";

export default {
  scene,
  surface: ["ratio", "fit"],
  labels: { ratio: "Shape (w/h)", fit: "Fill", static: "No fade" },
} satisfies Scenario;
