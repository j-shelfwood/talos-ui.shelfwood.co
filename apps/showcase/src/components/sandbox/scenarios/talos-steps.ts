import type { Scenario } from "../schema";
import scene from "./talos-steps.scene.astro";

export default {
  scene,
  describe: {
    vertical: "nodes in a column with labels to the right, the connector running down; labels wrap",
  },
} satisfies Scenario;
