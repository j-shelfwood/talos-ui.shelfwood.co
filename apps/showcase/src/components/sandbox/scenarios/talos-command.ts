import type { Scenario } from "../schema";
import scene from "./talos-command.scene.astro";

export default {
  scene,
  surface: ["placeholder", "empty-label", "hotkey", "server"],
  labels: { "empty-label": "No-match text", server: "Server filters" },
} satisfies Scenario;
