import type { Scenario } from "../schema";
import scene from "./talos-private.scene.astro";

export default {
  scene,
  labels: { revealed: "Revealed", mode: "Reveal by" },
} satisfies Scenario;
