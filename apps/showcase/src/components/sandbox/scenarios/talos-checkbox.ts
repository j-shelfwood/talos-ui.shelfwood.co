import type { Scenario } from "../schema";
import scene from "./talos-checkbox.scene.astro";

export default {
  scene,
  hints: {
    attributes: [
      { name: "checked", label: "Checked", description: "the starting state; a click changes it and the form follows" },
      { name: "required", description: "unchecked blocks the submit; the edge goes dashed once the person has touched it" },
      { name: "disabled", description: "dims to 0.45, blocks the pointer and leaves the box out of the submit" },
    ],
  },
} satisfies Scenario;
