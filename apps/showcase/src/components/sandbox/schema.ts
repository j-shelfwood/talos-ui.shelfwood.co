/**
 * The workbench's settings schema: one typed `Setting` per control, read from
 * the pinned package's `custom-elements.json` (custom elements) or
 * `talos-classes.json` (CSS blocks). The control panel, the code pane, the URL
 * and the Settings table all read this one list.
 *
 * Every manifest field name lives in `readAttribute` below, so the richer
 * manifest (union types, defaults, numeric ranges) drops in by editing that one
 * function when the site pins the talos version that ships it.
 */
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";
import classes from "@j_shelfwood/talos-ui/talos-classes.json";

export type SettingKind = "switch" | "choice" | "number" | "text";

/** Where a setting lands on the live element. */
export type WrittenAs =
  | { kind: "attribute"; attr: string }
  | { kind: "modifier"; block: string }
  | { kind: "text"; selector?: string };

/** A numeric bound: a number, or the name of an attribute whose current value is the bound. */
export type Bound = number | { attr: string };

export interface Option {
  value: string;
  label: string;
}

export interface Setting {
  /** Key in the URL and on the control (`data-setting`). */
  name: string;
  /** Plain-language label for the control. */
  label: string;
  kind: SettingKind;
  writtenAs: WrittenAs;
  /** `choice`: the allowed values. An option whose value is `""` is "absent". */
  options?: Option[];
  /** `number`: a known range turns the control into a slider. */
  range?: { min: Bound; max: Bound; step?: number };
  /** Value when the attribute or class is absent; `null` = absent means "not set". */
  default: string | null;
  description?: string;
}

/** A manifest attribute as the package ships it, every field optional. */
interface ManifestAttribute {
  name: string;
  type?: { text?: string };
  default?: string;
  description?: string;
  [extension: string]: unknown;
}

/**
 * The 0.13 instrument contract (talos docs/specs/0.13-instrument-contract.md):
 * the shared attributes the manifest types as plain `string` today. Used only
 * where the manifest itself gives no union or boolean.
 */
const CONTRACT: Record<string, { kind: SettingKind; options?: string[] }> = {
  static: { kind: "switch" },
  state: { kind: "choice", options: ["", "live", "loading", "stale", "offline", "unknown"] },
  format: { kind: "choice", options: ["", "number", "compact", "percent", "bytes", "duration", "currency"] },
  precision: { kind: "number" },
  duration: { kind: "number" },
  "stale-after": { kind: "number" },
};

/**
 * What each shared instrument-contract attribute does; the manifest carries no
 * per-element description for these.
 */
export const CONTRACT_DESCRIPTIONS: Record<string, string> = {
  format: "number | compact | percent | bytes | duration | currency; the readout's number format",
  precision: "fraction digits of the formatted value",
  currency: "ISO 4217 code when format=currency",
  locale: "BCP 47 locale for formatting; defaults to the page locale",
  state: "live | loading | stale | offline | unknown; sets data-state on the host",
  "updated-at": "time of the last sample (ISO or epoch ms); drives the age caption",
  "stale-after": "seconds after updated-at at which the element reads stale",
  static: "boolean; turns motion off for this element only",
  duration: "transition length in ms",
  label: "caption and accessible name",
};

/** Attributes bounded by the element's own domain when it has `min` and `max`. */
const IN_DOMAIN = new Set(["value", "warn", "crit", "low", "high", "setpoint", "target"]);

