import type { Scenario } from "../schema";
import scene from "./talos-phone-number.scene.astro";

export default {
  scene,
  surface: ["value", "country", "countries", "locale", "placeholder", "required", "disabled", "aria-invalid"],
  labels: {
    value: "Number (E.164)",
    countries: "Countries offered",
    "aria-invalid": "Invalid (server)",
  },
} satisfies Scenario;
