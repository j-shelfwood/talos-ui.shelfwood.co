import type { Scenario } from "../schema";
import scene from "./talos-combobox.scene.astro";

export default {
  scene,
  surface: ["multiple", "searchable", "required", "disabled", "placeholder", "aria-invalid"],
  labels: {
    "aria-invalid": "Invalid (server)",
  },
} satisfies Scenario;
