import type { Scenario } from "../schema";
import scene from "./talos-toggle.scene.astro";

export default {
  scene,
  live: false,
  surface: ["options", "value", "multiple", "disabled", "label"],
  labels: {
    options: "Options",
    value: "Selected",
    multiple: "Several at once",
    disabled: "Disabled",
    label: "Accessible name",
    name: "Form field name",
  },
} satisfies Scenario;
