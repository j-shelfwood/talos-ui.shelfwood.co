import type { Scenario } from "../schema";
import scene from "./talos-button.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Label", selector: ".talos-button__label", description: "the button's text" },
    groups: {
      style: { label: "Style", default: "primary", values: ["secondary", "ghost", "solid"] },
    },
    attributes: [{ name: "disabled", description: "dims to 0.5 and blocks pointer events" }],
  },
  labels: { loading: "Working" },
  describe: {
    style: "emphasis through edge and fill, never hue: primary, a dimmer secondary, a transparent ghost, a loud solid",
    size: "height and padding: xs 1.75rem, sm 2.25rem, md 2.5rem, lg 3rem",
    loading: "a running task: the label keeps its width and hides under a square spinner",
  },
} satisfies Scenario;
