/**
 * Fleet fixtures for the chart workbenches: one made-up operations estate
 * (three regions, a handful of services and hosts) read through every chart.
 * Values are deterministic, so every load and every screenshot draws the same
 * picture. Scenes set these as element properties; MDX pages pass them to
 * `<Variants props>` and quote them in code examples.
 */

/** Deterministic noise in 0..1. */
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const round = (v: number, step = 1) => Math.round(v / step) * step;

/** 24 hourly x values from 2026-12-16 00:00 UTC, epoch ms. */
export const HOURS = Array.from({ length: 24 }, (_, i) => Date.UTC(2026, 11, 16, i));

/** A daily shape: low overnight, peaking mid-afternoon. */
const diurnal = (h: number) => 0.55 + 0.45 * Math.sin(((h - 9) / 24) * 2 * Math.PI);

/** Requests per second per region over the day. */
export const throughput = [
  { id: "eu", label: "eu-west", values: HOURS.map((_, h) => round(4200 * diurnal(h) + noise(h) * 380, 10)) },
  { id: "us", label: "us-east", values: HOURS.map((_, h) => round(3100 * diurnal(h - 6) + noise(h + 40) * 300, 10)) },
  { id: "ap", label: "ap-south", values: HOURS.map((_, h) => round(1500 * diurnal(h + 7) + noise(h + 80) * 160, 10)) },
];

/** The same regions yesterday, as a ghost of the first series. */
export const throughputYesterday = { id: "eu-prev", label: "eu-west yesterday", ghost: true, values: HOURS.map((_, h) => round(3900 * diurnal(h) + noise(h + 120) * 340, 10)) };

/** API p95 latency in ms, one reading per hour; the last hours climb into the warning band. */
export const p95 = HOURS.map((_, h) => round(150 + noise(h + 7) * 50 + (h > 18 ? (h - 18) * 22 : 0)));

/** Stat-chart rows: one series each, as the `data` attribute takes it. */
export const statSeries = {
  nominal: "182 176 190 171 168 175 180 172 169 174 171 166",
  warning: "182 190 204 221 236 248 262 270 266 281 288 296",
  critical: "220 246 271 305 330 362 381 402 418 436 451 470",
};

/** CPU % per host over the day; edge-03 runs hot after 14:00. */
const HOSTS = ["api-01", "api-02", "api-03", "db-01", "db-02", "edge-01", "edge-02", "edge-03"];
export const hostCpu = HOSTS.map((label, k) => ({
  id: label,
  label,
  values: HOURS.map((_, h) => {
    const base = label.startsWith("db") ? 38 : label.startsWith("edge") ? 30 : 46;
    const hot = label === "edge-03" && h >= 14 ? (h - 13) * 6 : 0;
    return Math.min(99, round(base * diurnal(h) + noise(h + k * 31) * 14 + hot));
  }),
}));

/** CPU deviation from each host's weekly baseline, percentage points (signed). */
export const hostDeviation = HOSTS.map((label, k) => ({
  id: label,
  label,
  values: HOURS.map((_, h) => {
    const drift = label === "edge-03" && h >= 14 ? (h - 13) * 7 : 0;
    const dip = label === "db-02" && h >= 3 && h <= 8 ? -18 : 0;
    return round((noise(h + k * 17) - 0.5) * 22 + drift + dip);
  }),
}));

/** Monthly cloud cost by service, EUR. */
export const costByService = [
  { label: "compute", value: 4120 },
  { label: "database", value: 2210 },
  { label: "storage", value: 1830 },
  { label: "egress", value: 960 },
  { label: "observability", value: 640 },
  { label: "cdn", value: 410 },
  { label: "queues", value: 230 },
];

/** The same costs per service as a share of budget used, %. */
export const budgetUsed = [
  { label: "compute", value: 71 },
  { label: "database", value: 88 },
  { label: "storage", value: 54 },
  { label: "egress", value: 93 },
  { label: "observability", value: 40 },
];

/** Where this month's error budget went, minutes of downtime by cause. */
export const errorBudgetByCause = [
  { label: "deploys", value: 38 },
  { label: "dependencies", value: 24 },
  { label: "infrastructure", value: 21 },
  { label: "config", value: 11 },
  { label: "unknown", value: 6 },
];

/** Error budget spent per SLO, % of the month's budget. */
export const sloBudgetSpent = [
  { label: "api availability", value: 34 },
  { label: "checkout latency", value: 72 },
  { label: "search availability", value: 91 },
  { label: "auth latency", value: 12 },
];

/** Weekly operations goals: value against goal. */
export const weeklyGoals = [
  { label: "deploys", value: 14, goal: 20 },
  { label: "incidents closed", value: 7, goal: 8 },
  { label: "hosts patched", value: 31, goal: 30 },
];

