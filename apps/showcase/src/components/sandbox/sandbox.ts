/**
 * The workbench's client side. One `[data-sandbox]` root per page: its controls
 * write settings onto the live element in the stage (talos elements react to
 * attribute writes, so nothing re-renders), and every change refreshes the code
 * pane and the URL. The live element is the only state: controls, code and URL
 * are read back from it, so the live feed and the controls never disagree.
 */
import type { Bound, Setting } from "./schema";
import { driveLive } from "../live-driver";

export interface SandboxConfig {
  /** Custom element tag, or null for a CSS block. */
  tag: string | null;
  settings: Setting[];
  /** Attributes the live feed writes; a control on one of them stops the feed. */
  feed: string[];
}

/** A control's value for an option whose value is "" (attribute or class absent). */
export const NONE = "-";

type Value = string | null;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Current value of one setting on the live element; `null` is absent. */
function read(el: HTMLElement, s: Setting): Value {
  const w = s.writtenAs;
  if (w.kind === "attribute") {
    if (s.kind === "switch") return el.hasAttribute(w.attr) ? "" : null;
    return el.getAttribute(w.attr);
  }
  if (w.kind === "modifier") {
    const on = (s.options ?? []).find((o) => o.value !== "" && el.classList.contains(`${w.block}--${o.value}`));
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
    else el.setAttribute(w.attr, v);
    return;
  }
  if (w.kind === "modifier") {
    for (const o of s.options ?? []) if (o.value) el.classList.remove(`${w.block}--${o.value}`);
    const cls = s.kind === "switch" ? (v === null ? "" : s.options?.[0]?.value) : v;
    if (cls) el.classList.add(`${w.block}--${cls}`);
    return;
  }
  const node = w.selector ? el.querySelector(w.selector) : el;
  if (node) node.textContent = v ?? "";
}

/** Whether `v` is what the element shows with the setting left out. */
const isDefault = (s: Setting, v: Value) => {
  if (s.kind === "switch") return v === null;
  if (s.kind === "choice") return v === null || v === "" || v === s.default;
  return v === null || v === s.default;
};

/** Markup of the live element with every default-valued setting left out. */
function serialise(el: HTMLElement, cfg: SandboxConfig): string {
  if (cfg.tag) {
    const attrs = cfg.settings
      .map((s) => [s, read(el, s)] as const)
      .filter(([s, v]) => !isDefault(s, v))
      .map(([s, v]) => (s.kind === "switch" ? s.name : `${s.name}="${esc(v ?? "")}"`));
    return `<${cfg.tag}${attrs.map((a) => ` ${a}`).join("")}></${cfg.tag}>`;
  }
  const clone = el.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-sandbox-target");
  for (const node of [clone, ...clone.querySelectorAll("*")]) {
    for (const a of [...node.attributes]) if (a.name.startsWith("data-astro-")) node.removeAttribute(a.name);
  }
  if (clone.getAttribute("class") === "") clone.removeAttribute("class");
  return pretty(clone.outerHTML);
}

/** Puts each child element of a CSS block on its own indented line. */
function pretty(html: string): string {
  const m = html.match(/^(<[^>]+>)([\s\S]*)(<\/[a-z0-9-]+>)$/i);
  if (!m) return html;
  const inner = m[2].trim().replace(/>\s+</g, "><");
  return inner ? `${m[1]}\n  ${inner}\n${m[3]}` : html;
}

/** Light syntax colouring with the talos code tokens: tags, attribute names, strings. */
function highlight(code: string): string {
  const html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return html.replace(/(&lt;\/?)([a-z][a-z0-9-]*)([^&]*?)(\/?&gt;)/gi, (_m, open, name, rest, close) => {
    const attrs = rest.replace(
      /([a-z_:][-a-z0-9_:.]*)(=)("[^"]*")?/gi,
      (_a: string, n: string, eq: string, val = "") =>
        `<span class="tok-attr">${n}</span>${eq}${val ? `<span class="tok-str">${val}</span>` : ""}`,
    ).replace(/(\s)([a-z][-a-z0-9]*)(?=\s|$)/gi, '$1<span class="tok-attr">$2</span>');
    return `<span class="tok-punct">${open}</span><span class="tok-tag">${name}</span>${attrs}<span class="tok-punct">${close}</span>`;
  });
}

/** URL value of a setting: switches as 1/0, absent as the empty string. */
const toParam = (s: Setting, v: Value) => (s.kind === "switch" ? (v === null ? "0" : "1") : v ?? "");
const fromParam = (s: Setting, p: string): Value => {
  if (s.kind === "switch") return p === "1" ? "" : null;
  if (s.kind === "choice") return p;
  return p === "" ? null : p;
};

function controlValue(c: HTMLElement): string | null {
  if (c instanceof HTMLInputElement) return c.type === "checkbox" ? (c.checked ? "" : null) : c.value;
  if (c.localName === "talos-number-field") return c.getAttribute("value");
  return (c as HTMLElement & { value?: unknown }).value == null ? c.getAttribute("value") : String((c as any).value);
}

function setControl(c: HTMLElement, s: Setting, v: Value) {
  if (c instanceof HTMLInputElement) {
    if (c.type === "checkbox") c.checked = v !== null;
    else if (document.activeElement !== c) c.value = v ?? "";
    if (c.type === "range") {
      const out = c.parentElement?.querySelector<HTMLOutputElement>("output");
      if (out) out.textContent = v ?? "—";
      const pct = ((Number(c.value) - Number(c.min)) / (Number(c.max) - Number(c.min) || 1)) * 100;
      c.style.setProperty("--_pct", String(pct));
    }
    return;
  }
  const shown = s.kind === "choice" ? (v === null || v === "" ? NONE : v) : v;
  if (shown === null) c.removeAttribute("value");
  else if (c.getAttribute("value") !== shown) c.setAttribute("value", shown);
}

