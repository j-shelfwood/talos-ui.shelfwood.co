import type { Scenario } from "../schema";
import scene from "./talos-download.scene.astro";

export default {
  scene,
  surface: ["href", "filename", "busy-label", "done-label", "failed-label", "state"],
  labels: {
    href: "File URL",
    filename: "Save as",
    "busy-label": "Busy label",
    "done-label": "Done label",
    "failed-label": "Failed label",
    state: "Phase",
  },
} satisfies Scenario;
