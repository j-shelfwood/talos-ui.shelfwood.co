import type { Scenario } from "@lib/sandbox/types";
import Audio from "@components/sandbox/scenes/media/Audio.astro";
import BeforeAfter from "@components/sandbox/scenes/media/BeforeAfter.astro";
import Carousel from "@components/sandbox/scenes/media/Carousel.astro";
import Gallery from "@components/sandbox/scenes/media/Gallery.astro";
import Palette from "@components/sandbox/scenes/media/Palette.astro";
import PictureViewer from "@components/sandbox/scenes/media/PictureViewer.astro";
import Picture from "@components/sandbox/scenes/media/Picture.astro";
import PreviewRail from "@components/sandbox/scenes/media/PreviewRail.astro";

export default {
  "talos-audio": {
    scene: Audio,
    surface: ["src", "label", "preload"],
    labels: { src: "Recording URL", label: "Player name", preload: "Preload" },
  },
  "talos-before-after": {
    scene: BeforeAfter,
    surface: ["value", "step", "ratio", "before-label", "after-label", "disabled"],
    labels: {
      value: "Divider (%)",
      step: "Key step (%)",
      ratio: "Shape (w/h)",
      "before-label": "Left caption",
      "after-label": "Right caption",
    },
  },
  "talos-carousel": {
    scene: Carousel,
    surface: ["index", "per-view", "loop", "autoplay", "static"],
    labels: {
      index: "Slide (0-based)",
      "per-view": "Slides in view",
      loop: "Wrap at the ends",
      autoplay: "Rotate every (ms)",
      static: "No motion",
    },
  },
  "talos-gallery": {
    scene: Gallery,
    surface: ["min", "ratio", "max-zoom", "label"],
    labels: { min: "Smallest thumbnail", ratio: "Thumbnail shape", "max-zoom": "Zoom ceiling", label: "Grid name" },
  },
  "talos-palette": {
    scene: Palette,
    surface: ["count", "format", "src", "label"],
    labels: { count: "Colours", format: "Swatch text", src: "Image URL", label: "List name" },
  },
  "talos-picture-viewer": {
    scene: PictureViewer,
    surface: ["index", "max-zoom", "label"],
    labels: { index: "Picture (0-based)", "max-zoom": "Zoom ceiling", label: "Dialog name" },
  },
  "talos-picture": {
    scene: Picture,
    surface: ["ratio", "fit"],
    labels: { ratio: "Shape (w/h)", fit: "Fill", static: "No fade" },
  },
  "talos-preview-rail": {
    scene: PreviewRail,
    surface: ["current", "thumbs", "label"],
    omit: ["for"],
    labels: { current: "Item shown (0-based)", thumbs: "Thumbnails", label: "Rail name" },
  },
} satisfies Record<string, Scenario>;
