import type { Scenario } from "../schema";
import scene from "./talos-flag.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Label", description: "the tag's text (Tag's default slot)" },
    groups: {
      tone: { label: "Tone", default: "neutral", values: ["active", "muted", "warning", "danger"] },
    },
  },
  describe: {
    tone: "edge, fill and colour: active a strong edge, muted a dimmer label, warning and danger their band colours (Tag has no prop for it; add the class)",
    size: "sm hugs one text line with less padding (Tag's `size`)",
  },
} satisfies Scenario;
