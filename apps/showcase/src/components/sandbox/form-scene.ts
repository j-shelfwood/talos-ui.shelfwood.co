/**
 * The client side of `FormScene.astro`: the "Form value" readout lists what
 * `new FormData(form)` submits and refreshes on every input, change, reset and
 * attribute write inside the form; the status line names the first invalid
 * control's message. Exported so a scene inserted after page load (a gallery
 * card leaving its template) mounts the same way.
 */
/** Longest string value shown in full; a data URL is cut after this. */
const MAX = 72;

const show = (v: FormDataEntryValue) => {
  if (typeof v !== "string") return `File(${v.name}, ${v.size} bytes)`;
  return v.length > MAX ? `${v.slice(0, MAX)}… (${v.length} chars)` : v;
};

/** What the form reports: valid, or the first invalid control's message. */
const status = (form: HTMLFormElement) => {
  const bad = [...form.elements].find(
    (e) => (e as HTMLInputElement).validity && !(e as HTMLInputElement).validity.valid,
  ) as HTMLInputElement | undefined;
  if (!bad) return { valid: true, text: "valid · would submit" };
  const name = bad.getAttribute("name") ?? bad.localName;
  return { valid: false, text: `invalid · ${name}: ${bad.validationMessage || "invalid"}` };
};

/**
 * Wire one scene's readout and status line to its form, once. A gallery
 * card's form has no readout; its submit only stays on the page.
 */
export function mountFormScene(scene: HTMLElement) {
  if (scene.hasAttribute("data-form-scene-mounted")) return;
  scene.toggleAttribute("data-form-scene-mounted", true);
  const form = scene.querySelector<HTMLFormElement>("[data-form-scene-form]")!;
  const out = scene.querySelector<HTMLElement>("[data-form-value]");
  const line = scene.querySelector<HTMLElement>("[data-form-status]");
  if (!out || !line) {
    form.addEventListener("submit", (e) => e.preventDefault());
    return;
  }
  let queued = false;

  const refresh = () => {
    queued = false;
    const entries = [...new FormData(form)].map(([k, v]) => `${k}=${show(v)}`);
    out.textContent = entries.length ? entries.join("\n") : "(nothing is submitted)";
    const s = status(form);
    line.textContent = s.text;
    line.toggleAttribute("data-invalid", !s.valid);
  };
  const later = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(refresh);
  };

  for (const type of ["input", "change", "talos:change"]) form.addEventListener(type, later);
  form.addEventListener("reset", () => setTimeout(later));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    refresh();
    line.textContent = `submitted · ${line.textContent}`;
  });
  new MutationObserver(later).observe(form, { attributes: true, subtree: true, childList: true });

  const tags = [...new Set([...form.querySelectorAll("*")].map((e) => e.localName).filter((n) => n.includes("-")))];
  Promise.all(tags.map((t) => customElements.whenDefined(t))).then(later);
  refresh();
}

/** Mount every form scene under `root`; a scene that is already mounted is left alone. */
export function mountFormScenes(root: ParentNode) {
  for (const scene of root.querySelectorAll<HTMLElement>("[data-form-scene]")) mountFormScene(scene);
}
