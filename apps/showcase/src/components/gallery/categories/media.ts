import type { Category } from "../types";

const pic = (n: string, alt: string) => `<img src="/gallery/${n}.svg" width="640" height="400" alt="${alt}">`;

/** Pictures and how they are browsed, compared and cut. */
export default {
  label: "Media",
  order: 9,
  cards: {
    "talos-before-after": {
      scene: `<talos-before-after style="width:280px"><img slot="before" src="/gallery/a.svg" width="640" height="400" alt="Before"><img slot="after" src="/gallery/b.svg" width="640" height="400" alt="After"></talos-before-after>`,
    },
    "talos-carousel": {
      scene: `<talos-carousel label="Stations" style="width:280px"><article>${pic("a", "Goonhilly")}</article><article>${pic("b", "Kourou")}</article><article>${pic("c", "Svalbard")}</article></talos-carousel>`,
    },
    "talos-gallery": {
      scene: `<talos-gallery label="Arrays" min="5rem" style="width:280px">${pic("a", "Array A")}${pic("b", "Array B")}${pic("c", "Array C")}${pic("d", "Array D")}</talos-gallery>`,
    },
    "talos-palette": { scene: `<talos-palette src="/gallery/b.svg" count="5" style="width:280px"></talos-palette>` },
    "talos-picture": { scene: `<talos-picture ratio="16/10" style="width:260px">${pic("c", "Ground station at dusk")}</talos-picture>` },
    "talos-picture-viewer": {
      scene: `<span><button type="button" class="talos-button talos-button--secondary" data-viewer-open>View picture</button><talos-picture-viewer src="/gallery/d.svg" alt="Array D" caption="Array D, 04:12"></talos-picture-viewer></span>`,
    },
    "talos-preview-rail": {
      scene: `<div style="width:280px"><talos-carousel id="g-rail-c" label="Stations"><article data-label="Goonhilly">${pic("a", "")}</article><article data-label="Kourou">${pic("b", "")}</article><article data-label="Svalbard">${pic("c", "")}</article></talos-carousel><talos-preview-rail for="g-rail-c" label="Jump to station"></talos-preview-rail></div>`,
    },
    "talos-crop": { scene: `<talos-crop label="Thumbnail" aspect="1" style="width:260px">${pic("d", "")}</talos-crop>` },
    "talos-icon": { scene: `<span class="talos-row" style="gap:1rem;font-size:1.5rem"><talos-icon name="check"></talos-icon><talos-icon name="warning"></talos-icon><talos-icon name="settings"></talos-icon><talos-icon name="search"></talos-icon></span>` },
  },
} satisfies Category;
