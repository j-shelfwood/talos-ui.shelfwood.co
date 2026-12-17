import type { Scenario } from "../schema";
import scene from "./talos-skeleton.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      shape: { label: "Shape", default: "block", values: ["text", "circle"] },
    },
  },
  describe: {
    shape: "block: 1.5rem tall, full width; text: a 0.8em line with a gap below; circle: a 2.5rem round slot",
  },
} satisfies Scenario;
