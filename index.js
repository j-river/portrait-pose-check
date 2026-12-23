/** Eye centers in original pixels, origin at the top left. */
export function checkPortrait(width, height, a, b) {
  if (![width,height].every(v => Number.isSafeInteger(v) && v > 0))
    throw new RangeError('Expected positive integer dimensions')
  for (const p of [a,b]) {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) ||
        p[0]<0 || p[0]>=width || p[1]<0 || p[1]>=height)
      throw new RangeError('Use two [x,y] points inside the image')
  }
  const [left,right] = a[0] <= b[0] ? [a,b] : [b,a]
  const dx = right[0]-left[0], dy = right[1]-left[1]
  if (dx === 0) throw new RangeError('Pick two horizontally separated eyes')
  return {
    rollDeg: Math.atan2(dy,dx)*180/Math.PI,
    offsetPct: ((left[0]+right[0])/2/width - 0.5)*100,
    eyeDistancePx: Math.hypot(dx,dy)
  }
}
