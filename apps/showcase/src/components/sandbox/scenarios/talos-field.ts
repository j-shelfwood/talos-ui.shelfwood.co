import type { Scenario } from "../schema";
import scene from "./talos-field.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "help", label: "Help line", selector: ".talos-field__help", description: "the metadata line under the control" },
    groups: {
      state: { label: "State", default: "neutral", values: ["error", "success"] },
    },
  },
  describe: {
    state: "one class on the field recolours the nested control's edge: danger for error, success for a checked value",
  },
} satisfies Scenario;
