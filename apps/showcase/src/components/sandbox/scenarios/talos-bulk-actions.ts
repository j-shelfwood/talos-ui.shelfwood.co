import type { Scenario } from "../schema";
import scene from "./talos-bulk-actions.scene.astro";

export default {
  scene,
  surface: ["count-label", "for", "select", "label"],
  labels: { for: "Table or list (id)", select: "Row checkboxes (selector)", "count-label": "Count text", label: "Accessible name", "cleared-label": "Announced on clear" },
} satisfies Scenario;
