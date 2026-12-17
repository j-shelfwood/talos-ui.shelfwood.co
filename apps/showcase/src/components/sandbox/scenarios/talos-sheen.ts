import type { Scenario } from "../schema";
import scene from "./talos-sheen.scene.astro";

export default {
  scene,
  labels: {
    selector: "Tracks",
    radius: "Radius (informational)",
  },
} satisfies Scenario;
