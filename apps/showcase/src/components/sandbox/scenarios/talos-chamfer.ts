import type { Scenario } from "../schema";
import scene from "./talos-chamfer.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      shape: { label: "Shape", default: "panel", values: ["md", "sm", "btn", "flag"] },
    },
  },
  describe: {
    shape: "which corners are cut and how deep: panel 14px top-right and bottom-left, md 10px, sm 8px, btn 10px bottom-right, flag 8px top-right",
  },
} satisfies Scenario;
