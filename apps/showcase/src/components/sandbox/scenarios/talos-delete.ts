import type { Scenario } from "../schema";
import scene from "./talos-delete.scene.astro";

export default {
  scene,
  surface: ["window", "undo-label", "done-label"],
  labels: {
    window: "Undo window (ms)",
    "undo-label": "Undo label",
    "done-label": "Done label",
    "pending-label": "Announced on press",
    "restored-label": "Announced on undo",
  },
} satisfies Scenario;
