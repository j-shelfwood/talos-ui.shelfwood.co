import type { Scenario } from "../schema";
import scene from "./talos-radio.scene.astro";

export default {
  scene,
  hints: {
    attributes: [
      { name: "checked", label: "Checked", description: "the starting choice; checking one radio unchecks the others of its name" },
      { name: "required", description: "no choice in the group blocks the submit" },
      { name: "disabled", description: "dims to 0.45 and takes this option out of the group" },
    ],
  },
} satisfies Scenario;
