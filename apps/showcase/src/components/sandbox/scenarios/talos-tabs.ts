import type { Scenario } from "../schema";
import scene from "./talos-tabs.scene.astro";

export default {
  scene,
  describe: {
    segmented: "boxed segments on the chamfer engine with hairline dividers; the selected one fills instead of taking the underline",
  },
} satisfies Scenario;
