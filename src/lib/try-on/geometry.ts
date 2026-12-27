// ─── Try-on geometry (pure maths, no browser or DOM) ───
// MediaPipe landmarks are normalised 0..1 against the image. Everything here
// converts them to pixels, finds the ring anchor, and maps the image into the
// letterboxed stage the visitor sees. Kept dependency-free so it can be tested
// with plain Node (see geometry.test.ts).

export type Point = { x: number; y: number }
export type Landmark = { x: number; y: number; z?: number }

/** MediaPipe Hand Landmarker indices for the ring finger. */
export const RING_FINGER = { mcp: 13, pip: 14, dip: 15, tip: 16 } as const

export type RingAnchor = {
  /** Band centre in image pixels. */
  center: Point
  /** Proximal phalanx direction (knuckle to middle joint), radians. 0 = right, PI/2 = down. */
  angle: number
  /** Length of the MCP→PIP segment in image pixels, a rough scale hint only. */
  segmentPx: number
}

/** Image size in pixels. */
export type ImageSize = { width: number; height: number }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Ring band anchor from hand landmarks. A ring sits on the proximal phalanx,
 * so the band is placed at the middle of the MCP→PIP segment (base knuckle to
 * middle joint), and its angle follows that segment. Returns null when a point
 * is missing or the finger is degenerate. `mirrored` flips x for a front camera
 * that shows a mirrored preview.
 */
export function ringAnchor(
  landmarks: readonly Landmark[] | undefined,
  image: ImageSize,
  mirrored = false,
): RingAnchor | null {
  if (!landmarks || image.width <= 0 || image.height <= 0) return null
  const mcp = landmarks[RING_FINGER.mcp]
  const pip = landmarks[RING_FINGER.pip]
  if (!mcp || !pip) return null

  const toPx = (p: Landmark): Point => ({
    x: (mirrored ? 1 - p.x : p.x) * image.width,
    y: p.y * image.height,
  })
  const a = toPx(mcp)
  const b = toPx(pip)

  const segmentPx = Math.hypot(b.x - a.x, b.y - a.y)
  if (segmentPx < 1) return null

  // Band at the middle of the proximal phalanx. Its axis runs base → middle joint.
  const center = { x: lerp(a.x, b.x, 0.5), y: lerp(a.y, b.y, 0.5) }
  const angle = Math.atan2(b.y - a.y, b.x - a.x)

  return { center, angle, segmentPx }
}

/**
 * Map an image point to stage pixels with object-fit: contain (letterboxing).
 * Returns the stage position and the scale applied, so a piece drawn in image
 * pixels stays the same physical size relative to the photo. A zero-size image
 * or stage returns scale 0 instead of Infinity/NaN.
 */
export function containMap(
  point: Point,
  image: ImageSize,
  stage: ImageSize,
): { point: Point; scale: number } {
  if (image.width <= 0 || image.height <= 0 || stage.width <= 0 || stage.height <= 0) {
    return { point: { x: 0, y: 0 }, scale: 0 }
  }
  const scale = Math.min(stage.width / image.width, stage.height / image.height)
  const offsetX = (stage.width - image.width * scale) / 2
  const offsetY = (stage.height - image.height * scale) / 2
  return {
    point: { x: offsetX + point.x * scale, y: offsetY + point.y * scale },
    scale,
  }
}

/** Clamp a value into [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
