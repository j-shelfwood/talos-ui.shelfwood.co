import type { Scenario } from "../schema";
import scene from "./talos-avatar.scene.astro";

export default {
  scene,
  hints: {
    parts: {
      __status: { label: "Presence", values: ["online", "warning", "offline"] },
    },
  },
  surface: ["size", "ring", "status"],
  labels: { ring: "Bright edge" },
  describe: {
    size: "tile size through --talos-avatar-size: sm 1.75rem, md 2.5rem, lg 3.5rem; initials scale with it",
    ring: "the brighter --edge-strong hairline: the current user, or the one that matters here",
    status: "the corner dot: none is muted, then success, warning, danger (nominal and critical are the severity names)",
  },
} satisfies Scenario;
