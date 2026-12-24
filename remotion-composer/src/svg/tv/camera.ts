export type ShotSize = "wide" | "medium" | "close";
export type Cam = { k: number; tx: number; ty: number };

const ZOOM: Record<ShotSize, number> = { wide: 1, medium: 1.4, close: 2.2 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Brings focus (usually a face) to the middle of the safe area without showing past the frame. */
export function cameraFor(size: ShotSize, focus: { x: number; y: number }, push = 0): Cam {
  const k = ZOOM[size] * (1 + 0.06 * push);
  return {
    k,
    tx: clamp(490 - focus.x * k, 1080 - 1080 * k, 0),
    ty: clamp(640 - focus.y * k, 1920 - 1920 * k, 0),
  };
}

/** Sideways offset, in scene px, that makes a far layer trail behind the camera. depth 0 = sky, 1 = actors. */
export function layerShift(depth: number, cam: Cam): number {
  const pan = (540 - cam.tx) / cam.k - 540;
  return clamp(pan * 0.2 * (1 - depth), -60, 60) || 0;
}
