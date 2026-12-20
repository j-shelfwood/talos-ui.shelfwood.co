/**
 * The workbench's settings schema: one typed `Setting` per control, read from
 * the pinned package's `custom-elements.json` (custom elements) or
 * `talos-classes.json` (CSS blocks). The control panel, the code pane, the URL
 * and the Settings table all read this one list.
 *
 * Custom elements are typed by the manifest alone (talos 0.19 attribute
 * metadata: union types, defaults, `x-talos-range`); every manifest field name
 * lives in `readAttribute` below. CSS blocks carry no such metadata, so their
 * groups, attributes and descriptions come from the scenario's hints.
 */
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";
import classes from "@j_shelfwood/talos-ui/talos-classes.json";

import type { BlockHints, Bound, Option, Setting, Workbench, WrittenAs } from "./types";

/** A manifest attribute as the package ships it. */
interface ManifestAttribute {
  name: string;
  type?: { text?: string };
  default?: string;
  description?: string;
  "x-talos-range"?: { min: number | string; max: number | string; step: number };
}

const unquote = (s: string) => s.trim().replace(/^(['"`])(.*)\1$/, "$2");
const isLiteral = (p: string) => /^(['"`]).*\1$/.test(p);

const labelFor = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ");

const option = (v: string): Option => ({ value: v, label: v === "" ? "Default" : labelFor(v) });

/**
 * One end of an `x-talos-range`. A string names another attribute: the
 * control reads that attribute's live value, else its default, else its own
 * range bound on the same side.
 */
function boundOf(b: number | string, side: "min" | "max", attrs: Map<string, ManifestAttribute>): Bound {
  if (typeof b === "number") return b;
  const ref = attrs.get(b);
  const def = Number(ref?.default);
  const own = ref?.["x-talos-range"]?.[side];
  const fallback = ref?.default !== undefined && Number.isFinite(def) ? def : typeof own === "number" ? own : undefined;
  return { attr: b, fallback };
}

/** The one place that reads manifest attribute fields. */
function readAttribute(a: ManifestAttribute, attrs: Map<string, ManifestAttribute>): Setting {
  const parts = (a.type?.text ?? "string").split("|").map((p) => p.trim());
  const literals = parts.filter(isLiteral).map(unquote);
  const rawDefault = a.default === undefined ? null : unquote(String(a.default));
  const r = a["x-talos-range"];
  const base = {
    name: a.name,
    label: labelFor(a.name),
    writtenAs: { kind: "attribute", attr: a.name } as WrittenAs,
    description: a.description,
  };
  if (parts.includes("boolean")) {
    if (!literals.length) return { ...base, kind: "switch", default: null };
    const bare = literals.includes("on") ? "present" : "on";
    return { ...base, kind: "choice", options: ["", bare, ...literals].map(option), bare, default: "" };
  }
  if (parts.includes("number") || r) {
    return {
      ...base,
      kind: "number",
      range: r && { min: boundOf(r.min, "min", attrs), max: boundOf(r.max, "max", attrs), step: r.step },
      specials: literals.length ? literals.map(option) : undefined,
      default: rawDefault,
    };
  }
  if (literals.length) {
    const values = rawDefault === null ? ["", ...literals] : literals.includes(rawDefault) ? literals : [rawDefault, ...literals];
    return { ...base, kind: "choice", options: values.map(option), default: rawDefault ?? "" };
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
  const byName = new Map(attrs.map((a) => [a.name, a]));
  return attrs.map((a) => readAttribute(a, byName));
}

/** Whether `name` is a custom element in the manifest (else it is a CSS block). */
export const isElement = (name: string) => declarations.some((d) => d.tagName === name);

const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];

/**
 * Settings for a CSS block from `talos-classes.json`. Size modifiers become one
 * choice; the hints name the other exclusive groups; every modifier left over
 * becomes a switch. Element modifiers (`__item--critical`) sit on a child, not
 * on the block, so they are settings only where `hints.parts` names their
 * element: one control per element, written on that descendant (a choice, or
 * a switch for a lone value).
 */
export function blockSettings(block: string, hints: BlockHints = {}): Setting[] {
  const entry = (classes as { modules: { blocks: { name: string; modifiers: string[] }[] }[] }).modules
    .flatMap((m) => m.blocks)
    .find((b) => b.name === block);
  if (!entry) throw new Error(`sandbox: .${block} is not in talos-classes.json`);
  const mods = entry.modifiers
    .filter((m) => m.startsWith("--"))
    .map((m) => m.slice(2))
    .filter((m) => !hints.omit?.includes(m));
  const parts = new Map<string, string[]>();
  for (const m of entry.modifiers.filter((m) => m.startsWith("__"))) {
    const [part, value] = m.split("--");
    if (hints.parts?.[part]) parts.set(part, [...(parts.get(part) ?? []), value]);
  }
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
      options: [g.default, ...g.values].map((v) => ({
        value: v === g.default ? "" : v,
        label: SIZES.includes(v) ? v.toUpperCase() : labelFor(v),
      })),
      default: "",
    });
  }
  const sizes = mods.filter((m) => SIZES.includes(m) && !grouped.has(m));
  if (sizes.length) {
    sizes.forEach((s) => grouped.add(s));
    const ordered = [...new Set([...sizes, "md"])].sort((a, b) => SIZES.indexOf(a) - SIZES.indexOf(b));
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
  for (const [part, found] of parts) {
    const hint = hints.parts?.[part] ?? {};
    const values = hint.values ?? found;
    const name = part.slice(2);
    const writtenAs: WrittenAs = { kind: "modifier", block: `${block}${part}`, selector: hint.selector ?? `.${block}${part}` };
    const label = hint.label ?? labelFor(name);
    settings.push(
      values.length === 1
        ? { name, label, kind: "switch", writtenAs, options: [{ value: values[0], label: values[0] }], default: null }
        : { name, label, kind: "choice", writtenAs, options: ["", ...values].map(option), default: "" },
    );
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
    const values = (s.options ?? [])
      .filter((o) => o.value !== "")
      .map((o) => (o.value === s.bare ? "the bare attribute" : o.value))
      .join(", ");
    return s.options?.some((o) => o.value === "") ? `${values}, or none` : values;
  }
  if (s.kind === "number") {
    const b = (x: Bound) => (typeof x === "number" ? String(x) : x.attr);
    const numbers = s.range ? `${b(s.range.min)} to ${b(s.range.max)}` : "a number";
    return s.specials ? `${numbers}, or ${s.specials.map((o) => o.value).join(", ")}` : numbers;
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
