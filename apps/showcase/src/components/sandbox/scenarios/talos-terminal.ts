import type { Scenario } from "../schema";
import scene from "./talos-terminal.scene.astro";

export default {
  scene,
  hints: {
    omit: ["__line--cmd", "__line--dim", "__line--err", "__line--hl", "__line--ok", "__line--out", "__line--warn"],
  },
  describe: {
    wrap: "long lines wrap with a hanging indent under the prompt instead of scrolling sideways",
  },
} satisfies Scenario;
