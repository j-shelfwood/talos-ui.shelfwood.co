import type { Scenario } from "../schema";
import scene from "./talos-badge.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Label", description: "the chip's text, set in uppercase by the CSS" },
    groups: {
      status: { label: "Status", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
    },
    omit: ["neutral", "success", "danger"],
  },
  surface: ["label", "status", "dot", "solid", "size"],
  describe: {
    status: "one colour for text, tint and border; success and danger are the older names of nominal and critical",
    dot: "a lit 6px point in the status colour before the label",
    solid: "the status colour as the fill, background-coloured text: the loud chip",
    size: "sm tightens padding, font and tracking for dense rows",
  },
} satisfies Scenario;