/** Cost by region, service and component, EUR per month. */
export const costTree = [
  {
    label: "eu-west",
    children: [
      { label: "compute", children: [{ label: "api", value: 1240 }, { label: "workers", value: 880 }, { label: "batch", value: 310 }] },
      { label: "database", children: [{ label: "primary", value: 920 }, { label: "replicas", value: 540 }] },
      { label: "storage", value: 760 },
    ],
  },
  {
    label: "us-east",
    children: [
      { label: "compute", children: [{ label: "api", value: 860 }, { label: "workers", value: 420 }] },
      { label: "database", children: [{ label: "primary", value: 610 }] },
      { label: "storage", value: 540 },
    ],
  },
  {
    label: "ap-south",
    children: [
      { label: "compute", value: 390 },
      { label: "storage", value: 210 },
    ],
  },
];

/** November to December spend bridge, EUR. */
export const costBridge = [
  { label: "Nov", value: 9800 },
  { label: "compute", value: 1240 },
  { label: "egress", value: 310 },
  { label: "reserved", value: -1850 },
  { label: "tiering", value: -420 },
  { label: "run rate", total: true },
  { label: "ap-south", value: 2100 },
];

/** Incidents per service per week: the ranking changes week to week. */
export const incidentWeeks = ["W46", "W47", "W48", "W49", "W50", "W51"];
export const incidentsByService = [
  { label: "api", values: [6, 4, 5, 3, 2, 2] },
  { label: "checkout", values: [2, 3, 7, 6, 4, 3] },
  { label: "search", values: [3, 5, 3, 2, 5, 6] },
  { label: "auth", values: [1, 1, 2, 4, 3, 1] },
];

/** p95 latency per service, last week against this week, ms (x: week starts, `x-type="time"`). */
export const latencyWeekOverWeek = {
  x: ["2026-12-07", "2026-12-14"],
  series: [
    { label: "api", values: [182, 171] },
    { label: "checkout", values: [240, 312] },
    { label: "search", values: [205, 198] },
    { label: "auth", values: [96, 142] },
    { label: "billing", values: [264, 230] },
  ],
};

/** Requests per host per week, thousands: the rank of hosts moves (x: week starts, `x-type="time"`). */
export const hostLoadWeeks = {
  x: ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"],
  series: [
    { label: "api-01", values: [820, 790, 760, 810, 740] },
    { label: "api-02", values: [640, 700, 820, 860, 880] },
    { label: "edge-01", values: [910, 860, 700, 690, 720] },
    { label: "edge-02", values: [560, 610, 650, 600, 820] },
    { label: "db-01", values: [480, 520, 590, 720, 610] },
  ],
};

/** Hosts: CPU % against p95 latency, sized by requests per second, grouped by region. */
const REGIONS = [
  { id: "eu", label: "eu-west", mark: "circle" as const, n: 14, cpu: 48, ms: 170 },
  { id: "us", label: "us-east", mark: "square" as const, n: 11, cpu: 56, ms: 190 },
  { id: "ap", label: "ap-south", mark: "triangle" as const, n: 8, cpu: 38, ms: 230 },
];
export const hostScatter = REGIONS.map((r, k) => ({
  id: r.id,
  label: r.label,
  mark: r.mark,
  points: Array.from({ length: r.n }, (_, i) => {
    const cpu = round(r.cpu + (noise(i + k * 50) - 0.5) * 50);
    return {
      x: cpu,
      y: round(r.ms * 0.6 + cpu * 2.1 + (noise(i + k * 50 + 9) - 0.5) * 60),
      size: round(200 + noise(i + k * 50 + 3) * 1800, 10),
      label: `${r.id}-${String(i + 1).padStart(2, "0")}`,
    };
  }),
}));

/** One sample of request latencies, ms, with a slow tail. */
const latencies = (seed: number, n: number, centre: number, spread: number) =>
  Array.from({ length: n }, (_, i) => {
    const u = (noise(i + seed) + noise(i + seed + 1000) + noise(i + seed + 2000)) / 3;
    const tail = noise(i + seed + 3000) > 0.93 ? spread * 2.5 * noise(i + seed + 4000) : 0;
    return round(centre + (u - 0.5) * spread * 2 + tail);
  });

/** Checkout requests by latency, one dot each, grouped by region. */
export const checkoutRequests = REGIONS.flatMap((r, k) =>
  latencies(k * 300, 40, r.ms, 60).map((value, i) => ({ value, label: `${r.id} req ${i + 1}`, group: r.label })),
);

/** Latency distributions per region and endpoint, ms. */
export const latencyByGroup = [
  { id: "eu-api", label: "eu-west api", values: latencies(10, 120, 160, 50) },
  { id: "eu-checkout", label: "eu-west checkout", values: latencies(20, 120, 240, 70) },
  { id: "us-api", label: "us-east api", values: latencies(30, 120, 185, 55) },
  { id: "us-checkout", label: "us-east checkout", values: latencies(40, 120, 270, 80) },
  { id: "ap-api", label: "ap-south api", values: latencies(50, 120, 230, 60) },
  { id: "ap-checkout", label: "ap-south checkout", values: latencies(60, 120, 330, 90) },
];
