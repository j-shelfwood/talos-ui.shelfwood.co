/**
 * Content of the marketing-section scenes: the site of "Beacon", an ops
 * platform that puts a fleet of hosts on one console. Shaped to the props of
 * the package's Astro wrappers (`@j_shelfwood/talos-ui/astro/*`), so the scenes
 * and the docs pages render the same product.
 */
import type { Feature } from "@j_shelfwood/talos-ui/astro/FeatureGrid.astro";
import type { Plan } from "@j_shelfwood/talos-ui/astro/PricingPlans.astro";
import type { Testimonial } from "@j_shelfwood/talos-ui/astro/Testimonials.astro";
import type { Logo } from "@j_shelfwood/talos-ui/astro/LogoRow.astro";
import type { Article } from "@j_shelfwood/talos-ui/astro/ArticleGrid.astro";
import type { ContactRoute } from "@j_shelfwood/talos-ui/astro/ContactSection.astro";
import type { Release } from "@j_shelfwood/talos-ui/astro/ReleaseNotes.astro";

const svg = (d: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square">${d}</svg>`;

/** Line icons for the feature tiles and the contact and sign-in slots. */
export const icons = {
  pulse: svg('<path d="M3 12h4l2-6 4 12 2-6h6"/>'),
  layers: svg('<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  bell: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>'),
  terminal: svg('<path d="m5 8 4 4-4 4"/><path d="M12 17h7"/>'),
  mail: svg('<path d="M3 6h18v12H3z"/><path d="m3 6 9 7 9-7"/>'),
  phone: svg('<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z"/>'),
  office: svg('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>'),
  calendar: svg('<path d="M4 6h16v14H4z"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  github: svg('<path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5a3 3 0 0 0-1-2.5c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C6 1.7 4.9 2 4.9 2a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.4 9c0 5 3 6.2 6 6.5a3 3 0 0 0-1 2.5V22"/>'),
  key: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>'),
};

export const features: Feature[] = [
  { title: "Live bands", line: "Every host reads nominal, warning or critical against its own limits, updated as the stream arrives.", icon: icons.pulse },
  { title: "One console", line: "Hosts, runs and alerts of every region on one screen, grouped the way your teams own them.", icon: icons.layers },
  { title: "Quiet alerts", line: "A page goes out once per incident, to the team that owns the host, with the readings attached.", icon: icons.bell },
  { title: "Audit trail", line: "Every deploy, drain and restart is an event with who, when and why. Export it to your SIEM.", icon: icons.shield, wide: true },
  { title: "Runbooks in place", line: "Run the fix from the alert: a reviewed command, the hosts it touches, the output as it lands.", icon: icons.terminal },
];

export const plans: Plan[] = [
  {
    name: "Starter",
    price: "€0",
    period: "per month",
    line: "One cluster, for trying it on real hosts.",
    features: ["Up to 25 hosts", "7 days of history", "Email alerts"],
    excluded: ["Single sign-on", "Audit export"],
    action: { label: "Start free", href: "#start" },
  },
  {
    name: "Team",
    price: "€49",
    period: "per month",
    line: "The fleet of one product team.",
    features: ["Up to 250 hosts", "90 days of history", "Pager and chat alerts", "Runbooks"],
    excluded: ["Audit export"],
    action: { label: "Choose Team", href: "#team" },
    featured: true,
  },
  {
    name: "Fleet",
    price: "Custom",
    line: "Every region, every team.",
    features: ["Unlimited hosts", "13 months of history", "Single sign-on", "Audit export"],
    action: { label: "Talk to us", href: "#contact" },
  },
];

export const quotes: Testimonial[] = [
  { quote: "We read the whole fleet from one screen now. The night shift stopped paging the day team for things that were already fixed.", name: "Mira Kovač", role: "SRE lead, Borealis" },
  { quote: "The bands did what our dashboards never did: they say what a number means before anyone has to ask.", name: "Tomás Reyes", role: "Platform engineer, Kourou" },
  { quote: "Audit export closed our ISO finding in a week.", name: "Anouk de Wit", role: "Head of infrastructure, Meridian" },
];

export const logos: Logo[] = [
  { name: "Atlas" },
  { name: "Borealis" },
  { name: "Kourou" },
  { name: "Halcyon" },
  { name: "Meridian" },
  { name: "Northwind" },
];

export const articles: Article[] = [
  { href: "#bands", title: "Bands, not colours", date: "2026-12-09", tag: "Design", excerpt: "Why every reading in Beacon says what it means: nominal, warning or critical against the host's own limits." },
  { href: "#drain", title: "Draining a region without a pager", date: "2026-11-24", tag: "Operations", excerpt: "How the Kourou team moved 140 hosts between regions on a Tuesday afternoon." },
  { href: "#audit", title: "An audit trail you can export", date: "2026-11-02", tag: "Security", excerpt: "Every deploy, drain and restart as an event, and how to ship them to your SIEM." },
];

export const routes: ContactRoute[] = [
  { kind: "mail", label: "Mail", value: "ops@beacon.example", href: "mailto:ops@beacon.example" },
  { kind: "phone", label: "On call", value: "+31 20 555 0142", href: "tel:+31205550142" },
  { kind: "calendar", label: "Demo", value: "Book 30 minutes", href: "#book" },
  { kind: "office", label: "Office", value: "Utrecht, NL" },
];

export const releases: Release[] = [
  {
    version: "2.4.0",
    date: "2026-12-16",
    groups: [
      { kind: "Added", changes: ["Runbooks run from the alert, with the output streamed into the incident.", "Audit export to Splunk and Elastic."] },
      { kind: "Fixed", changes: ["A drained host no longer counts against the region's warning band."] },
    ],
  },
  {
    version: "2.3.1",
    date: "2026-11-28",
    groups: [{ kind: "Fixed", changes: ["Alerts for a host in two teams went to both; they go to its owner now."] }],
  },
];
