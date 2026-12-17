import type { Scenario } from "../schema";
import scene from "./talos-dialog.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-dialog__title", description: "the dialog's heading, its accessible name" },
    groups: {
      size: { label: "Width", default: "md", values: ["sm", "lg", "full"] },
    },
    attributes: [{ name: "open", description: "shown in place (non-modal); the Delete run button opens it as a modal instead" }],
  },
  describe: {
    size: "sm 24rem, md 32rem, lg 48rem; full is 48rem and fills the whole viewport below 640px",
  },
} satisfies Scenario;
