export interface CardEntry {
  /** One-line purpose of a CSS family (the class manifest has no descriptions). */
  purpose?: string;
  /** Docs page id (`utilities`, `nav/stepper`), where no page is named after the card or mentions it. */
  docs?: string;
  /** The scene needs more than one column's width: the card spans two grid columns where there are two. */
  wide?: boolean;
  /**
   * Width the scene lays out at, as a CSS length, where a narrower card would
   * squeeze it (a timeline beside its labels); gallery.ts scales it down to fit.
   */
  sceneWidth?: string;
}

interface Category {
  key: string;
  label: string;
  cards: Record<string, CardEntry>;
}

// Array order is the navigation order. Empty entries use the sandbox scene
// and manifest description. CSS families (leading dot) need their own purpose.
export const categories: Category[] = [
  {
    key: "instruments",
    label: "Instruments",
    cards: {
      "talos-gauge": {},
      "talos-meter": {},
      "talos-range": {},
      "talos-status": {},
      "talos-readout": {},
      "talos-stat": {},
      "talos-led": {},
      "talos-dots": {},
      "talos-delta": {},
      "talos-trend": {},
      "talos-spark": {},
      "talos-flow": {},
      "talos-compass": {},
      "talos-odometer": {},
      "talos-percentile": {},
      "talos-ticker": {},
      "talos-orbital": { wide: true },
      "talos-groundtrack": {},
      "talos-plane": {},
      "talos-spacecraft": {},
      "talos-count": {},
      "talos-world-clock": { wide: true, sceneWidth: "46rem" },
      "talos-journey": {},
    },
  },
  {
    key: "charts",
    label: "Charts",
    cards: {
      "talos-bars": {},
      "talos-chart": {},
      "talos-horizon": {},
      "talos-multiples": {},
      "talos-ribbon": {},
      "talos-ridge": {},
      "talos-rings": {},
      "talos-scatter": {},
      "talos-share": {},
      "talos-slope": {},
      "talos-stat-chart": {},
      "talos-sunburst": {},
      "talos-swarm": {},
      "talos-treemap": { wide: true, sceneWidth: "44rem" },
      "talos-waterfall": {},
      "talos-histogram": {},
      "talos-matrix": {},
      ".talos-timeline": {
        purpose: "Runs of work as bars on a shared time axis, one lane per agent.",
      },
      ".talos-graph": {
        purpose: "The chrome of a pannable, zoomable node-graph canvas.",
      },
    },
  },
  {
    key: "forms",
    label: "Forms",
    cards: {
      "talos-arc-picker": {},
      "talos-calendar": {},
      "talos-color-picker": {},
      "talos-combobox": {},
      "talos-date-picker": {},
      "talos-edit-in-place": {},
      "talos-expanding-picker": {},
      "talos-file-upload": {},
      "talos-money-input": {},
      "talos-number-field": {},
      "talos-number-pad": {},
      "talos-one-time-code": {},
      "talos-password-field": {},
      "talos-phone-number": {},
      "talos-range-slider": {},
      "talos-rating": {},
      "talos-seat-map": {},
      "talos-signature-pad": {},
      "talos-tag-input": {},
      "talos-time-picker": {},
      "talos-toggle": {},
      "talos-wheel-picker": {},
      ".talos-input": {
        purpose: "A single-line text field.",
      },
      ".talos-textarea": {
        purpose: "A multi-line text field.",
      },
      ".talos-select": {
        purpose: "A native select in field chrome.",
      },
      ".talos-field": {
        purpose: "A label, a control and its help or error text as one field.",
      },
      ".talos-label": {
        purpose: "The uppercase HUD label of a field.",
      },
      ".talos-fieldset": {
        purpose: "A group of related fields under one legend.",
      },
      ".talos-checkbox": {
        purpose: "A chamfered checkbox on the native input.",
      },
      ".talos-radio": {
        purpose: "A radio button on the native input.",
      },
      ".talos-switch": {
        purpose: "An on/off switch on a native checkbox.",
      },
      ".talos-range": {
        purpose: "A native range slider in talos chrome.",
      },
      ".talos-search": {
        purpose: "A search field with a magnifier and a clear button.",
      },
    },
  },
  {
    key: "actions",
    label: "Actions",
    cards: {
      "talos-action": {},
      "talos-copy": {},
      "talos-delete": {},
      "talos-download": {},
      "talos-hold": {},
      "talos-load-more": {},
      "talos-pin": {},
      "talos-private": {},
      ".talos-button": {
        purpose: "The chamfered button: solid, secondary or ghost, in five sizes.",
      },
      ".talos-split-button": {
        purpose: "A main action with a toggle that opens the others.",
      },
    },
  },
  {
    key: "feedback",
    label: "Feedback",
    cards: {
      ".talos-badge": {
        purpose: "A short status or count label.",
      },
      ".talos-alert": {
        purpose: "A message in the flow of the page, with an icon, a title and a body.",
      },
      ".talos-toast": {
        purpose: "A transient notice that stacks in a corner region.",
      },
      ".talos-progress": {
        purpose: "A determinate or indeterminate progress bar.",
      },
      ".talos-spinner": { purpose: "A busy indicator for work without a known length." },
      ".talos-skeleton": {
        purpose: "A placeholder block shown while content loads.",
      },
      ".talos-empty": {
        purpose: "The empty state of a list or view, with the next step.",
      },
      ".talos-has-tooltip": {
        purpose: "A tooltip on hover or focus, from the element's data-tooltip text.",
      },
      ".talos-status": {
        purpose: "A CSS row of channel states with a severity per item.",
      },
      ".talos-dot": {
        purpose: "A status dot beside a label.",
      },
      ".talos-flag": { purpose: "A chamfered HUD flag for a section or a state." },
    },
  },
  {
    key: "overlays",
    label: "Overlays",
    cards: {
      "talos-popover": {},
      "talos-context-menu": {},
      "talos-menu-button": {},
      "talos-command": {},
      "talos-cover": {},
      "talos-cursor-caption": {},
      ".talos-dialog": {
        purpose: "A modal dialog on the native <dialog> element.",
      },
      ".talos-drawer": {
        purpose: "A side panel over a scrim, for detail beside the work.",
      },
      ".talos-menu": {
        purpose: "A list of actions with labels, shortcuts and separators.",
      },
    },
  },
  {
    key: "navigation",
    label: "Navigation",
    cards: {
      "talos-highlight": {},
      "talos-back-to-top": {},
      ".talos-tab": {
        purpose: "A tab row that switches sections in place.",
      },
      ".talos-breadcrumb": {
        purpose: "The trail from the root to the current page.",
      },
      ".talos-pagination": {
        purpose: "Page buttons for a long list.",
      },
      ".talos-step": {
        purpose: "The steps of a process and where it stands.",
      },
      ".talos-sidebar": {
        purpose: "The side navigation of an app, in labelled groups.",
      },
      ".talos-toolbar": {
        purpose: "A row of tools with separators and a spacer.",
      },
      ".talos-link": {
        purpose: "An inline text link, marked when it leaves the site.",
      },
    },
  },
  {
    key: "lists",
    label: "Lists",
    cards: {
      "talos-bulk-actions": {},
      "talos-filter-toolbar": {},
      "talos-reorder-list": {},
      ".talos-list": {
        purpose: "Rows of items with a title, meta and trailing actions.",
      },
      ".talos-task": {
        purpose:
          "A checklist step on a native checkbox that reads done once checked; a task list counts the open ones.",
      },
      ".talos-chip": {
        purpose: "A compact reference to one thing: a run, a PR, a person, a host.",
      },
    },
  },
  {
    key: "data",
    label: "Data",
    cards: {
      ".talos-table": {
        purpose: "A data table with numeric columns, sorting marks and dense rows.",
      },
      ".talos-stat": {
        purpose: "A KPI cell in CSS: label, value, delta and a sub line.",
      },
      ".talos-meter": {
        purpose: "A level bar in CSS, coloured by its band.",
      },
      ".talos-readout": {
        purpose: "A telemetry panel of labelled rows, with a live mark.",
      },
      ".talos-log": {
        purpose: "A log feed: timestamp, level and message per row.",
      },
      ".talos-code": {
        purpose: "A code block with a title bar and a copy button.",
      },
      ".talos-inline-code": {
        purpose: "Code inside a sentence.",
      },
      ".talos-kbd": {
        purpose: "A key or a key combination.",
      },
      ".talos-dl": {
        purpose: "A definition list of terms and values.",
      },
      ".talos-avatar": {
        purpose: "A person's picture or initials, with an optional status.",
      },
    },
  },
  {
    key: "media",
    label: "Media",
    cards: {
      "talos-before-after": {},
      "talos-carousel": {},
      "talos-gallery": {},
      "talos-palette": {},
      "talos-picture": {},
      "talos-picture-viewer": {},
      "talos-preview-rail": {},
      "talos-crop": {},
      "talos-icon": {},
    },
  },
  {
    key: "sound",
    label: "Sound",
    cards: {
      "talos-sound-toggle": {},
      "talos-audio": {},
    },
  },
  {
    key: "page",
    label: "Page",
    cards: {
      "talos-theme-toggle": {},
      "talos-motion-switch": {},
      ".prose": {
        purpose: "Long-form article typography in the talos palette.",
      },
      ".talos-page-heading": { purpose: "A page title with its crumbs, lead and actions." },
    },
  },
  {
    key: "marketing",
    label: "Marketing",
    cards: {
      "talos-text-reveal": {},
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
      ".talos-brand": {
        purpose: "The brand mark and its wordmark.",
        docs: "astro/brand-mark",
      },
      ".talos-backbtn": { purpose: "A back link with an arrow." },
      ".talos-notfound": { purpose: "The not-found page: a big code and a way on." },
      ".talos-toc": {
        purpose: "The on-this-page contents of a long document.",
      },
    },
  },
  {
    key: "layout",
    label: "Layout & chrome",
    cards: {
      "talos-panel": {},
      "talos-corner": {},
      "talos-notch": {},
      "talos-sheen": {},
      ".glass-panel": {
        purpose: "The frosted HUD panel most chrome sits on.",
      },
      ".ambient-glow": {
        purpose: "The ambient glow and noise behind a page.",
      },
      ".talos-chamfer": {
        purpose: "The cut corner, the talos signature, on any box.",
      },
      ".talos-accordion": {
        purpose: "An accordion on native details and summary.",
      },
      ".talos-window": {
        purpose: "A framed surface with a title bar, for transcripts and editors.",
      },
      ".talos-terminal": {
        purpose: "A terminal transcript: commands and their output, line by line.",
      },
      ".talos-tree": {
        purpose: "A file tree of folders and files.",
      },
      ".talos-console": {
        purpose: "The non-document layout: a rail, cells and a status line.",
      },
      ".talos-grid": {
        purpose: "The bento grid and its column spans.",
      },
      ".talos-stack": {
        purpose: "Flex primitives: a stack, a row and panel padding.",
      },
      ".talos-eyebrow": {
        purpose: "The HUD eyebrow over a heading, and muted text.",
      },
      ".talos-hud": {
        purpose: "The HUD label style for small uppercase data.",
      },
      ".hud-bracket": {
        purpose: "Viewfinder brackets on the corners of a box.",
      },
      ".cascade-in": {
        purpose: "Decorative entrances: a staggered grid and a cascade (talos-motion.css).",
      },
      ".talos-rule": {
        purpose: "A hairline rule between sections.",
      },
      ".talos-scroll": {
        purpose: "A scroll area with the talos scrollbar and an optional fade.",
      },
      ".talos-slug": {
        purpose: "A mono identifier, such as a run or a commit.",
      },
      ".talos-focus-ring": {
        purpose: "The one focus ring every interactive element shares.",
      },
    },
  },
];
