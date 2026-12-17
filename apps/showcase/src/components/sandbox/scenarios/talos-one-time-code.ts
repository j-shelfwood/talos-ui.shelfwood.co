import type { Scenario } from "../schema";
import scene from "./talos-one-time-code.scene.astro";

export default {
  scene,
  surface: ["value", "length", "mode", "required", "disabled", "aria-invalid"],
  labels: {
    value: "Code",
    length: "Cells",
    mode: "Characters",
    "aria-invalid": "Wrong code (server)",
  },
} satisfies Scenario;
