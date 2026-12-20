/**
 * The client side of `EventLog.astro`: one document listener per logged event
 * name, printing each event into every log on the page whose `data-events`
 * names it and whose `data-target` matches its target. Logs are looked up per
 * event, so one listener serves every log on the page.
 */
const LOG_CAP = 6;
const FLAG = "__talosEventLog";

/** An element in a detail prints as its tag and id, a value as JSON. */
const describe = (value: unknown): string =>
  JSON.stringify(value, (_key, v) => (v instanceof Element ? `<${v.localName}${v.id ? `#${v.id}` : ""}>` : v)) ?? "";

function record(e: Event) {
  for (const log of document.querySelectorAll<HTMLOListElement>("[data-event-log]")) {
    if (!log.dataset.events!.split(",").includes(e.type)) continue;
    const source = (e.target as Element | null)?.closest?.(log.dataset.target!);
    if (!source) continue;
    log.querySelector(".event-log__empty")?.remove();
    const item = document.createElement("li");
    const detail = e instanceof CustomEvent && e.detail != null ? `  ${describe(e.detail)}` : "";
    item.textContent = `<${source.localName}>  ${e.type}${detail}`;
    log.prepend(item);
    while (log.children.length > LOG_CAP) log.lastElementChild!.remove();
  }
}

/** The event names of every log on the page. */
function names(): Set<string> {
  const logs = [...document.querySelectorAll<HTMLElement>("[data-event-log]")];
  return new Set(logs.flatMap((l) => l.dataset.events!.split(",")));
}

const w = window as unknown as Record<string, boolean>;
if (!w[FLAG]) {
  w[FLAG] = true;
  for (const name of names()) document.addEventListener(name, record);
}
