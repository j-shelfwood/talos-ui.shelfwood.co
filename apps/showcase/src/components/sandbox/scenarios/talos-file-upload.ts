import type { Scenario } from "../schema";
import scene from "./talos-file-upload.scene.astro";

export default {
  scene,
  surface: ["accept", "multiple", "max-size", "button-label", "required", "disabled"],
  labels: {
    accept: "Accepted types",
    multiple: "Several files",
    "max-size": "Largest file (bytes)",
    "button-label": "Button text",
  },
} satisfies Scenario;
