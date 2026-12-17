import type { Scenario } from "../schema";
import scene from "./talos-menu-button.scene.astro";

export default {
  scene,
  omit: ["static"],
  labels: { open: "Open", placement: "Opens at" },
} satisfies Scenario;
