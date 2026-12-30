/**
 * The gallery page's client side. Cards mount lazily: a card's scene leaves
 * its `<template>` when the card comes within a screen of the viewport, and a
 * live card runs its feed while it is on screen. Each grid is a masonry: a
 * card spans as many small grid rows as its natural height needs, so columns
 * pack without gaps while the DOM, and so the tab order, stays row-major.
 *
 * The page bar picks a view (the hand-ordered Picks, All grouped under one
 * heading per category, or one category) and narrows it by search. Reset
 * mounts every mounted scene afresh from its template, and Pause is the
 * package's motion switch (through the tune state, so the tune bar agrees);
 * while motion is off the live feeds hold too.
 */
import "@j_shelfwood/talos-ui/wc";
import { driveLive } from "@lib/shared/live-driver";
import { mountFormScenes } from "@lib/sandbox/form-scene";
import { initTune, getTune, setTune, TUNE_EVENT } from "@lib/tune/tune";
import { feed } from "./feeds";

interface CardConfig {
  tag: string | null;
  live: boolean;
}

interface Mounted {
  cfg: CardConfig;
  tpl: HTMLTemplateElement;
  stop: (() => void) | null;
}

const mounted = new Map<HTMLElement, Mounted>();
const paused = () => getTune().motion === "off";

/** Tallest a scene may stand in a card, in CSS pixels. */
const MAX_SCENE_HEIGHT = 420;

/**
 * Milliseconds between live ticks. A page of many moving cards ticks calmer
 * than one docs demo, so a readout's 420 ms decode settles most of the time.
 */
const LIVE_PERIOD = 2600;

/** Height of one masonry row, in CSS pixels; a card spans as many as it needs. */
const ROW = 4;

/** Scale a scene down to the card's width, and to MAX_SCENE_HEIGHT, when it is larger. */
function fit(stage: HTMLElement, scene: HTMLElement) {
  scene.style.zoom = "";
  const room = stage.clientWidth - 24;
  const scale = Math.min(1, room > 0 ? room / scene.scrollWidth : 1, MAX_SCENE_HEIGHT / scene.scrollHeight);
  if (scale < 1) scene.style.zoom = String(Math.max(0.4, scale));
}

/** Charts draw after they mount, so a scene is fitted again whenever its size settles. */
const fits = new ResizeObserver((entries) => {
  for (const e of entries) {
    const scene = e.target as HTMLElement;
    if (scene.parentElement) fit(scene.parentElement, scene);
  }
});

/** A card spans the rows its height needs, plus the grid's gap below it. */
const masonry = new ResizeObserver((entries) => {
  for (const e of entries) {
    const card = e.target as HTMLElement;
    const grid = card.parentElement;
    if (!grid || card.hidden) continue;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    card.style.gridRowEnd = `span ${Math.ceil((card.offsetHeight + gap) / ROW)}`;
  }
  // Cards mount as they come near, so a jump to the footer pushes it down again.
  if (document.activeElement?.closest(".site-footer")) document.activeElement.scrollIntoView({ block: "nearest" });
});

/** Attributes that point at an element id. */
const ID_REFS = ["for", "aria-labelledby", "aria-describedby", "aria-controls", "aria-owns", "aria-activedescendant", "list", "form"];

/**
 * A Picks card is a second copy of a card in its category, so its scene's ids
 * and the attributes pointing at them get a prefix: a label then still finds
 * its own control when both copies are mounted.
 */
function prefixIds(scene: DocumentFragment, prefix: string) {
  for (const el of scene.querySelectorAll("[id]")) el.id = prefix + el.id;
  for (const attr of ID_REFS) {
    for (const el of scene.querySelectorAll(`[${attr}]`)) {
      el.setAttribute(attr, el.getAttribute(attr)!.split(/\s+/).map((id) => prefix + id).join(" "));
    }
  }
}

/** Start or stop one card's live feed. */
function setFeed(card: HTMLElement, on: boolean) {
  const m = mounted.get(card);
  if (!m) return;
  if (on && !m.stop) m.stop = driveLive(card.querySelector<HTMLElement>("[data-gcard-scene]")!, LIVE_PERIOD);
  if (!on && m.stop) {
    m.stop();
    m.stop = null;
  }
}

/** Put the card's scene on its stage from the template and start what it runs. */
async function render(card: HTMLElement, m: Mounted) {
  const body = card.querySelector<HTMLElement>("[data-gcard-body]")!;
  const old = body.querySelector<HTMLElement>("[data-gcard-scene]");
  if (old) fits.unobserve(old);
  const fresh = m.tpl.content.cloneNode(true) as DocumentFragment;
  if (card.closest('[data-gallery-section="picks"]')) prefixIds(fresh, "pick-");
  body.replaceChildren(fresh);
  const scene = body.querySelector<HTMLElement>("[data-gcard-scene]")!;
  mountFormScenes(scene);
  if (m.cfg.tag) await customElements.whenDefined(m.cfg.tag);
  await feed(scene);
  setFeed(card, m.cfg.live && !paused());
  fits.observe(scene);
}

async function mount(card: HTMLElement) {
  const tpl = card.querySelector<HTMLTemplateElement>("[data-gcard-tpl]");
  if (!tpl || mounted.has(card)) return;
  const m: Mounted = { cfg: JSON.parse(card.querySelector("[data-gcard-config]")!.textContent!), tpl, stop: null };
  mounted.set(card, m);
  card.toggleAttribute("data-mounted", true);
  await render(card, m);
}

