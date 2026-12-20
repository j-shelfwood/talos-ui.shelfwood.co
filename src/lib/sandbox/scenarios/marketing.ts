import { articles, features, plans, releases, quotes } from "../data/marketing";
import ArticleGrid from "@j_shelfwood/talos-ui/astro/ArticleGrid.astro";
import FeatureGrid from "@j_shelfwood/talos-ui/astro/FeatureGrid.astro";
import PricingPlans from "@j_shelfwood/talos-ui/astro/PricingPlans.astro";
import ReleaseNotes from "@j_shelfwood/talos-ui/astro/ReleaseNotes.astro";
import Testimonials from "@j_shelfwood/talos-ui/astro/Testimonials.astro";
import CallToAction from "@j_shelfwood/talos-ui/astro/CallToAction.astro";
import NotFound from "@j_shelfwood/talos-ui/astro/NotFound.astro";
import type { Scenario } from "@lib/sandbox/types";
import Contact from "@components/sandbox/scenes/marketing/Contact.astro";
import Logos from "@components/sandbox/scenes/marketing/Logos.astro";
import PageHeading from "@components/sandbox/scenes/marketing/PageHeading.astro";
import PreviewCard from "@components/sandbox/scenes/marketing/PreviewCard.astro";
import Section from "@components/sandbox/scenes/marketing/Section.astro";
import Signin from "@components/sandbox/scenes/marketing/Signin.astro";

export default {
  "talos-article-card": {
    scene: {
      kind: "marketing",
      component: ArticleGrid,
      target: ".talos-article-card",
      width: "24rem",
      props: { eyebrow: "Blog", title: "From the operations floor", articles: articles.slice(0, 1) },
    },
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-article-card__link",
        description: "the first card's title link (an article's `title`)",
      },
    },
  },
  "talos-cta": {
    scene: {
      kind: "marketing",
      component: CallToAction,
      width: "48rem",
      props: {
        id: "mk-cta",
        title: "Put your fleet on one screen",
        line: "Free for one cluster of 25 hosts. Connect the agent and the first readings land within a minute.",
        primary: { label: "Start free", href: "#start" },
        secondary: { label: "Book a demo", href: "#demo" },
        "data-sandbox-target": true,
      },
    },
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-cta__title",
        description: "the band's heading (CallToAction's `title`)",
      },
    },
    labels: { center: "Stack and centre" },
    describe: { center: "stacks the text over the actions and centres both (CallToAction's `center`)" },
  },
  "talos-contact": {
    scene: Contact,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-section__title",
        description: "the form's heading (ContactSection's `title`)",
      },
    },
  },
  "talos-feature": {
    scene: {
      kind: "marketing",
      component: FeatureGrid,
      target: ".talos-feature",
      props: { eyebrow: "Capabilities", title: "What Beacon does", features: features.slice(0, 1) },
    },
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-feature__title",
        description: "the first tile's title (a feature's `title`)",
      },
    },
    labels: { wide: "Wide tile" },
    describe: { wide: "the tile spans two grid tracks from a 48rem viewport up (a feature's `wide`)" },
  },
  "talos-logos": {
    scene: Logos,
    labels: { marquee: "Marquee" },
    describe: {
      marquee:
        "scrolls the row sideways, pausing on hover and focus; under reduced motion it wraps (LogoRow's `marquee`, which also renders the list's aria-hidden copy)",
    },
  },
  "talos-notfound": {
    scene: {
      kind: "marketing",
      component: NotFound,
      width: "36rem",
      props: {
        id: "mk-notfound",
        body: "No page lives at this address. The runbooks moved under /docs/runbooks in 2.4; search for the one you need or go back to the docs.",
        searchAction: "#search",
        searchLabel: "Search the docs",
        homeHref: "#docs",
        homeLabel: "Back to the docs",
        "data-sandbox-target": true,
      },
    },
    hints: {
      text: {
        name: "code",
        label: "Code",
        selector: ".talos-notfound__code",
        description: "the large status code (NotFound's `code`)",
      },
    },
  },
  "talos-page-heading": {
    scene: PageHeading,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-page-heading__title",
        description: "the page's <h1> (PageHeading's `title`)",
      },
    },
  },
  "talos-preview-card": {
    scene: PreviewCard,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-preview-card__title",
        description: "the card's name (PreviewCard's `title`)",
      },
    },
  },
  "talos-plan": {
    scene: {
      kind: "marketing",
      component: PricingPlans,
      target: ".talos-plan",
      width: "24rem",
      props: { eyebrow: "Pricing", title: "Pay for the hosts you watch", plans: plans.filter((p) => p.featured) },
    },
    hints: {
      text: {
        name: "name",
        label: "Plan name",
        selector: ".talos-plan__name",
        description: "the first plan's name (a plan's `name`)",
      },
    },
    labels: { featured: "Featured" },
    describe: {
      featured:
        "a stronger edge on the plan; the wrapper's `featured` also adds the Recommended flag and makes its action solid",
    },
  },
  "talos-release": {
    scene: {
      kind: "marketing",
      component: ReleaseNotes,
      target: ".talos-release",
      width: "46rem",
      props: { eyebrow: "Changelog", title: "What changed", releases: releases.slice(0, 1) },
    },
    hints: {
      text: {
        name: "version",
        label: "Version",
        selector: ".talos-release__anchor",
        description: "the first release's version, a self-link (a release's `version`)",
      },
    },
  },
  "talos-section": {
    scene: Section,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-section__title",
        description: "the section heading (Section's `title`)",
      },
    },
    labels: { center: "Centre the head" },
    describe: { center: "centres the eyebrow, title and lead over the content (Section's `center`)" },
  },
  "talos-signin": {
    scene: Signin,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-signin__title",
        description: "the card's heading (SignInForm's `title`, also the submit label unless `labels.submit` is set)",
      },
    },
  },
  "talos-testimonial": {
    scene: {
      kind: "marketing",
      component: Testimonials,
      width: "44rem",
      props: { quotes: quotes.slice(0, 1), "data-sandbox-target": true },
    },
    hints: {
      text: {
        name: "quote",
        label: "Quote",
        selector: ".talos-testimonial__quote p",
        description: "what the person said (a quote's `quote`)",
      },
    },
    labels: { single: "Stand-alone" },
    describe: {
      single:
        "the large stand-alone quote; off, the card a grid of quotes uses (Testimonials' `single`, the default for one quote)",
    },
  },
} satisfies Record<string, Scenario>;
