import type { Category } from "../types";

/** Pictures and how they are browsed, compared and cut. */
export default {
  label: "Media",
  order: 9,
  cards: {
    "talos-before-after": {},
    "talos-carousel": {},
    "talos-gallery": {},
    "talos-palette": {},
    "talos-picture": {},
    "talos-picture-viewer": {},
    "talos-preview-rail": {},
    "talos-crop": {},
    "talos-icon": { scene: `<span class="talos-row" style="gap:1rem;font-size:1.5rem"><talos-icon name="check"></talos-icon><talos-icon name="warning"></talos-icon><talos-icon name="settings"></talos-icon><talos-icon name="search"></talos-icon></span>` },
  },
} satisfies Category;
