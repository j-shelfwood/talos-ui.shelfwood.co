// Single source of truth for the docs sidebar — consumed by DocsShell.astro.
// Slugs match the content-collection entry ids under src/content/docs/**.
//
// IA: one page per component. Component groups (Forms, Feedback, Data,
// Navigation, Panels, Instruments) are nav categories, each holding a page per
// component + its sub-variants. Conceptual/start pages keep their own groups.
export interface DocsNavItem {
  label: string;
  slug: string; // collection id, e.g. "docs/getting-started"
}
export interface DocsNavGroup {
  label: string;
  items: DocsNavItem[];
}

export const docsNav: DocsNavGroup[] = [
  {
    label: "Manifesto",
    items: [
      { label: "Philosophy", slug: "docs/philosophy" },
      { label: "Form encodes function", slug: "docs/form-encodes-function" },
    ],
  },
  {
    label: "Start",
    items: [
      { label: "Getting started", slug: "docs/getting-started" },
      { label: "Tokens", slug: "docs/tokens" },
      { label: "Density", slug: "docs/density" },
      { label: "Utilities", slug: "docs/utilities" },
      { label: "Recipes", slug: "docs/recipes" },
      { label: "Laravel / Blade", slug: "docs/blade" },
      { label: "Livewire", slug: "docs/livewire" },
      { label: "Filament 5", slug: "docs/filament" },
    ],
  },
  {
    label: "Theming",
    items: [
      { label: "Light scheme", slug: "docs/theming/light-scheme" },
      { label: "Brand", slug: "docs/theming/brand" },
    ],
  },
  {
    label: "Panels & chrome",
    items: [
      { label: "Glass panel", slug: "docs/components/glass-panel" },
      { label: "Button", slug: "docs/components/button" },
      { label: "Chamfer & flag", slug: "docs/components/chamfer" },
      { label: "Notched panel", slug: "docs/components/notched-panel" },
      { label: "Console shell", slug: "docs/components/console" },
      { label: "Window & tree", slug: "docs/components/window" },
      { label: "Terminal", slug: "docs/components/terminal" },
      { label: "Chip", slug: "docs/components/chip" },
      { label: "Popover", slug: "docs/components/popover" },
      { label: "Dialog", slug: "docs/components/dialog" },
      { label: "Accordion", slug: "docs/components/accordion" },
      { label: "Sheen", slug: "docs/components/sheen" },
    ],
  },
  {
    label: "Forms",
    items: [
      { label: "Field & label", slug: "docs/forms/field" },
      { label: "Input & textarea", slug: "docs/forms/input" },
      { label: "Input group & search", slug: "docs/forms/input-group" },
      { label: "Select", slug: "docs/forms/select" },
      { label: "Combobox", slug: "docs/forms/combobox" },
      { label: "Calendar", slug: "docs/forms/calendar" },
      { label: "Date picker", slug: "docs/forms/date-picker" },
      { label: "Checkbox", slug: "docs/forms/checkbox" },
      { label: "Radio", slug: "docs/forms/radio" },
      { label: "Switch", slug: "docs/forms/switch" },
      { label: "Range", slug: "docs/forms/range" },
      { label: "Number field", slug: "docs/forms/number-field" },
      { label: "Money input", slug: "docs/forms/money-input" },
      { label: "Phone number", slug: "docs/forms/phone-number" },
      { label: "Password field", slug: "docs/forms/password-field" },
      { label: "One-time code", slug: "docs/forms/one-time-code" },
      { label: "Tag input", slug: "docs/forms/tag-input" },
      { label: "Edit in place", slug: "docs/forms/edit-in-place" },
      { label: "Number pad", slug: "docs/forms/number-pad" },
      { label: "Range slider", slug: "docs/forms/range-slider" },
      { label: "Rating", slug: "docs/forms/rating" },
      { label: "Colour picker", slug: "docs/forms/color-picker" },
      { label: "File upload", slug: "docs/forms/file-upload" },
      { label: "Signature pad", slug: "docs/forms/signature-pad" },
      { label: "Time picker", slug: "docs/forms/time-picker" },
      { label: "Wheel picker", slug: "docs/forms/wheel-picker" },
      { label: "Arc picker", slug: "docs/forms/arc-picker" },
      { label: "Expanding picker", slug: "docs/forms/expanding-picker" },
      { label: "Fieldset", slug: "docs/forms/fieldset" },
    ],
  },
  {
    label: "Feedback",
    items: [
      { label: "Badge", slug: "docs/feedback/badge" },
      { label: "Alert", slug: "docs/feedback/alert" },
      { label: "Toast", slug: "docs/feedback/toast" },
      { label: "Progress", slug: "docs/feedback/progress" },
      { label: "Spinner", slug: "docs/feedback/spinner" },
      { label: "Skeleton", slug: "docs/feedback/skeleton" },
      { label: "Tooltip", slug: "docs/feedback/tooltip" },
      { label: "Empty state", slug: "docs/feedback/empty" },
      { label: "Status legend", slug: "docs/feedback/status" },
    ],
  },
  {
    label: "Data",
    items: [
      { label: "Table", slug: "docs/data/table" },
      { label: "Stat", slug: "docs/data/stat" },
      { label: "Code block", slug: "docs/data/code" },
      { label: "Log feed", slug: "docs/data/log" },
      { label: "Avatar", slug: "docs/data/avatar" },
      { label: "Meter", slug: "docs/data/meter" },
      { label: "Definition list", slug: "docs/data/definition-list" },
    ],
  },
  {
    label: "Navigation",
    items: [
      { label: "Tabs", slug: "docs/nav/tabs" },
      { label: "Breadcrumbs", slug: "docs/nav/breadcrumbs" },
      { label: "Menu", slug: "docs/nav/menu" },
      { label: "Menu button", slug: "docs/nav/menu-button" },
      { label: "Command palette", slug: "docs/nav/command" },
      { label: "Sidebar", slug: "docs/nav/sidebar" },
      { label: "Pagination", slug: "docs/nav/pagination" },
      { label: "Stepper", slug: "docs/nav/stepper" },
      { label: "Toolbar", slug: "docs/nav/toolbar" },
    ],
  },
  {
    label: "Views",
    items: [
      { label: "Timeline", slug: "docs/views/timeline" },
      { label: "Graph canvas", slug: "docs/views/graph" },
      { label: "Canvas module", slug: "docs/views/canvas" },
    ],
  },
  {
    label: "Instruments",
    items: [
      { label: "Overview", slug: "docs/instruments/overview" },
      { label: "Instrument contract", slug: "docs/instruments/contract" },
      { label: "States gallery", slug: "docs/instruments/states" },
      { label: "Gauge", slug: "docs/instruments/gauge" },
      { label: "Meter", slug: "docs/instruments/meter" },
      { label: "Range", slug: "docs/instruments/range" },
      { label: "Trend", slug: "docs/instruments/trend" },
      { label: "Flow", slug: "docs/instruments/flow" },
      { label: "Orbital", slug: "docs/instruments/orbital" },
      { label: "Readout", slug: "docs/instruments/readout" },
      { label: "Spark", slug: "docs/instruments/spark" },
      { label: "Dots", slug: "docs/instruments/dots" },
      { label: "Delta", slug: "docs/instruments/delta" },
      { label: "Stat", slug: "docs/instruments/stat" },
      { label: "LED", slug: "docs/instruments/led" },
      { label: "Toggle", slug: "docs/instruments/toggle" },
      { label: "Compass", slug: "docs/instruments/compass" },
      { label: "Odometer", slug: "docs/instruments/odometer" },
      { label: "Percentile", slug: "docs/instruments/percentile" },
      { label: "Ticker", slug: "docs/instruments/ticker" },
      { label: "Histogram", slug: "docs/instruments/histogram" },
      { label: "Matrix", slug: "docs/instruments/matrix" },
      { label: "Ground track", slug: "docs/instruments/groundtrack" },
      { label: "Plane", slug: "docs/instruments/plane" },
      { label: "Spacecraft", slug: "docs/instruments/spacecraft" },
      { label: "Status rollup", slug: "docs/instruments/status" },
    ],
  },
  {
    label: "Charts",
    items: [
      { label: "Chart", slug: "docs/charts/chart" },
      { label: "Stat chart", slug: "docs/charts/stat-chart" },
      { label: "Small multiples", slug: "docs/charts/multiples" },
      { label: "Horizon", slug: "docs/charts/horizon" },
      { label: "Bars", slug: "docs/charts/bars" },
      { label: "Waterfall", slug: "docs/charts/waterfall" },
      { label: "Share", slug: "docs/charts/share" },
      { label: "Treemap", slug: "docs/charts/treemap" },
      { label: "Sunburst", slug: "docs/charts/sunburst" },
      { label: "Rings", slug: "docs/charts/rings" },
      { label: "Ribbon", slug: "docs/charts/ribbon" },
      { label: "Slope", slug: "docs/charts/slope" },
      { label: "Scatter", slug: "docs/charts/scatter" },
      { label: "Swarm", slug: "docs/charts/swarm" },
      { label: "Ridge", slug: "docs/charts/ridge" },
    ],
  },
  {
    label: "Media",
    items: [
      { label: "Picture", slug: "docs/media/picture" },
      { label: "Before / after", slug: "docs/media/before-after" },
      { label: "Picture viewer", slug: "docs/media/picture-viewer" },
      { label: "Gallery", slug: "docs/media/gallery" },
      { label: "Carousel", slug: "docs/media/carousel" },
      { label: "Preview rail", slug: "docs/media/preview-rail" },
      { label: "Palette", slug: "docs/media/palette" },
      { label: "Audio", slug: "docs/media/audio" },
    ],
  },
  {
    label: "Studies",
    items: [
      { label: "World clock", slug: "docs/studies/world-clock" },
      { label: "Seat map", slug: "docs/studies/seat-map" },
      { label: "Journey", slug: "docs/studies/journey" },
      { label: "Crop", slug: "docs/studies/crop" },
    ],
  },
  {
    label: "Actions",
    items: [
      { label: "Action", slug: "docs/actions/action" },
      { label: "Copy", slug: "docs/actions/copy" },
      { label: "Download", slug: "docs/actions/download" },
      { label: "Delete with undo", slug: "docs/actions/delete" },
      { label: "Hold to confirm", slug: "docs/actions/hold" },
      { label: "Button group", slug: "docs/actions/button-group" },
      { label: "Split button", slug: "docs/actions/split-button" },
      { label: "Context menu", slug: "docs/actions/context-menu" },
      { label: "Pin", slug: "docs/actions/pin" },
      { label: "Count", slug: "docs/actions/count" },
      { label: "Private", slug: "docs/actions/private" },
      { label: "Highlight", slug: "docs/actions/highlight" },
      { label: "Cursor caption", slug: "docs/actions/cursor-caption" },
    ],
  },
  {
    label: "Lists",
    items: [
      { label: "List row", slug: "docs/lists/list-row" },
      { label: "Task list", slug: "docs/lists/task-list" },
      { label: "Filter toolbar", slug: "docs/lists/filter-toolbar" },
      { label: "Bulk actions", slug: "docs/lists/bulk-actions" },
      { label: "Load more", slug: "docs/lists/load-more" },
      { label: "Reorder list", slug: "docs/lists/reorder-list" },
    ],
  },
  {
    label: "Page",
    items: [
      { label: "Back to top", slug: "docs/page/back-to-top" },
      { label: "Theme toggle", slug: "docs/page/theme-toggle" },
      { label: "Motion switch", slug: "docs/page/motion-switch" },
      { label: "Sound toggle", slug: "docs/page/sound-toggle" },
      { label: "Cover", slug: "docs/page/cover" },
      { label: "Text reveal", slug: "docs/page/text-reveal" },
      { label: "Icon", slug: "docs/page/icon" },
      { label: "Scheme", slug: "docs/page/scheme" },
      { label: "Speed guard", slug: "docs/page/speed" },
      { label: "Gestures", slug: "docs/page/gestures" },
    ],
  },
  {
    label: "Opt-in layers",
    items: [
      { label: "Prose", slug: "docs/prose" },
      { label: "Motion", slug: "docs/motion" },
    ],
  },
  {
    label: "Marketing sections",
    items: [
      { label: "Section", slug: "docs/marketing/section" },
      { label: "PageHeading", slug: "docs/marketing/page-heading" },
      { label: "CallToAction", slug: "docs/marketing/call-to-action" },
      { label: "FeatureGrid", slug: "docs/marketing/feature-grid" },
      { label: "PricingPlans", slug: "docs/marketing/pricing-plans" },
      { label: "Testimonials", slug: "docs/marketing/testimonials" },
      { label: "LogoRow", slug: "docs/marketing/logo-row" },
      { label: "ArticleGrid", slug: "docs/marketing/article-grid" },
      { label: "ContactSection", slug: "docs/marketing/contact-section" },
      { label: "SignInForm", slug: "docs/marketing/sign-in-form" },
      { label: "NotFound", slug: "docs/marketing/not-found" },
      { label: "ReleaseNotes", slug: "docs/marketing/release-notes" },
      { label: "PreviewCard", slug: "docs/marketing/preview-card" },
    ],
  },
  {
    label: "Astro components",
    items: [
      { label: "Navbar", slug: "docs/astro/navbar" },
      { label: "BentoGrid", slug: "docs/astro/bento-grid" },
      { label: "LinkCard", slug: "docs/astro/link-card" },
      { label: "Tag", slug: "docs/astro/tag" },
      { label: "BackButton", slug: "docs/astro/back-button" },
      { label: "BrandMark", slug: "docs/astro/brand-mark" },
      { label: "Footer", slug: "docs/astro/footer" },
      { label: "Window", slug: "docs/astro/window" },
      { label: "Terminal", slug: "docs/astro/terminal" },
    ],
  },
];

/** "/docs/getting-started/" from a collection id. */
export const slugToHref = (slug: string) => `/${slug}/`;

/** "/sandbox/data/table/" from a collection id: the full-screen workbench of a docs page with `workbench:`. */
export const sandboxHref = (slug: string) => `/sandbox/${slug.replace(/^docs\//, "")}/`;

/** The nav group of a page and its neighbours in it that pass `keep`, for prev / next. */
export function navNeighbours(slug: string, keep: (slug: string) => boolean = () => true) {
  const group = docsNav.find((g) => g.items.some((i) => i.slug === slug));
  const items = group ? group.items.filter((i) => i.slug === slug || keep(i.slug)) : [];
  const at = items.findIndex((i) => i.slug === slug);
  return {
    group,
    item: items[at],
    prev: at > 0 ? items[at - 1] : null,
    next: at >= 0 && at < items.length - 1 ? items[at + 1] : null,
  };
}
