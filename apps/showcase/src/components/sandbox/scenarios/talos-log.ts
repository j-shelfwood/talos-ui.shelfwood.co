import type { Scenario } from "../schema";
import scene from "./talos-log.scene.astro";

export default {
  scene,
  hints: {
    parts: {
      __row: { label: "Gate row level", selector: ".talos-log__row:nth-child(4)", values: ["info", "nominal", "warning", "critical"] },
      __level: { label: "Print its level", selector: ".talos-log__row:nth-child(4) .talos-log__level" },
    },
  },
  surface: ["feed", "tail", "row", "level"],
  labels: { feed: "Feed box", tail: "Live tail" },
  describe: {
    feed: "a bordered surface, at most 18rem tall, that scrolls",
    tail: "on a feed: newest row at the bottom stays in view; each arriving row flashes once",
    row: "the tick colour of one row (success, warn and error are the older names)",
    level: "prints the gate row's level label as a short tag instead of keeping it for screen readers only",
  },
} satisfies Scenario;
