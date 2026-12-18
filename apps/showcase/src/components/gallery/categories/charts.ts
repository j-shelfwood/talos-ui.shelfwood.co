import type { Category } from "../types";

/** Charts on the shared chart frame; the property-fed ones get their data from `fills.ts`. */
export default {
  label: "Charts",
  order: 1,
  cards: {
    "talos-bars": { scene: `<talos-bars warn="60" crit="85" label="queue depth" style="width:260px"></talos-bars>` },
    "talos-chart": { scene: `<talos-chart min="0" max="100" warn="60" crit="85" width="260" height="120" data="40 44 38 46 52 49 58 61 57 66 63 70"></talos-chart>` },
    "talos-horizon": { scene: `<talos-horizon bands="3" width="260" row-height="22"></talos-horizon>` },
    "talos-multiples": { scene: `<talos-multiples min="0" max="100" warn="60" crit="85" columns="2" height="44" style="width:260px"></talos-multiples>` },
    "talos-ribbon": { scene: `<talos-ribbon label="share by quarter" style="width:260px"></talos-ribbon>` },
    "talos-ridge": { scene: `<talos-ridge min="0" max="100" width="260" row-height="28"></talos-ridge>` },
    "talos-rings": { scene: `<talos-rings max="100" warn="60" crit="85" style="width:170px"></talos-rings>` },
    "talos-scatter": { scene: `<talos-scatter min="0" max="100" x-min="0" x-max="100" width="260" height="150" x-label="load" y-label="latency"></talos-scatter>` },
    "talos-share": { scene: `<talos-share shape="donut" value="62" max="100" warn="70" crit="90" label="quota" unit="%" style="width:150px"></talos-share>` },
    "talos-slope": { scene: `<talos-slope width="260" height="150"></talos-slope>` },
    "talos-stat-chart": { scene: `<talos-stat-chart label="cpu" unit="%" min="0" max="100" warn="60" crit="85" data="40 44 38 46 52 49 58 61"></talos-stat-chart>` },
    "talos-sunburst": { scene: `<talos-sunburst label="traffic" style="width:180px"></talos-sunburst>` },
    "talos-swarm": { scene: `<talos-swarm min="0" max="100" width="260" height="80" data="12 18 22 30 34 36 41 45 47 52 55 58 63 66 70 78 84"></talos-swarm>` },
    "talos-treemap": { wide: true, sceneWidth: "44rem", scene: `<talos-treemap warn="60" crit="85" label="storage" style="width:260px;height:140px"></talos-treemap>` },
    "talos-waterfall": { scene: `<talos-waterfall warn="60" crit="85" label="budget" style="width:260px"></talos-waterfall>` },
    "talos-histogram": { scene: `<talos-histogram bins="20" min="0" max="100" warn="60" crit="85" label="response time" style="width:260px"></talos-histogram>` },
    "talos-matrix": { scene: `<talos-matrix cols="24" rows="8" warn="70" crit="90" label="racks" style="width:260px"></talos-matrix>` },
  },
} satisfies Category;
