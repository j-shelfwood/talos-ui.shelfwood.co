import type { Scenario } from "../schema";
import scene from "./talos-toast.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-toast__title", description: "the heading, in the status colour" },
    groups: {
      status: { label: "Tone", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
    },
    omit: ["success", "danger"],
  },
  describe: {
    status: "one channel recolours the cut edge, the left bar, the icon and the title; success and danger are the older names of nominal and critical",
  },
} satisfies Scenario;
