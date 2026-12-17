import type { Scenario } from "../schema";
import scene from "./talos-filter-toolbar.scene.astro";

export default {
  scene,
  surface: ["value", "summary", "empty-label", "disabled"],
  labels: { value: "Active filters", summary: "Summary", "empty-label": "Summary with none", disabled: "Disabled", label: "Accessible name", name: "Field name" },
} satisfies Scenario;
