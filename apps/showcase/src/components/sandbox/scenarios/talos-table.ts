import type { Scenario } from "../schema";
import scene from "./talos-table.scene.astro";

export default {
  scene,
  surface: ["zebra", "dense", "sticky"],
  labels: { zebra: "Zebra rows", sticky: "Sticky head" },
  describe: {
    zebra: "fills every even body row with --talos-surface-1 for scanning across",
    dense: "tighter head and cell padding for long tables",
    sticky: "the head stays on top while a .talos-table-wrap--scroll box scrolls",
  },
} satisfies Scenario;
