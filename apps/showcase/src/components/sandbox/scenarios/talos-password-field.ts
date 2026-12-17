import type { Scenario } from "../schema";
import scene from "./talos-password-field.scene.astro";

export default {
  scene,
  surface: ["strength", "strength-labels", "show-label", "hide-label", "caps-label"],
  labels: {
    strength: "Strength meter",
    "strength-labels": "Strength words (0-4)",
    "show-label": "Reveal button name",
    "hide-label": "Hide button name",
    "caps-label": "Caps Lock hint",
  },
} satisfies Scenario;
