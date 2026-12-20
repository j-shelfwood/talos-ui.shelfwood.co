import type { Scenario } from "@lib/sandbox/types";
import BackToTop from "@components/sandbox/scenes/page/BackToTop.astro";
import Cover from "@components/sandbox/scenes/page/Cover.astro";
import Icon from "@components/sandbox/scenes/page/Icon.astro";
import MotionSwitch from "@components/sandbox/scenes/page/MotionSwitch.astro";
import SoundToggle from "@components/sandbox/scenes/page/SoundToggle.astro";
import TextReveal from "@components/sandbox/scenes/page/TextReveal.astro";
import ThemeToggle from "@components/sandbox/scenes/page/ThemeToggle.astro";

export default {
  "talos-back-to-top": {
    scene: BackToTop,
    pageScroll: true,
    labels: { threshold: "Show after (px)", label: "Accessible name", target: "Focus target (id)" },
  },
  "talos-cover": { scene: Cover, labels: { open: "Uncovered", from: "Slides to", label: "Accessible name" } },
  "talos-icon": {
    scene: Icon,
    surface: ["name", "size", "label"],
    labels: { name: "Icon", size: "Size", label: "Accessible name" },
  },
  "talos-motion-switch": { scene: MotionSwitch, live: false, labels: { label: "Label" } },
  "talos-sound-toggle": { scene: SoundToggle, labels: { label: "Label", disabled: "Disabled" } },
  "talos-text-reveal": {
    scene: TextReveal,
    labels: { by: "Reveal by", step: "Stagger (ms)", duration: "Each unit (ms)", trigger: "Start" },
  },
  "talos-theme-toggle": { scene: ThemeToggle, labels: { label: "Label" } },
} satisfies Record<string, Scenario>;
