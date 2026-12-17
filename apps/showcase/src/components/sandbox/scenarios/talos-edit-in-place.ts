import type { Scenario } from "../schema";
import scene from "./talos-edit-in-place.scene.astro";

export default {
  scene,
  surface: ["value", "editing", "placeholder", "maxlength", "required", "disabled"],
  labels: {
    value: "Text",
    editing: "Field open",
    maxlength: "Longest text",
    "edit-label": "Action word",
  },
} satisfies Scenario;
