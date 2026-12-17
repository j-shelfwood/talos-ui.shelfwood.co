import type { Scenario } from "../schema";
import scene from "./talos-pin.scene.astro";

export default {
  scene,
  surface: ["pinned", "label", "disabled", "value"],
  labels: { pinned: "Pinned", label: "Accessible name", disabled: "Disabled", value: "Submitted value", name: "Field name", static: "Still" },
} satisfies Scenario;
