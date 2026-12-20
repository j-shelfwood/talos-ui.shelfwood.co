/**
 * Release 2026.12.3 of api-gateway on its way to production on 17 December:
 * merged, built, on staging, held at the 5 % canary while p95 latency is
 * watched. The journey scenario and its gallery card read it.
 */
export const RELEASE_STAGES = [
  { label: "Merged", at: "2026-12-17T08:42:00Z", place: "main · 4f2c9e1" },
  { label: "Built", at: "2026-12-17T08:51:00Z", place: "ci · image 212 MB" },
  { label: "Staging", at: "2026-12-17T09:05:00Z", place: "eu-west-1" },
  { label: "Canary 5 %", at: "2026-12-17T09:30:00Z", place: "prod · 2 of 40 pods", severity: "warning", note: "p95 +38 ms, holding" },
  { label: "Production", at: "2026-12-17T11:00:00Z", place: "prod · 40 pods" },
];
