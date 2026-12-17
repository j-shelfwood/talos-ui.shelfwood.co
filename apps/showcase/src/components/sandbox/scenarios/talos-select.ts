import type { Scenario } from "../schema";
import scene from "./talos-select.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      state: { label: "State", default: "neutral", values: ["error", "success"] },
      size: { label: "Size", default: "auto", values: ["sm", "md", "lg"] },
    },
    attributes: [
      { name: "required", description: "an empty first option blocks the submit" },
      { name: "disabled", description: "dims to 0.5, blocks the cursor and leaves the value out of the submit" },
    ],
  },
  describe: {
    state: "the edge in the state colour: danger for error, success for a checked value",
    size: "auto keeps the padding-driven height; sm 36px, md 40px, lg 48px match the button heights",
  },
} satisfies Scenario;
