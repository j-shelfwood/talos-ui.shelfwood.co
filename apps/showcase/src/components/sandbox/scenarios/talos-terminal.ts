import type { Scenario } from "../schema";
import scene from "./talos-terminal.scene.astro";

export default {
  scene,
  describe: {
    wrap: "long lines wrap with a hanging indent under the prompt instead of scrolling sideways",
  },
} satisfies Scenario;
