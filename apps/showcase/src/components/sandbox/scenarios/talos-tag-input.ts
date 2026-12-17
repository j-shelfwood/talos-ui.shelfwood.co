import type { Scenario } from "../schema";
import scene from "./talos-tag-input.scene.astro";

export default {
  scene,
  surface: ["value", "max", "placeholder", "required", "disabled", "aria-invalid"],
  labels: {
    value: "Tags (comma list)",
    max: "Most tags",
    "aria-invalid": "Invalid (server)",
  },
} satisfies Scenario;
