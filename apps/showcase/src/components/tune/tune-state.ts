/**
 * The site-wide tune: one state object that restyles every component on the
 * page through talos's own tokens and switches, plus a data scenario every
 * instrument follows. Pure functions, no DOM: the defaults, the named presets,
 * the URL and storage codecs, the token map and the exported CSS all derive
 * from the table below, so a control, its URL key and its export line cannot
 * drift apart.
 */
import { brandChannels, brandInk } from "@j_shelfwood/talos-ui/theme";

export type Scheme = "dark" | "light";
export type Motion = "on" | "off";
export type DataState = "live" | "loading" | "stale" | "offline";
export type Band = "nominal" | "warning" | "critical";

export interface TuneState {
  /** `--talos-density-scale` (tokens.css default 1). */
  density: number;
  /** `--talos-type-scale` (tokens.css default 1.1). */
  type: number;
  /** `--talos-chamfer` in px (tokens.css default 14); button and flag cuts follow in proportion. */
  chamfer: number;
  /** Brand hex for `[data-talos-brand]`, or "" for talos's own accent. */
  accent: string;
  scheme: Scheme;
  motion: Motion;
  data: DataState;
  band: Band;
}

export const DEFAULTS: Readonly<TuneState> = {
  density: 1,
  type: 1.1,
  chamfer: 14,
  accent: "",
  scheme: "dark",
  motion: "on",
  data: "live",
  band: "nominal",
};

export const RANGES = {
  density: { min: 0.75, max: 1.25, step: 0.05 },
  type: { min: 0.9, max: 1.3, step: 0.05 },
  chamfer: { min: 0, max: 24, step: 2 },
} as const;

/** Brand accents, as `brandChannels()` input. */
export const ACCENTS = [
  { hex: "", name: "Talos" },
  { hex: "#f59e0b", name: "Amber" },
  { hex: "#f47b20", name: "Signal" },
  { hex: "#0d9488", name: "Teal" },
  { hex: "#6366f1", name: "Indigo" },
  { hex: "#003b73", name: "Navy" },
] as const;

export const SCHEMES: readonly Scheme[] = ["dark", "light"];
export const DATA_STATES: readonly DataState[] = ["live", "loading", "stale", "offline"];
export const BANDS: readonly Band[] = ["nominal", "warning", "critical"];

type Look = Omit<TuneState, "data" | "band">;

/** Named looks. A preset sets the look and leaves the data scenario alone. */
export const PRESETS: readonly { key: string; name: string; look: Look }[] = [
  { key: "console", name: "Console", look: { density: 1, type: 1.1, chamfer: 14, accent: "", scheme: "dark", motion: "on" } },
  { key: "dense-ops", name: "Dense ops", look: { density: 0.8, type: 1, chamfer: 8, accent: "#f59e0b", scheme: "dark", motion: "on" } },
  { key: "field", name: "Field", look: { density: 1.2, type: 1.25, chamfer: 20, accent: "#f47b20", scheme: "dark", motion: "off" } },
  { key: "light", name: "Light", look: { density: 1, type: 1.1, chamfer: 14, accent: "#003b73", scheme: "light", motion: "on" } },
];

/** The preset whose look equals the state's, if any. */
export function activePreset(s: TuneState): string | null {
  const keys = Object.keys(PRESETS[0].look) as (keyof Look)[];
  return PRESETS.find((p) => keys.every((k) => p.look[k] === s[k]))?.key ?? null;
}

const KEYS = Object.keys(DEFAULTS) as (keyof TuneState)[];

/** URL query keys, prefixed so they never collide with a page's own settings. */
export const QUERY_PREFIX = "tune-";

const clampStep = (v: number, r: { min: number; max: number; step: number }) => {
  const n = Math.min(r.max, Math.max(r.min, v));
  return Math.round(Math.round((n - r.min) / r.step) * r.step * 100 + r.min * 100) / 100;
};

const HEX = /^#[0-9a-f]{6}$/i;

/** Raw input keyed like the state: query strings, stored JSON, control values. */
export type TuneInput = Partial<Record<keyof TuneState, unknown>>;

/** One raw value for one key, checked; `undefined` when it is not valid. */
function parseValue(key: keyof TuneState, raw: unknown): unknown {
  const pick = (list: readonly string[]) => (typeof raw === "string" && list.includes(raw) ? raw : undefined);
  switch (key) {
    case "density":
    case "type":
    case "chamfer": {
      const n = typeof raw === "number" ? raw : parseFloat(String(raw));
      return Number.isFinite(n) ? clampStep(n, RANGES[key]) : undefined;
    }
    case "accent": {
      if (raw === "") return "";
      const hex = String(raw).startsWith("#") ? String(raw) : `#${raw}`;
      return HEX.test(hex) ? hex.toLowerCase() : undefined;
    }
    case "scheme": return pick(SCHEMES);
    case "motion": return pick(["on", "off"]);
    case "data": return pick(DATA_STATES);
    case "band": return pick(BANDS);
  }
}

