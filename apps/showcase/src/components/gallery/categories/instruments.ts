import type { Category } from "../types";

/** Live readings on the shared data contract; the live feed drives most of them. */
export default {
  label: "Instruments",
  order: 0,
  cards: {
    "talos-gauge": { scene: `<talos-gauge value="62" warn="70" crit="90" label="cpu" unit="%" size="150"></talos-gauge>` },
    "talos-meter": { scene: `<talos-meter value="48" warn="70" crit="90" label="disk" unit="%" width="240"></talos-meter>` },
    "talos-range": { scene: `<talos-range value="21" min="10" max="35" low="18" high="24" setpoint="21" label="inlet" unit="°C" width="240"></talos-range>` },
    "talos-status": { scene: `<talos-status label="fleet" channels="nominal,warning,nominal,nominal"></talos-status>` },
    "talos-readout": { scene: `<talos-readout label="throughput" value="1840" unit="req/s" warn="2400" crit="3000"></talos-readout>` },
    "talos-stat": { scene: `<talos-stat label="p95 latency" value="182" unit="ms" warn="250" crit="400"></talos-stat>` },
    "talos-led": { scene: `<span class="talos-row" style="gap:1rem"><talos-led value="20" warn="60" crit="85" label="api" size="14"></talos-led><talos-led state="warn" label="db" size="14"></talos-led><talos-led state="crit" label="edge" size="14"></talos-led></span>` },
    "talos-dots": { scene: `<talos-dots value="5" total="8" warn="6" crit="7" label="replicas"></talos-dots>` },
    "talos-delta": { scene: `<talos-delta value="1840" from="1620" label="req/s"></talos-delta>` },
    "talos-trend": { scene: `<talos-trend value="52" min="0" max="100" warn="70" crit="90" width="240" height="64" fill label="load"></talos-trend>` },
    "talos-spark": { scene: `<talos-spark min="0" max="100" warn="70" crit="90" data="40,44,52,48,58,61,57,62" label="cpu"></talos-spark>` },
    "talos-flow": { scene: `<talos-flow rate="42" max="100" warn="70" crit="90" width="240" height="60" x1="8" y1="30" x2="232" y2="30"></talos-flow>` },
    "talos-compass": { scene: `<talos-compass heading="48" target="60" warn="20" crit="45" size="150" label="heading"></talos-compass>` },
    "talos-odometer": { scene: `<talos-odometer value="128450" group label="events" unit="total"></talos-odometer>` },
    "talos-percentile": { scene: `<talos-percentile p05="12" p25="38" p50="61" p75="94" p90="140" p99="260" min="0" max="300" warn="150" crit="220" unit="ms" width="260" label="latency"></talos-percentile>` },
    "talos-ticker": { scene: `<talos-ticker cap="4" label="events"></talos-ticker>` },
    "talos-orbital": { scene: `<talos-orbital size="220" rings="3"></talos-orbital>` },
    "talos-groundtrack": { scene: `<talos-groundtrack tracks="4" label="constellation" style="width:280px"></talos-groundtrack>` },
    "talos-plane": { scene: `<talos-plane slots="16" plane-label="P-03" style="width:280px"></talos-plane>` },
    "talos-spacecraft": { scene: `<talos-spacecraft label="sat-07" style="width:260px"></talos-spacecraft>` },
    "talos-count": { scene: `<span class="talos-row" style="gap:1.25rem"><button type="button" class="talos-button talos-button--secondary talos-button--sm">Inbox <talos-count value="12" label="unread"></talos-count></button><talos-count value="140" max="99" tone="critical" label="alerts"></talos-count></span>` },
    "talos-world-clock": { scene: `<talos-world-clock zones="Europe/Amsterdam America/New_York Asia/Tokyo" label="ops" style="width:280px"></talos-world-clock>` },
    "talos-journey": { scene: `<talos-journey label="Parcel 7731" current="1" progress="0.5" locale="en-GB" time-zone="UTC" style="width:280px"></talos-journey>` },
  },
} satisfies Category;
