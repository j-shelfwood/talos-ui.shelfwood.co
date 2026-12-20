/**
 * The tune runtime: holds the page's one tune state, writes it on `<html>`
 * (tokens, brand, the package's scheme and motion switches), hands the data
 * scenario to every instrument, and keeps localStorage and the URL in step.
 * A shared link (`?tune-*` keys, non-defaults only) wins over storage and is
 * stored. Panels call `setTune` and follow `talos-tune:change`.
 */
import "@j_shelfwood/talos-ui/wc";
import { setScheme, SCHEME_KEY } from "@j_shelfwood/talos-ui/scheme";
import { setMotion, getMotion } from "@j_shelfwood/talos-ui/motion";
import { DEFAULTS, STORAGE_KEY, fromQuery, normalize, rootWrites, toQuery, type TuneState } from "./tune-state";
import { setScenario } from "./tune-scenario";

export const TUNE_EVENT = "talos-tune:change";

let state: TuneState | null = null;

function readStored(): TuneState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return normalize(raw?.state ?? {});
  } catch {
    return normalize();
  }
}

function apply(s: TuneState) {
  const html = document.documentElement;
  const writes = rootWrites(s);
  for (const [k, v] of Object.entries(writes.style)) {
    if (v === null) html.style.removeProperty(k);
    else html.style.setProperty(k, v);
  }
  for (const k of ["data-talos-brand", "data-talos-brand-ink"]) {
    const v = writes.attrs[k];
    if (v === null) html.removeAttribute(k);
    else html.setAttribute(k, v);
  }
  if (html.getAttribute("data-talos-scheme") !== s.scheme) setScheme(s.scheme);
  if (s.scheme === DEFAULTS.scheme) {
    html.setAttribute("data-talos-scheme", s.scheme);
    try { localStorage.removeItem(SCHEME_KEY); } catch { /* storage blocked */ }
  }
  if (getMotion() !== s.motion) setMotion(s.motion);
  setScenario({ data: s.data, band: s.band });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: s, root: writes })); } catch { /* storage blocked */ }
  const url = new URL(location.href);
  const query = toQuery(s, url.searchParams).toString();
  if (query !== url.searchParams.toString()) {
    url.search = query;
    history.replaceState(history.state, "", url);
  }
  document.dispatchEvent(new CustomEvent(TUNE_EVENT, { detail: { ...s } }));
}

/** Load the state (shared link, else storage) and apply it once per page. */
export function initTune(): TuneState {
  if (state) return state;
  const shared = fromQuery(new URLSearchParams(location.search));
  state = shared ? normalize(shared) : readStored();
  apply(state);
  document.addEventListener("astro:after-swap", () => {
    const shared = fromQuery(new URLSearchParams(location.search));
    state = shared ? normalize(shared) : readStored();
    apply(state);
  });
  // Another talos control (a theme toggle, a motion switch) moved a switch.
  document.documentElement.addEventListener("talos:scheme", (e) => {
    const scheme = (e as CustomEvent).detail?.scheme;
    if (state && (scheme === "dark" || scheme === "light") && scheme !== state.scheme) setTune({ scheme });
  });
  document.documentElement.addEventListener("talos:motion", (e) => {
    const motion = (e as CustomEvent).detail?.motion;
    if (state && (motion === "on" || motion === "off") && motion !== state.motion) setTune({ motion });
  });
  return state;
}

export function getTune(): TuneState {
  return { ...(state ?? initTune()) };
}

export function setTune(patch: Partial<TuneState>) {
  state = normalize({ ...(state ?? initTune()), ...patch });
  apply(state);
}

export function resetTune() {
  state = normalize();
  apply(state);
}
