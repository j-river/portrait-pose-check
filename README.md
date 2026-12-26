# Portrait Pose Check · Straighten a headshot and crop a profile photo

[**Try the editor**](https://j-river.github.io/portrait-pose-check/) · [Hugging Face Space](https://huggingface.co/spaces/j-river/portrait-pose-check) · [FaceHarmony](https://face-harmony.org/?utm_source=github&utm_medium=referral&utm_campaign=portrait)

Mark two pupil centers to level a tilted portrait, center the eyes and download a square avatar or 4:5 headshot. The editor runs locally in your browser. No account, photo upload or model download.

[![A sample portrait tilted 5.4 degrees clockwise beside its centered 4:5 crop](docs/preview.png)](https://j-river.github.io/portrait-pose-check/)

## Try it before choosing a photo

1. Open the editor with the deliberately tilted sample. The white line is horizontal. The green line joins the pupils.
2. Switch from **4:5 Portrait** to **1:1 Avatar**. The sample changes from 556 × 695 to 567 × 567 pixels. Watch the shoulders and hairline.
3. Move **Eye height** toward 50% for more space above the eyes. Check that the chin still fits.
4. Choose your own photo and tap both pupil centers in either order. Tap again to replace the pair. **Download JPG** saves the aligned image without guides.

| Use case | What to check |
| --- | --- |
| GitHub or LinkedIn avatar | Start with a square. Leave room around the face for circular masks. |
| Team directory | Use 4:5 and a common eye height across portraits. Match camera distance as well. |
| Comparing facial symmetry | Keep both originals for a [face symmetry test](https://face-harmony.org/face-symmetry-test). Leveling the eyes removes their original height difference. |

## Why does my head look tilted in a selfie?

Camera roll, head tilt and natural variation can all contribute. Two points give the angle in the image. They cannot separate those causes, estimate yaw or pitch, or determine attractiveness. If the face is turned, take a new photo at eye level.

If you are choosing a haircut, compare a [face shape analysis](https://face-harmony.org/face-shape-detector) with the [sample hairstyle previews](https://face-harmony.org/sample-report?utm_source=github&utm_medium=referral&utm_campaign=portrait). Look at where the ends fall relative to the jaw. These are separate FaceHarmony tools. Personalized hairstyle previews require a paid upload.

## Run locally

Clone the repository and run the following from its root. The editor has no build step or external runtime dependencies.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080/). Run `node --test` with Node 18+ for the geometry and crop tests.

## JavaScript API

Copy `index.js` and `crop.js` into the same directory in an ES module project. For measurements alone, only `index.js` is required.

```js
import { checkPortrait } from './index.js'
import { portraitCrop } from './crop.js'

const left = [250, 300], right = [350, 312]
const pose = checkPortrait(600, 800, left, right)
console.log(pose.rollDeg.toFixed(1)) // 6.8

// image is a decoded 600 × 800 photo, canvas is an HTMLCanvasElement.
const crop = portraitCrop(600, 800, left, right, 0.8, 0.40)
canvas.width = crop.width
canvas.height = crop.height
const ctx = canvas.getContext('2d')
ctx.translate(crop.width / 2, crop.targetY)
ctx.rotate(crop.rotation)
ctx.drawImage(image, -crop.x, -crop.y)
```

- Use original pixel coordinates measured from the top left. For normalized points use `[x * width, y * height]`. On a 600 × 800 frame, using the normalized deltas directly would turn the example's 6.84° into 5.14°.
- **checkPortrait** returns rollDeg (positive when the right side of the image is lower), offsetPct (signed horizontal midpoint displacement as a percentage of width) and eyeDistancePx.
- **portraitCrop** accepts width/height ratios of 0.8 or 1 and an eye height fraction from 0.30 to 0.55. It projects all four crop corners back into the input and limits the output to 1600 pixels tall. The correction angle is in radians.
- Invalid dimensions, out-of-bounds points, vertical pairs and unsupported crop settings raise RangeError. The editor also rejects points closer than 2.5% of the image width horizontally.

## Privacy and limits

The editor reads JPG, PNG and WebP images up to 12 MB and 50 MP with aspect ratios between 1:4 and 4:1. Photos stay in browser memory. Exporting re-encodes the crop as JPEG. Keep the original for full resolution. There is no automatic face detection or server inference here. [FaceHarmony's measurement guide](https://face-harmony.org/methodology) describes the separate full analysis.

Code is [MIT licensed](LICENSE). The sample portraits and the preview containing them are FaceHarmony showcase materials excluded from the code license.
