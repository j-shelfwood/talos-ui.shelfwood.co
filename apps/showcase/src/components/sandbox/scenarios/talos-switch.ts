import type { Scenario } from "../schema";
import scene from "./talos-switch.scene.astro";

export default {
  scene,
  hints: {
    attributes: [
      { name: "checked", label: "On", description: "the starting state; a click changes it and the form follows" },
      { name: "disabled", description: "dims to 0.45, blocks the pointer and leaves the switch out of the submit" },
    ],
  },
} satisfies Scenario;
