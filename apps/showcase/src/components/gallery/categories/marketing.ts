import type { Category } from "../types";

/** The marketing-site layer (`talos-marketing.css`, opt-in): sections, pricing, chrome. */
export default {
  label: "Marketing",
  order: 12,
  cards: {
    "talos-text-reveal": { scene: `<talos-text-reveal trigger="view" style="max-width:260px;display:block">Every relay reports in before the window opens.</talos-text-reveal>` },
    ".talos-section": {
      purpose: "A page section with an eyebrow head, a title and a lead.",
      scene: `<section class="talos-section" style="padding:0;width:290px"><div class="talos-section__head"><span class="talos-section-title">// Fleet</span><h2 class="talos-section__title">One console</h2><p class="talos-section__lead">Every host, every run, one screen.</p></div></section>`,
    },
    ".talos-cta": {
      purpose: "A call to action: a title, a line and the buttons.",
      scene: `<div class="talos-cta" style="width:290px"><div class="talos-cta__body"><h3 class="talos-cta__title">Ship it today</h3><p class="talos-cta__line">Free for one cluster.</p></div><div class="talos-cta__actions"><a class="talos-button" href="#">Start</a></div></div>`,
    },
    ".talos-feature": {
      purpose: "One feature: an icon, a title and a line, in a features grid.",
      scene: `<div class="talos-features" style="width:290px"><div class="talos-feature" data-sandbox-target><span class="talos-feature__icon">◆</span><h3 class="talos-feature__title">Live by default</h3><p class="talos-feature__line">Instruments read the stream, not a snapshot.</p></div></div>`,
    },
    ".talos-plan": {
      purpose: "A pricing plan: name, price, features and its action.",
      scene: `<div class="talos-pricing"><div class="talos-plan talos-plan--featured" style="width:240px" data-sandbox-target><span class="talos-plan__flag">Popular</span><span class="talos-plan__name">Team</span><div class="talos-plan__price"><span class="talos-plan__amount">€49</span><span class="talos-plan__period">/ month</span></div><ul class="talos-plan__features"><li class="talos-plan__feature">10 clusters</li><li class="talos-plan__feature talos-plan__feature--excluded">SSO</li></ul><a class="talos-button talos-plan__action" href="#">Choose</a></div></div>`,
    },
    ".talos-testimonial": {
      purpose: "A quote with the person who said it.",
      scene: `<figure class="talos-testimonial" style="width:290px;margin:0"><blockquote class="talos-testimonial__quote">We read the fleet from one screen now.</blockquote><figcaption class="talos-testimonial__person"><span class="talos-testimonial__who"><span class="talos-testimonial__name">M. Kovač</span><span class="talos-testimonial__role">SRE lead</span></span></figcaption></figure>`,
    },
    ".talos-logos": {
      purpose: "A row of customer logos, optionally scrolling.",
      scene: `<div class="talos-logos" style="width:290px"><ul class="talos-logos__list"><li class="talos-logos__item">ATLAS</li><li class="talos-logos__item">BOREALIS</li><li class="talos-logos__item">KOUROU</li></ul></div>`,
    },
    ".talos-release": {
      purpose: "One release in a changelog: version, date and grouped changes.",
      scene: `<article class="talos-release" style="width:290px"><header class="talos-release__head"><span class="talos-release__version">0.19.0</span><time class="talos-release__date">2026-12-16</time></header><div class="talos-release__body"><div class="talos-release__group"><span class="talos-release__kind">Added</span><ul class="talos-release__changes"><li>Attribute ranges in the manifest</li></ul></div></div></article>`,
    },
    ".talos-article-card": {
      purpose: "A card that links to an article: media, title, excerpt, meta.",
      scene: `<a class="talos-article-card" href="#" style="width:260px"><span class="talos-article-card__body"><span class="talos-article-card__meta">2026-12-16 · 4 min</span><span class="talos-article-card__title">Reading a fleet at a glance</span><span class="talos-article-card__excerpt">Why every instrument says what a value means.</span></span><span class="talos-article-card__arrow">→</span></a>`,
    },
    ".talos-preview-card": {
      purpose: "A link preview: favicon, title, id and a line of the page.",
      scene: `<div class="talos-preview-card" style="width:260px"><div class="talos-preview-card__head"><span class="talos-preview-card__favicon">◆</span><span class="talos-preview-card__title">talos-ui</span><span class="talos-preview-card__id">#17</span></div><p class="talos-preview-card__line">Workbench foundation</p><span class="talos-preview-card__meta">merged 2026-12-16</span></div>`,
    },
    ".talos-signin": {
      purpose: "A sign-in form with providers, fields and the submit.",
      scene: `<div class="talos-signin" style="width:270px"><div class="talos-signin__head"><h2 class="talos-signin__title">Sign in</h2></div><form class="talos-signin__form"><input class="talos-input" type="email" placeholder="you@example.com" aria-label="Email"><button type="button" class="talos-button talos-signin__submit">Continue</button></form><div class="talos-signin__foot"><a class="talos-signin__link" href="#">Create an account</a></div></div>`,
    },
    ".talos-contact": {
      purpose: "A contact block: the routes to reach you beside a form.",
      scene: `<div class="talos-contact" style="width:280px"><ul class="talos-contact__routes"><li class="talos-contact__route"><span class="talos-contact__route-label">Mail</span><span class="talos-contact__route-value">hello@example.com</span></li><li class="talos-contact__route"><span class="talos-contact__route-label">Office</span><span class="talos-contact__route-value">Utrecht, NL</span></li></ul></div>`,
    },
    ".talos-navbar": {
      purpose: "The marketing navbar: a glass pill with the brand and links.",
      scene: `<header class="talos-navbar" style="position:static;transform:none"><div class="talos-navbar-pill"><a class="talos-nav-brand" href="#"><span class="talos-brand-word">TALOS</span></a><span class="talos-navbar-sep"></span><nav class="talos-navbar-links"><a class="talos-nav-link" href="#">Docs</a><a class="talos-nav-link" href="#">Gallery</a></nav></div></header>`,
    },
    ".talos-footer": {
      purpose: "The site footer: link columns, brand, contact and copyright.",
      scene: `<footer class="talos-footer" style="width:290px"><div class="talos-footer-grid"><div class="talos-footer-col talos-footer-col--links"><span class="talos-footer-heading">Site</span><a class="talos-footer-link" href="#">Docs</a><a class="talos-footer-link" href="#">Changelog</a></div><div class="talos-footer-col talos-footer-col--contact"><span class="talos-footer-heading">Contact</span><span class="talos-footer-contact">Utrecht, NL</span></div></div><p class="talos-footer-copy">© 2026 Example<span class="talos-footer-copy-sep">·</span>MIT</p></footer>`,
    },
    ".talos-brand": { purpose: "The brand mark and its wordmark.", scene: `<span class="talos-brand"><span class="talos-brand-word">TALOS</span></span>` },
    ".talos-backbtn": { purpose: "A back link with an arrow.", scene: `<a class="talos-backbtn" href="#"><span class="talos-backbtn__arrow">←</span><span class="talos-backbtn__label">Back to docs</span></a>` },
    ".talos-notfound": {
      purpose: "The not-found page: a big code and a way on.",
      scene: `<div class="talos-notfound" style="width:280px"><span class="talos-notfound__code">404</span><p>This route does not exist.</p></div>`,
    },
    ".talos-toc": {
      purpose: "The on-this-page contents of a long document.",
      scene: `<nav class="talos-toc" style="position:static;width:220px"><ol class="talos-toc-list"><li><a href="#">Overview</a></li><li><a href="#">Install</a></li><li><a href="#">Configure</a></li></ol></nav>`,
    },
  },
} satisfies Category;
