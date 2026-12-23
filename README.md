# Portrait Pose Check

Measure the tilt of a portrait and the position of the eye midpoint before comparing two photos. A 12 px height difference between eyes 100 px apart gives about 6.8° of roll. Even a perfectly symmetric drawing can show that difference when rotated.

[Open the interactive demo](https://j-river.github.io/portrait-pose-check/) · [FaceHarmony](https://face-harmony.org/) · [How facial proportions are measured](https://face-harmony.org/methodology)

## Try it

Tap both pupil centers on the sample, or select a photo you have permission to use. Tap again to start over. The demo uses local canvas drawing and never uploads the photo. It has no analytics, dependencies or API keys.

For offline use, clone this repository and run `python -m http.server 8080 --bind 127.0.0.1` from its root. Open http://127.0.0.1:8080/.

## Use in JavaScript

Copy index.js into your ES module project. Run `npm test` with Node 18+ to check the examples.

```js
import { checkPortrait } from './index.js'
const result = checkPortrait(600, 800, [250, 300], [350, 312])
console.log(result.rollDeg.toFixed(1)) // 6.8
```

Pass pixel coordinates in either order, measured from the top left. For normalized points use [x * width, y * height]. Using normalized units directly distorts angles on rectangular images. Points outside the image and vertical pairs throw RangeError.

- rollDeg is positive when the eye on the viewer's right sits lower.
- offsetPct is signed horizontal displacement from center as a percentage of frame width.
- eyeDistancePx is the straight-line distance between the two points.

## Limits

This small companion tool uses two manually marked points. It cannot determine yaw, pitch, identity, attractiveness or health. For repeat photos, keep camera distance, expression and lens fixed. Compare the original files before interpreting differences in a [face symmetry test](https://face-harmony.org/face-symmetry-test). This is separate from the site's full analysis engine.

MIT license.
