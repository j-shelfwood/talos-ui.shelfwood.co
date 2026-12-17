import type { Scenario } from "../schema";
import scene from "./talos-alert.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-alert__title", description: "the heading, in the status colour" },
    groups: {
      tone: { label: "Status", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
    },
    omit: ["success", "danger"],
  },
  surface: ["title", "tone", "bare", "animated"],
  describe: {
    tone: "one channel recolours the edge, the inner bar, the icon and the title; success and danger are the older names of nominal and critical",
    bare: "no chamfer: a flat surface with a 2px left status border, for dense stacks",
    animated: "a short fade and settle when the alert is inserted",
  },
} satisfies Scenario;
