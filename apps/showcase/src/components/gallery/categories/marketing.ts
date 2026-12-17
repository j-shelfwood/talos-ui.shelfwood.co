import type { Category } from "../types";

/** The marketing-site layer (`talos-marketing.css`, opt-in): sections, pricing, chrome. */
export default {
  label: "Marketing",
  order: 12,
  cards: {
    "talos-text-reveal": { scene: `<talos-text-reveal trigger="view" style="max-width:260px;display:block">Every relay reports in before the window opens.</talos-text-reveal>` },
    ".talos-section": { purpose: "A page section with an eyebrow head, a title and a lead." },
    ".talos-cta": { purpose: "A call to action: a title, a line and the buttons." },
    ".talos-feature": { purpose: "One feature: an icon, a title and a line, in a features grid." },
    ".talos-plan": { purpose: "A pricing plan: name, price, features and its action." },
    ".talos-testimonial": { purpose: "A quote with the person who said it." },
    ".talos-logos": { purpose: "A row of customer logos, optionally scrolling." },
    ".talos-release": { purpose: "One release in a changelog: version, date and grouped changes." },
    ".talos-article-card": { purpose: "A card that links to an article: media, title, excerpt, meta." },
    ".talos-preview-card": { purpose: "A peek at a person or a link: avatar or favicon, name, meta and a line." },
    ".talos-signin": { purpose: "A sign-in form with providers, fields and the submit." },
    ".talos-contact": { purpose: "A contact block: the routes to reach you beside a form." },
    ".talos-navbar": { purpose: "The marketing navbar: a glass pill with the brand and links." },
    ".talos-footer": { purpose: "The site footer: link columns, brand, contact and copyright." },
    ".talos-brand": { purpose: "The brand mark and its wordmark.", scene: `<span class="talos-brand"><span class="talos-brand-word">TALOS</span></span>` },
    ".talos-backbtn": { purpose: "A back link with an arrow." },
    ".talos-notfound": { purpose: "The not-found page: a big code and a way on." },
    ".talos-toc": {
      purpose: "The on-this-page contents of a long document.",
      scene: `<nav class="talos-toc" style="position:static;width:220px"><ol class="talos-toc-list"><li><a href="#">Overview</a></li><li><a href="#">Install</a></li><li><a href="#">Configure</a></li></ol></nav>`,
    },
  },
} satisfies Category;