/** A state from any partial input, every field checked and defaulted. */
export function normalize(input: TuneInput = {}): TuneState {
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const k of KEYS) {
    const v = parseValue(k, input[k]);
    if (v !== undefined) out[k] = v;
  }
  return out as unknown as TuneState;
}

/** The fields that differ from the defaults. */
export function changed(s: TuneState): Partial<TuneState> {
  return Object.fromEntries(KEYS.filter((k) => s[k] !== DEFAULTS[k]).map((k) => [k, s[k]])) as Partial<TuneState>;
}

/** Read the `tune-*` keys of a query string; `null` when there are none. */
export function fromQuery(params: URLSearchParams): TuneInput | null {
  const found: TuneInput = {};
  let any = false;
  for (const k of KEYS) {
    const raw = params.get(QUERY_PREFIX + k);
    if (raw !== null) { found[k] = raw; any = true; }
  }
  return any ? found : null;
}

/** Write the non-default fields as `tune-*` keys, removing the rest; other keys stay. */
export function toQuery(s: TuneState, params: URLSearchParams): URLSearchParams {
  const out = new URLSearchParams(params);
  for (const k of KEYS) out.delete(QUERY_PREFIX + k);
  for (const [k, v] of Object.entries(changed(s))) {
    out.set(QUERY_PREFIX + k, k === "accent" ? String(v).replace("#", "") : String(v));
  }
  return out;
}

/** What the look writes on `<html>`: custom properties and attributes (null = absent). */
export interface RootWrites {
  style: Record<string, string | null>;
  attrs: Record<string, string | null>;
}

const px = (n: number) => `${n}px`;

/**
 * The tokens and switches a state puts on `<html>`. Defaults write null, so the
 * package's own tokens.css values stand. Scheme and motion go through the
 * package's `./scheme` and `./motion` entries; they appear here so the head boot
 * can apply them before the first paint.
 */
export function rootWrites(s: TuneState): RootWrites {
  const brand = s.accent !== "";
  return {
    style: {
      "--talos-density-scale": s.density === DEFAULTS.density ? null : String(s.density),
      "--talos-type-scale": s.type === DEFAULTS.type ? null : String(s.type),
      "--talos-chamfer": s.chamfer === DEFAULTS.chamfer ? null : px(s.chamfer),
      "--talos-chamfer-btn": s.chamfer === DEFAULTS.chamfer ? null : px(Math.round((s.chamfer * 10) / 14)),
      "--talos-chamfer-flag": s.chamfer === DEFAULTS.chamfer ? null : px(Math.round((s.chamfer * 8) / 14)),
      "--talos-brand-hsl": brand ? brandChannels(s.accent) : null,
    },
    attrs: {
      "data-talos-brand": brand ? "" : null,
      "data-talos-brand-ink": brand ? brandInk(s.accent) : null,
      "data-talos-scheme": s.scheme,
      "data-talos-motion": s.motion === "off" ? "off" : null,
    },
  };
}

/**
 * The changed look as a CSS block a project pastes into its own stylesheet:
 * only the custom properties that differ from tokens.css, then the attributes
 * `<html>` needs, as a comment. Empty string when nothing changed.
 */
export function exportCss(s: TuneState): string {
  const { style, attrs } = rootWrites(s);
  const decls = Object.entries(style).filter(([, v]) => v !== null).map(([k, v]) => `  ${k}: ${v};`);
  const attrList = Object.entries(attrs)
    .filter(([k, v]) => v !== null && !(k === "data-talos-scheme" && v === DEFAULTS.scheme))
    .map(([k, v]) => (v === "" ? k : `${k}="${v}"`));
  if (!decls.length && !attrList.length) return "";
  const lines: string[] = [];
  if (decls.length) lines.push(":root {", ...decls, "}");
  if (attrList.length) lines.push(`/* on <html>: ${attrList.join(" ")} */`);
  return lines.join("\n");
}

export const STORAGE_KEY = "talos-site-tune";

/**
 * Inline `<head>` script: re-applies the stored look's `<html>` writes before
 * the first paint, so a tuned site does not flash the default look between
 * pages. A shared link (`?tune-*`) skips it; the runtime applies that one.
 */
export const TUNE_BOOT = `try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||"null"),h=document.documentElement;if(t&&t.root&&!/[?&]tune-/.test(location.search)){var s=t.root.style,a=t.root.attrs,k;for(k in s)if(s[k]!==null)h.style.setProperty(k,s[k]);for(k in a)if(a[k]!==null)h.setAttribute(k,a[k])}}catch(e){}`;
