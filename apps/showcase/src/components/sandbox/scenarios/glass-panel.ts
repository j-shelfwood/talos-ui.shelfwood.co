import type { Scenario } from "../schema";
import scene from "./glass-panel.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "heading", label: "Heading", selector: "h3", description: "the panel's heading" },
    groups: {
      variant: { label: "Variant", default: "default", values: ["navbar-dense", "reading"] },
    },
  },
  describe: {
    variant: "navbar-dense: darker fill, brighter edge for compact bars; reading: 24px cuts, darker fill and generous padding for long text",
  },
} satisfies Scenario;
