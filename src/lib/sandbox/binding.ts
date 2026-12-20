// Bind controls to the live element and track which settings its feed owns.
import type { Bound, Setting } from "./types";
import { driveLive } from "@lib/shared/live-driver";

export interface SandboxConfig {
  /** Custom element tag, or null for a CSS block. */
  tag: string | null;
  settings: Setting[];
  /** Run the live-driver feed on the stage. */
  live: boolean;
}

/** A control's value for an option whose value is "" (attribute or class absent). */
export const NONE = "-";

/** The special-value toggle's option for "a number" on a `number | "auto"` setting. */
export const NUMERIC = "#";

export type Value = string | null;

/** Current value of one setting on the live element; `null` is absent. */
export function read(el: HTMLElement, s: Setting): Value {
  const w = s.writtenAs;
  if (w.kind === "attribute") {
    if (s.kind === "switch") return el.hasAttribute(w.attr) ? "" : null;
    const v = el.getAttribute(w.attr);
    return s.bare !== undefined && v === "" ? s.bare : v;
  }
  if (w.kind === "modifier") {
    const node = w.selector ? el.querySelector(w.selector) : el;
    const on = (s.options ?? []).find((o) => o.value !== "" && node?.classList.contains(`${w.block}--${o.value}`));
    if (s.kind === "switch") return on ? "" : null;
    return on ? on.value : "";
  }
  const node = w.selector ? el.querySelector(w.selector) : el;
  return node?.textContent?.trim() ?? null;
}

function write(el: HTMLElement, s: Setting, v: Value) {
  const w = s.writtenAs;
  if (w.kind === "attribute") {
    if (v === null) el.removeAttribute(w.attr);
    else el.setAttribute(w.attr, s.bare !== undefined && v === s.bare ? "" : v);
    return;
  }
  if (w.kind === "modifier") {
    const node = w.selector ? el.querySelector(w.selector) : el;
    if (!node) return;
    for (const o of s.options ?? []) if (o.value) node.classList.remove(`${w.block}--${o.value}`);
    const cls = s.kind === "switch" ? (v === null ? "" : s.options?.[0]?.value) : v;
    if (cls) node.classList.add(`${w.block}--${cls}`);
    return;
  }
  const node = w.selector ? el.querySelector(w.selector) : el;
  if (node) node.textContent = v ?? "";
}

function controlValue(c: HTMLElement): string | null {
  if (c instanceof HTMLInputElement) return c.type === "checkbox" ? (c.checked ? "" : null) : c.value;
  if (c.localName === "talos-number-field") return c.getAttribute("value");
  return (c as HTMLElement & { value?: unknown }).value == null ? c.getAttribute("value") : String((c as any).value);
}

const isSpecial = (s: Setting, v: Value) => v !== null && !!s.specials?.some((o) => o.value === v);

function setControl(c: HTMLElement, s: Setting, v: Value) {
  const shownValue = v ?? s.default;
  if (c.dataset.role === "special") {
    const shown = isSpecial(s, shownValue) ? shownValue! : NUMERIC;
    if (c.getAttribute("value") !== shown) c.setAttribute("value", shown);
    return;
  }
  if (c instanceof HTMLInputElement) {
    if (c.type === "checkbox") c.checked = v !== null;
    else if (c.type === "range") {
      const special = isSpecial(s, shownValue);
      const unset = !special && shownValue == null;
      c.closest(".sb-row")?.toggleAttribute("data-special", special);
      c.closest(".sb-row")?.toggleAttribute("data-unset", unset);
      if (!special && document.activeElement !== c) c.value = shownValue ?? c.min;
      const out = c.parentElement?.querySelector<HTMLOutputElement>("output");
      if (out) out.textContent = special ? "—" : shownValue ?? "—";
      const pct = ((Number(c.value) - Number(c.min)) / (Number(c.max) - Number(c.min) || 1)) * 100;
      c.style.setProperty("--_pct", String(pct));
    } else if (document.activeElement !== c) c.value = v ?? "";
    return;
  }
  if (c.localName === "talos-number-field" && isSpecial(s, shownValue)) return;
  const shown = s.kind === "choice" ? (shownValue === null || shownValue === "" ? NONE : shownValue) : v;
  if (shown === null) c.removeAttribute("value");
  else if (c.getAttribute("value") !== shown) c.setAttribute("value", shown);
}

/** A bound's value now: a number, or the named attribute's live value, else its fallback. */
function bound(el: HTMLElement, b: Bound): number {
  if (typeof b === "number") return b;
  const live = parseFloat(el.getAttribute(b.attr) ?? "");
  return Number.isFinite(live) ? live : b.fallback ?? NaN;
}

/** The live binding of one element and its controls; see `bindWorkbench`. */
export interface Binding {
  /** Read the element back into the controls (and run `onRender`). */
  render(): void;
  /** Every setting back to the element's starting markup; the feed back to `cfg.live`. */
  reset(): void;
  /** Start or stop the live-driver feed. */
  setFeed(on: boolean): void;
  /** Whether the live feed runs. */
  feedOn(): boolean;
  /** Write one setting without counting it as the feed's (no render). */
  write(s: Setting, v: Value): void;
  /** Whether the feed writes this setting's attribute. */
  isFed(s: Setting): boolean;
  /** Each setting's value in the starting markup. */
  baseline: Map<string, Value>;
}

