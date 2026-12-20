/**
 * One NOAA-19 pass over the coast, 04:10 to 04:16 UTC, as four downlinked
 * frames: the picture set the media scenarios browse, compare and crop.
 */
export interface PassFrame {
  src: string;
  alt: string;
  caption: string;
  /** Short name for a rail tick or a slide. */
  label: string;
}

export const PASSES: PassFrame[] = [
  { src: "/demos/media/pass-0410.svg", alt: "Coast at 04:10 UTC, low on the horizon", caption: "04:10 UTC · acquisition, 12° elevation", label: "04:10 AOS" },
  { src: "/demos/media/pass-0412.svg", alt: "Coast at 04:12 UTC under scattered cloud", caption: "04:12 UTC · highest point, 68° elevation", label: "04:12 max" },
  { src: "/demos/media/pass-0414.svg", alt: "Coast at 04:14 UTC, cloud moving inland", caption: "04:14 UTC · descending, 41° elevation", label: "04:14" },
  { src: "/demos/media/pass-0416.svg", alt: "Coast at 04:16 UTC, last frame before loss of signal", caption: "04:16 UTC · loss of signal, 9° elevation", label: "04:16 LOS" },
];

/** A frame that never arrived: its URL answers 404, so a picture shows its fallback. */
export const LOST_FRAME = { src: "/demos/media/pass-0418.svg", alt: "Frame 04:18 lost in downlink" };
