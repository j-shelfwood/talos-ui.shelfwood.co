import type { Category } from "../types";

/** Interface sound and recordings. */
export default {
  label: "Sound",
  order: 10,
  cards: {
    "talos-sound-toggle": {},
    "talos-audio": { scene: `<talos-audio label="Downlink pass" style="width:280px"><audio src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=" preload="metadata"></audio></talos-audio>` },
  },
} satisfies Category;