/**
 * Binds the controls under `root` (`[data-setting]`) to `target`: a control
 * writes its setting onto the element, any change of the element is read back
 * into the controls, and the live feed runs on `scene`. The attributes the feed
 * writes are learned from the element itself: every attribute write the binding
 * did not make is the feed's, and a control on one of them stops the feed.
 * The workbench page and the gallery cards both mount through this.
 */
export function bindWorkbench(
  root: HTMLElement,
  target: HTMLElement,
  scene: HTMLElement,
  cfg: SandboxConfig,
  onRender: () => void = () => {},
): Binding {
  const feedSwitch = root.querySelector<HTMLInputElement>("[data-sandbox-feed]");
  const byName = new Map(cfg.settings.map((s) => [s.name, s]));
  const controls = [...root.querySelectorAll<HTMLElement>("[data-setting]")];
  const baseline = new Map(cfg.settings.map((s) => [s.name, read(target, s)]));
  const attrOf = (s: Setting) => (s.writtenAs.kind === "attribute" ? s.writtenAs.attr : null);
  const fed = new Set<string>();
  let stopFeed: (() => void) | null = null;
  let syncing = false;

  // Every attribute write the binding did not make is the feed's.
  const observer = new MutationObserver((records) => {
    learn(records);
    if (!syncing) render();
  });
  const learn = (records: MutationRecord[]) => {
    if (stopFeed) for (const r of records) if (r.attributeName) fed.add(r.attributeName);
  };
  /** Write without the observer counting it as the feed's. */
  const own = (fn: () => void) => {
    learn(observer.takeRecords());
    fn();
    observer.takeRecords();
  };

  const isFed = (s: Setting) => {
    const a = attrOf(s);
    return a !== null && fed.has(a);
  };
  const feedOn = () => stopFeed !== null;
  const setFeed = (on: boolean) => {
    if (on && !stopFeed) stopFeed = driveLive(scene);
    if (!on && stopFeed) {
      learn(observer.takeRecords());
      stopFeed();
      stopFeed = null;
    }
    if (feedSwitch) feedSwitch.checked = on;
  };

  /** Slider ends follow the attributes they name (warn runs min..max). */
  const syncRanges = () => {
    for (const c of controls) {
      const s = byName.get(c.dataset.setting!);
      if (!(c instanceof HTMLInputElement) || c.type !== "range" || !s?.range) continue;
      const lo = bound(target, s.range.min);
      const hi = bound(target, s.range.max);
      if (Number.isFinite(lo)) c.min = String(lo);
      if (Number.isFinite(hi)) c.max = String(hi);
      c.step = String(s.range.step);
    }
  };

  const render = () => {
    syncing = true;
    syncRanges();
    for (const c of controls) {
      const s = byName.get(c.dataset.setting!);
      if (s) setControl(c, s, read(target, s));
    }
    syncing = false;
    onRender();
  };

  const apply = (s: Setting, v: Value) => {
    if (isFed(s)) setFeed(false);
    own(() => write(target, s, v));
    render();
  };

  /** What a control's current value writes; the default of an attribute choice writes nothing. */
  const valueOf = (c: HTMLElement, s: Setting): Value => {
    let v = controlValue(c);
    if (c.dataset.role === "special" && v === NUMERIC) {
      const numeric = controls.find((o) => o !== c && o.dataset.setting === s.name);
      v = numeric ? controlValue(numeric) : null;
      if (v === null || v === "") v = s.range ? String(bound(target, s.range.min)) : "0";
    }
    const attribute = s.writtenAs.kind === "attribute";
    if (s.kind === "choice" && (v === NONE || v === "")) v = attribute ? null : "";
    if (s.kind === "choice" && attribute && v === s.default) v = null;
    if (s.kind === "number" && (v === "" || (v !== null && v === s.default))) v = null;
    if (s.kind === "text" && v === "" && attribute) v = null;
    return v;
  };

  for (const c of controls) {
    const s = byName.get(c.dataset.setting!);
    if (!s) continue;
    const onChange = () => {
      if (!syncing) apply(s, valueOf(c, s));
    };
    c.addEventListener(c instanceof HTMLInputElement && c.type !== "checkbox" ? "input" : "change", onChange);
    if (c.localName.startsWith("talos-")) c.addEventListener("talos:change", onChange);
  }

  const reset = () => {
    setFeed(false);
    own(() => {
      for (const s of cfg.settings) write(target, s, baseline.get(s.name) ?? null);
    });
    setFeed(cfg.live);
    render();
  };
  feedSwitch?.addEventListener("change", () => {
    setFeed(feedSwitch.checked);
    render();
  });

  observer.observe(target, {
    attributes: true,
    attributeFilter: cfg.settings.flatMap((s) => (s.writtenAs.kind === "attribute" ? [s.writtenAs.attr] : [])),
  });

  // The feed seeds its first frame at once, which names the fed attributes.
  setFeed(cfg.live);
  learn(observer.takeRecords());
  return { render, reset, setFeed, feedOn, isFed, baseline, write: (s, v) => own(() => write(target, s, v)) };
}