const bound = (el: HTMLElement, b: Bound) => (typeof b === "number" ? b : Number(el.getAttribute(b.attr) ?? NaN));

export function mountSandbox(root: HTMLElement) {
  const cfg: SandboxConfig = JSON.parse(root.querySelector("[data-sandbox-config]")!.textContent!);
  const target = root.querySelector<HTMLElement>("[data-sandbox-target]")!;
  const scene = root.querySelector<HTMLElement>("[data-sandbox-scene]")!;
  const code = root.querySelector<HTMLElement>("[data-sandbox-code]")!;
  const copyLink = root.querySelector<HTMLElement>("[data-sandbox-link]");
  const feedSwitch = root.querySelector<HTMLInputElement>("[data-sandbox-feed]");
  const byName = new Map(cfg.settings.map((s) => [s.name, s]));
  const controls = [...root.querySelectorAll<HTMLElement>("[data-setting]")];
  const baseline = new Map(cfg.settings.map((s) => [s.name, read(target, s)]));
  let stopFeed: (() => void) | null = null;
  let syncing = false;

  const feedOn = () => stopFeed !== null;
  const setFeed = (on: boolean) => {
    if (on && !stopFeed) stopFeed = driveLive(scene);
    if (!on && stopFeed) {
      stopFeed();
      stopFeed = null;
    }
    if (feedSwitch) feedSwitch.checked = on;
  };

  const syncRanges = () => {
    for (const c of controls) {
      const s = byName.get(c.dataset.setting!);
      if (!(c instanceof HTMLInputElement) || c.type !== "range" || !s?.range) continue;
      const lo = bound(target, s.range.min);
      const hi = bound(target, s.range.max);
      if (Number.isFinite(lo)) c.min = String(lo);
      if (Number.isFinite(hi)) c.max = String(hi);
      c.step = String(s.range.step ?? (Number.isFinite(lo) && Number.isFinite(hi) && hi - lo <= 10 ? 0.1 : 1));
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
    code.innerHTML = highlight(serialise(target, cfg));
    const params = new URLSearchParams();
    for (const s of cfg.settings) {
      if (feedOn() && s.writtenAs.kind === "attribute" && cfg.feed.includes(s.writtenAs.attr)) continue;
      const v = read(target, s);
      if (v !== baseline.get(s.name)) params.set(s.name, toParam(s, v));
    }
    const qs = params.toString();
    const url = `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`;
    if (url !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(null, "", url);
    copyLink?.setAttribute("value", new URL(url, location.href).href);
  };

  const apply = (s: Setting, v: Value) => {
    if (s.writtenAs.kind === "attribute" && cfg.feed.includes(s.writtenAs.attr)) setFeed(false);
    write(target, s, v);
    render();
  };

  for (const c of controls) {
    const s = byName.get(c.dataset.setting!);
    if (!s) continue;
    const onChange = () => {
      if (syncing) return;
      let v = controlValue(c);
      if (s.kind === "choice" && (v === NONE || v === "")) v = s.writtenAs.kind === "attribute" ? null : "";
      if (s.kind === "number" && v === "") v = null;
      if (s.kind === "text" && v === "" && s.writtenAs.kind === "attribute") v = null;
      apply(s, v);
    };
    c.addEventListener(c instanceof HTMLInputElement && c.type !== "checkbox" ? "input" : "change", onChange);
    if (c.localName.startsWith("talos-")) c.addEventListener("talos:change", onChange);
  }

  root.querySelector("[data-sandbox-reset]")?.addEventListener("click", () => {
    for (const s of cfg.settings) write(target, s, baseline.get(s.name) ?? null);
    setFeed(cfg.feed.length > 0);
    render();
  });
  feedSwitch?.addEventListener("change", () => {
    setFeed(feedSwitch.checked);
    render();
  });

  // The feed writes attributes on its own; re-read the element after each write.
  new MutationObserver(() => {
    if (!syncing) render();
  }).observe(target, {
    attributes: true,
    attributeFilter: cfg.settings.flatMap((s) => (s.writtenAs.kind === "attribute" ? [s.writtenAs.attr] : [])),
  });

  // Settings in the URL win over the scene's starting markup.
  const params = new URLSearchParams(location.search);
  let feedFromUrl = cfg.feed.length > 0;
  for (const [name, p] of params) {
    const s = byName.get(name);
    if (!s) continue;
    if (s.writtenAs.kind === "attribute" && cfg.feed.includes(s.writtenAs.attr)) feedFromUrl = false;
    write(target, s, fromParam(s, p));
  }
  setFeed(feedFromUrl);
  render();
  setupSheet(root);
}

/** Phone width: the panel is a sheet opened by the stage's Tune button. */
function setupSheet(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>("[data-sandbox-panel]");
  const open = root.querySelector<HTMLButtonElement>("[data-sandbox-tune]");
  const close = root.querySelector<HTMLButtonElement>("[data-sandbox-close]");
  if (!panel || !open || !close) return;
  const set = (on: boolean) => {
    panel.toggleAttribute("data-open", on);
    open.setAttribute("aria-expanded", String(on));
    if (on) close.focus();
    else if (panel.contains(document.activeElement)) open.focus();
  };
  open.addEventListener("click", () => set(!panel.hasAttribute("data-open")));
  close.addEventListener("click", () => set(false));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.hasAttribute("data-open")) set(false);
  });
}
