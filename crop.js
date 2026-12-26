import {checkPortrait} from './index.js'

/** Largest centered in-bounds crop, with eye height measured from the top. */
export function portraitCrop(w, h, a, b, ratio = 0.8, eyeHeight = 0.4) {
  if (![0.8, 1].includes(ratio) || !Number.isFinite(eyeHeight) ||
      eyeHeight < 0.3 || eyeHeight > 0.55) {
    throw new RangeError('Use ratio 0.8 or 1 and eyeHeight from 0.30 to 0.55')
  }
  const {rollDeg, offsetPct} = checkPortrait(w, h, a, b)
  const angle = rollDeg * Math.PI / 180
  const x = (a[0] + b[0]) / 2
  const y = (a[1] + b[1]) / 2
  const c = Math.cos(angle), s = Math.sin(angle)
  let height = 1600
  // Project each corner of a unit-height crop into the original image.
  for (const u of [-ratio / 2, ratio / 2]) {
    for (const v of [-eyeHeight, 1 - eyeHeight]) {
      const dx = c * u - s * v, dy = s * u + c * v
      if (dx) height = Math.min(height, (dx > 0 ? w - x : x) / Math.abs(dx))
      if (dy) height = Math.min(height, (dy > 0 ? h - y : y) / Math.abs(dy))
    }
  }
  const step = ratio === 1 ? 1 : 5
  height = Math.floor(height / step) * step
  if (height < 40) throw new RangeError('Too close to an edge. Try a wider photo.')
  return {width: Math.round(height * ratio), height, x, y, rollDeg, offsetPct,
          rotation: -angle, targetY: height * eyeHeight}
}
