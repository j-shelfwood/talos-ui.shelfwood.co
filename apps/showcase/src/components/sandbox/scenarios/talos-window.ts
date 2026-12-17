import type { Scenario } from "../schema";
import scene from "./talos-window.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-window__title", description: "the window name; truncates" },
    groups: {
      frame: { label: "Frame", default: "standard", values: ["inset", "flush"] },
    },
    omit: ["__dot--critical", "__dot--nominal", "__dot--warning"],
  },
  describe: {
    frame: "standard: own edge, fill and house cuts; inset: sunken fill and flag-size cuts inside a panel; flush: no frame, the host draws it",
  },
} satisfies Scenario;