const unquote = (s: string) => s.trim().replace(/^(['"`])(.*)\1$/, "$2");

/** `"a" | "b"` (quoted string literals only) → ["a", "b"]; anything else → null. */
function unionOf(text: string | undefined): string[] | null {
  if (!text || !text.includes("|")) return null;
  const parts = text.split("|").map((p) => p.trim());
  if (!parts.every((p) => /^(['"`]).*\1$/.test(p) || p === "undefined" || p === "null")) return null;
  return parts.filter((p) => p !== "undefined" && p !== "null").map(unquote);
}

function rangeOf(a: ManifestAttribute): Setting["range"] | undefined {
  const r = (a["x-talos-range"] ?? a.range) as { min?: number; max?: number; step?: number } | undefined;
  if (r && typeof r.min === "number" && typeof r.max === "number") return { min: r.min, max: r.max, step: r.step };
  return undefined;
}

const labelFor = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ");

const optionLabel = (v: string) => (v === "" ? "Default" : labelFor(v));

/** The one place that reads manifest attribute fields. */
function readAttribute(a: ManifestAttribute, siblings: Set<string>): Setting {
  const text = a.type?.text?.trim();
  const union = unionOf(text);
  const contract = CONTRACT[a.name];
  const rawDefault = a.default === undefined ? null : unquote(String(a.default));
  const base = {
    name: a.name,
    label: labelFor(a.name),
    writtenAs: { kind: "attribute", attr: a.name } as WrittenAs,
    description: a.description ?? CONTRACT_DESCRIPTIONS[a.name],
  };
  if (text === "boolean" || (!union && contract?.kind === "switch")) {
    return { ...base, kind: "switch", default: null };
  }
  const values = union ?? contract?.options;
  if (values) {
    const opts = rawDefault !== null && !values.includes(rawDefault) ? [rawDefault, ...values] : values;
    return {
      ...base,
      kind: "choice",
      options: opts.map((v) => ({ value: v, label: optionLabel(v) })),
      default: rawDefault ?? (opts.includes("") ? "" : null),
    };
  }
  if (text === "number" || contract?.kind === "number") {
    const range =
      rangeOf(a) ??
      (IN_DOMAIN.has(a.name) && siblings.has("min") && siblings.has("max")
        ? { min: { attr: "min" }, max: { attr: "max" } }
        : undefined);
    return { ...base, kind: "number", range, default: rawDefault };
  }
  return { ...base, kind: "text", default: rawDefault };
}

type Declaration = { tagName?: string; attributes?: ManifestAttribute[]; description?: string; summary?: string };
const declarations: Declaration[] = (manifest as { modules: { declarations?: Declaration[] }[] }).modules.flatMap(
  (m) => m.declarations ?? [],
);

/** The manifest declaration of a custom element, or a thrown error naming the tag. */
export function declarationOf(tag: string): Declaration {
  const decl = declarations.find((d) => d.tagName === tag);
  if (!decl) throw new Error(`sandbox: ${tag} is not in custom-elements.json`);
  return decl;
}

/** One setting per observed attribute of a custom element, in manifest order. */
export function elementSettings(tag: string): Setting[] {
  const attrs = declarationOf(tag).attributes ?? [];
  const names = new Set(attrs.map((a) => a.name));
  return attrs.map((a) => readAttribute(a, names));
}

const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];

export interface BlockHints {
  /** Modifier groups that exclude each other: label → modifiers without the `--`. */
  groups?: Record<string, { label: string; default: string; values: string[] }>;
  /** Plain attributes on the block element that act as settings (e.g. `disabled`). */
  attributes?: { name: string; label?: string; description?: string }[];
  /** A text setting for the element's label; `selector` targets a child. */
  text?: { name: string; label: string; selector?: string; description?: string };
  /** Modifiers left out of the panel (e.g. ones that need extra markup). */
  omit?: string[];
}

/**
 * Settings for a CSS block from `talos-classes.json`. Size modifiers become one
 * choice; the hints name the other exclusive groups; every modifier left over
 * becomes a switch.
 */
export function blockSettings(block: string, hints: BlockHints = {}): Setting[] {
  const entry = (classes as { modules: { blocks: { name: string; modifiers: string[] }[] }[] }).modules
    .flatMap((m) => m.blocks)
    .find((b) => b.name === block);
  if (!entry) throw new Error(`sandbox: .${block} is not in talos-classes.json`);
  const mods = entry.modifiers.map((m) => m.replace(/^--/, "")).filter((m) => !hints.omit?.includes(m));
  const grouped = new Set<string>();
  const settings: Setting[] = [];
  const modifier = { kind: "modifier", block } as WrittenAs;

  if (hints.text) {
    settings.push({
      name: hints.text.name,
      label: hints.text.label,
      kind: "text",
      writtenAs: { kind: "text", selector: hints.text.selector },
      default: null,
      description: hints.text.description,
    });
  }
  for (const [name, g] of Object.entries(hints.groups ?? {})) {
    g.values.forEach((v) => grouped.add(v));
    settings.push({
      name,
      label: g.label,
      kind: "choice",
      writtenAs: modifier,
      options: [g.default, ...g.values].map((v) => ({ value: v === g.default ? "" : v, label: labelFor(v) })),
      default: "",
    });
  }
  const sizes = mods.filter((m) => SIZES.includes(m) && !grouped.has(m));
  if (sizes.length) {
    sizes.forEach((s) => grouped.add(s));
    const ordered = [...sizes, "md"].sort((a, b) => SIZES.indexOf(a) - SIZES.indexOf(b));
    settings.push({
      name: "size",
      label: "Size",
      kind: "choice",
      writtenAs: modifier,
      options: ordered.map((v) => ({ value: v === "md" ? "" : v, label: v.toUpperCase() })),
      default: "",
    });
  }
  for (const m of mods.filter((m) => !grouped.has(m))) {
    settings.push({ name: m, label: labelFor(m), kind: "switch", writtenAs: modifier, options: [{ value: m, label: m }], default: null });
  }
  for (const a of hints.attributes ?? []) {
    settings.push({
      name: a.name,
      label: a.label ?? labelFor(a.name),
      kind: "switch",
      writtenAs: { kind: "attribute", attr: a.name },
      default: null,
      description: a.description,
    });
  }
  return settings;
}

/** What a workbench page declares about its component: the site-owned part of the scenario. */
export interface Workbench {
  /** Custom element tag; or */
  tag?: string;
  /** CSS block name from talos-classes.json (e.g. "talos-button"). */
  block?: string;
  /** Exclusive modifier groups, attributes and text for a CSS block. */
  hints?: BlockHints;
  /** Settings shown first, in this order; the rest sit under "More settings". */
  surface?: string[];
  /** Settings left out of the panel and the table. */
  omit?: string[];
  /** Plain-language labels, by setting name. */
  labels?: Record<string, string>;
  /** Plain-language "what it does", by setting name, where the manifest has none. */
  describe?: Record<string, string>;
  /** Attributes the live-driver feed writes; adds the "Live data" switch. */
  feed?: string[];
}

/** The settings of one workbench: what the panel renders and the Settings table lists. */
export function workbenchSettings(w: Workbench): Setting[] {
  if (!w.tag === !w.block) throw new Error("sandbox: a workbench names exactly one of tag or block");
  return (w.tag ? elementSettings(w.tag) : blockSettings(w.block!, w.hints))
    .filter((s) => !w.omit?.includes(s.name))
    .map((s) => ({ ...s, label: w.labels?.[s.name] ?? s.label, description: s.description ?? w.describe?.[s.name] }));
}

/** "Takes" column of the Settings table: the allowed values or range, in words. */
export function takes(s: Setting): string {
  if (s.kind === "switch") return "on or off";
  if (s.kind === "choice") {
    const values = (s.options ?? []).filter((o) => o.value !== "").map((o) => o.value).join(", ");
    return s.options?.some((o) => o.value === "") ? `${values}, or none` : values;
  }
  if (s.kind === "number") {
    if (!s.range) return "a number";
    const b = (x: Bound) => (typeof x === "number" ? String(x) : x.attr);
    return `${b(s.range.min)} to ${b(s.range.max)}`;
  }
  return "text";
}

/** "Written as" column: the attribute or class the setting writes. */
export function writtenAs(s: Setting): string {
  const w = s.writtenAs;
  if (w.kind === "attribute") return w.attr;
  if (w.kind === "modifier") {
    const vals = (s.options ?? []).filter((o) => o.value !== "").map((o) => o.value);
    return vals.length === 1 ? `.${w.block}--${vals[0]}` : `.${w.block}--{${vals.join("|")}}`;
  }
  return w.selector ? `text of ${w.selector}` : "text content";
}
