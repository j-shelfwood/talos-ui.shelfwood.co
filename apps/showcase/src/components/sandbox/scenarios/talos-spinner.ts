import type { Scenario } from "../schema";
import scene from "./talos-spinner.scene.astro";

export default {
  scene,
  describe: {
    size: "diameter through --talos-spinner-size: sm 14px, md 20px, lg 32px; the 2px border stays",
  },
} satisfies Scenario;
