// Run with: node src/lib/try-on/geometry.test.ts
// Plain Node assertions, no test framework (the repo has none yet).
import assert from 'node:assert/strict'
import { ringAnchor, containMap, clamp, RING_FINGER, type Landmark } from './geometry.ts'

// 21 landmarks; the ring finger's proximal phalanx is set by the caller.
function hand(mcp: Landmark, pip: Landmark): Landmark[] {
  const lm: Landmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }))
  lm[RING_FINGER.mcp] = mcp
  lm[RING_FINGER.pip] = pip
  lm[RING_FINGER.dip] = { x: pip.x, y: pip.y + 0.1 }
  lm[RING_FINGER.tip] = { x: pip.x, y: pip.y + 0.2 }
  return lm
}

const image = { width: 1000, height: 800 }

// 1. Finger pointing down: band at the middle of MCP(0.4)→PIP(0.5), i.e. y = 0.45 * 800 = 360.
{
  const a = ringAnchor(hand({ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.5 }), image)
  assert.ok(a)
  assert.equal(a.center.x, 500)
  assert.ok(Math.abs(a.center.y - 360) < 1e-9)
  assert.ok(Math.abs(a.segmentPx - 80) < 1e-9) // 0.1 * 800
  assert.ok(Math.abs(a.angle - Math.PI / 2) < 1e-9)
}

// 2. Finger pointing up (MCP lower in the image than PIP) => angle -PI/2.
{
  const a = ringAnchor(hand({ x: 0.5, y: 0.6 }, { x: 0.5, y: 0.5 }), image)
  assert.ok(a)
  assert.ok(Math.abs(a.angle + Math.PI / 2) < 1e-9)
}

// 3. Tilted finger: angle follows the MCP→PIP segment, not the fingertip.
{
  const a = ringAnchor(hand({ x: 0.5, y: 0.5 }, { x: 0.6, y: 0.5 }), image)
  assert.ok(a)
  assert.ok(Math.abs(a.angle) < 1e-9) // pointing right
}

// 4. Mirrored front camera flips x around the centre.
{
  const lm = hand({ x: 0.3, y: 0.4 }, { x: 0.3, y: 0.5 })
  const plain = ringAnchor(lm, image, false)
  const flipped = ringAnchor(lm, image, true)
  assert.ok(plain && flipped)
  assert.ok(Math.abs(plain.center.x - 300) < 1e-9)
  assert.ok(Math.abs(flipped.center.x - 700) < 1e-9)
}

// 5. Missing landmark or zero-size image => null (manual placement instead).
{
  assert.equal(ringAnchor(undefined, image), null)
  assert.equal(ringAnchor(hand({ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.5 }).slice(0, 10), image), null)
  assert.equal(ringAnchor(hand({ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.5 }), { width: 0, height: 800 }), null)
}

// 6. Degenerate finger (MCP and PIP on top of each other) => null.
{
  assert.equal(ringAnchor(hand({ x: 0.5, y: 0.5 }, { x: 0.5, y: 0.5 }), image), null)
}

// 7. Letterboxing: 1000x800 image in a 500x500 stage is scaled 0.5, offset 50 px vertically.
{
  const m = containMap({ x: 1000, y: 800 }, image, { width: 500, height: 500 })
  assert.equal(m.scale, 0.5)
  assert.equal(m.point.x, 500)
  assert.equal(m.point.y, 50 + 400)
}

// 8. Stage wider than image: letterbox on the sides ((1600 - 1000) / 2 = 300).
{
  const m = containMap({ x: 0, y: 0 }, image, { width: 1600, height: 800 })
  assert.equal(m.scale, 1)
  assert.equal(m.point.x, 300)
  assert.equal(m.point.y, 0)
}

// 9. Zero-size stage or image returns scale 0, never NaN.
{
  const m = containMap({ x: 5, y: 5 }, { width: 0, height: 0 }, { width: 500, height: 500 })
  assert.equal(m.scale, 0)
  assert.ok(Number.isFinite(m.point.x) && Number.isFinite(m.point.y))
}

// 10. clamp keeps values in range.
{
  assert.equal(clamp(-5, 0, 10), 0)
  assert.equal(clamp(15, 0, 10), 10)
  assert.equal(clamp(4, 0, 10), 4)
}

console.log('geometry tests passed (10 groups)')
