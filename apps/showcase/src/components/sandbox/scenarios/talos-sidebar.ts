import type { Scenario } from "../schema";
import scene from "./talos-sidebar.scene.astro";

export default {
  scene,
  describe: {
    collapsed: "narrows the rail to 3.5rem: labels and group headings fold away, icons and the active tick stay",
  },
} satisfies Scenario;
