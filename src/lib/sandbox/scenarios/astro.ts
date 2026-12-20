import type { Scenario } from "@lib/sandbox/types";
import Backbtn from "@components/sandbox/scenes/astro/Backbtn.astro";
import Footer from "@components/sandbox/scenes/astro/Footer.astro";
import Navbar from "@components/sandbox/scenes/astro/Navbar.astro";
import Flag from "@components/sandbox/scenes/astro/Flag.astro";

export default {
  "talos-backbtn": {
    scene: Backbtn,
    hints: {
      text: {
        name: "label",
        label: "Label",
        selector: ".talos-backbtn__label",
        description: "the link's label (BackButton's `text` or its default slot)",
      },
    },
  },
  "talos-footer": {
    scene: Footer,
    hints: {
      text: {
        name: "heading",
        label: "Contact heading",
        selector: ".talos-footer-heading",
        description: "the heading above the contact column (Footer's `contactHeading`)",
      },
    },
  },
  "talos-navbar": {
    scene: Navbar,
    omit: ["toc-open"],
    labels: { centered: "Centred", "menu-open": "Menu open" },
    describe: {
      centered:
        "brand in the middle with the left slot and the contents flanking it, no link strip (Navbar's `centered`)",
      "menu-open":
        "the open state of the Menu disclosure that replaces the links at 640px and below; the Navbar script sets it",
    },
  },
  "talos-flag": {
    scene: Flag,
    hints: {
      text: { name: "label", label: "Label", description: "the tag's text (Tag's default slot)" },
      groups: {
        tone: { label: "Tone", default: "neutral", values: ["active", "muted", "warning", "danger"] },
      },
    },
    describe: {
      tone: "edge, fill and colour: active a strong edge, muted a dimmer label, warning and danger their band colours (Tag has no prop for it; add the class)",
      size: "sm hugs one text line with less padding (Tag's `size`)",
    },
  },
} satisfies Record<string, Scenario>;