/** Show the active view's cards that match the search; returns how many show. */
function filter(root: HTMLElement, view: string, query: string): number {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const section of root.querySelectorAll<HTMLElement>("[data-gallery-section]")) {
    const key = section.dataset.gallerySection!;
    const inView = view === "picks" ? key === "picks" : key !== "picks" && (view === "all" || key === view);
    let here = 0;
    for (const c of section.querySelectorAll<HTMLElement>("[data-gcard]")) {
      const show = inView && words.every((w) => c.dataset.search!.includes(w));
      c.hidden = !show;
      if (show) here++;
    }
    section.hidden = here === 0;
    shown += here;
  }
  return shown;
}

/**
 * Marks the bar `data-stuck` while it sits at its sticky offset, so it can
 * cover the strip the collapsed nav chip leaves above it, and the tab row
 * `data-more` while tabs lie past its right edge, so the row fades there.
 */
function trackBar(bar: HTMLElement, tabs: HTMLElement) {
  const update = () => {
    const offset = parseFloat(getComputedStyle(bar).top);
    bar.toggleAttribute("data-stuck", window.scrollY > 0 && bar.getBoundingClientRect().top <= offset + 0.5);
    tabs.toggleAttribute("data-more", tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 1);
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  tabs.addEventListener("scroll", update, { passive: true });
  update();
}

export function mountGallery(root: HTMLElement) {
  const cards = [...root.querySelectorAll<HTMLElement>("[data-gcard]")];
  const bar = root.querySelector<HTMLElement>(".gallery__bar")!;
  const strip = root.querySelector<HTMLElement>(".gallery__tabs")!;
  const tabs = [...strip.querySelectorAll<HTMLButtonElement>("[data-gallery-tab]")];
  const sidebar = document.querySelector<HTMLElement>("[data-categories]")!;
  const wide = matchMedia("(min-width:821px)");
  // Move one set of controls so selection survives viewport changes.
  function placeTabs() {
    if (wide.matches) sidebar.append(strip);
    else bar.prepend(strip);
    strip.setAttribute("aria-orientation", wide.matches ? "vertical" : "horizontal");
    const selected = strip.querySelector<HTMLElement>('[aria-selected="true"]')!;
    if (wide.matches) strip.scrollTop = selected.offsetTop - strip.clientHeight / 2;
    else strip.scrollLeft = selected.offsetLeft - strip.clientWidth / 2;
  }
  wide.addEventListener("change", placeTabs);
  placeTabs();
  const search = root.querySelector<HTMLInputElement>("[data-gallery-search]")!;
  const clear = root.querySelector<HTMLButtonElement>("[data-gallery-clear]");
  const shownOut = root.querySelector<HTMLElement>("[data-gallery-shown]")!;
  const empty = root.querySelector<HTMLElement>("[data-gallery-empty]")!;
  const pause = root.querySelector<HTMLButtonElement>("[data-gallery-pause]")!;
  let view = tabs.find((t) => t.getAttribute("aria-selected") === "true")?.dataset.galleryTab ?? "picks";

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        void mount(e.target as HTMLElement);
      }
    },
    { rootMargin: "600px 0px" },
  );
  for (const c of cards) {
    io.observe(c);
    masonry.observe(c);
  }

  const refilter = () => {
    const n = filter(root, view, search.value);
    shownOut.textContent = String(n);
    empty.hidden = n > 0;
  };
  for (const [index, t] of tabs.entries()) {
    t.tabIndex = t.dataset.galleryTab === view ? 0 : -1;
    t.addEventListener("keydown", event => {
      const previous = wide.matches ? "ArrowUp" : "ArrowLeft";
      const next = wide.matches ? "ArrowDown" : "ArrowRight";
      let target: HTMLButtonElement;
      switch (event.key) {
        case previous: target = tabs[(index + tabs.length - 1) % tabs.length]; break;
        case next: target = tabs[(index + 1) % tabs.length]; break;
        case "Home": target = tabs[0]; break;
        case "End": target = tabs[tabs.length - 1]; break;
        default: return;
      }
      event.preventDefault();
      target.focus();
      target.click();
    });
    t.addEventListener("click", () => {
      if (bar.hasAttribute("data-stuck")) {
        const top = root.querySelector(".page-head")!.getBoundingClientRect().bottom;
        window.scrollBy(0, top - bar.getBoundingClientRect().top);
      }
      view = t.dataset.galleryTab!;
      for (const o of tabs) {
        o.setAttribute("aria-selected", String(o === t));
        o.tabIndex = o === t ? 0 : -1;
      }
      refilter();
    });
  }
  search.addEventListener("input", refilter);
  clear?.addEventListener("click", () => {
    search.value = "";
    refilter();
    search.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      search.focus();
    }
  });
  refilter();
  trackBar(bar, strip);

  root.querySelector("[data-gallery-reset]")!.addEventListener("click", () => {
    for (const [card, m] of mounted) {
      setFeed(card, false);
      void render(card, m);
    }
  });

  let motion: boolean | null = null;
  /** Follow the motion switch; other tune changes leave the feeds alone. */
  const showPause = () => {
    const off = paused();
    if (motion === !off) return;
    motion = !off;
    pause.setAttribute("aria-pressed", String(off));
    pause.textContent = off ? "Play" : "Pause";
    for (const [card, m] of mounted) setFeed(card, !off && m.cfg.live);
  };
  pause.addEventListener("click", () => setTune({ motion: paused() ? "on" : "off" }));
  document.addEventListener(TUNE_EVENT, showPause);
  initTune();
  showPause();

  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    for (const card of mounted.keys()) {
      const scene = card.querySelector<HTMLElement>("[data-gcard-scene]");
      if (scene?.parentElement) fit(scene.parentElement, scene);
    }
  });
}
