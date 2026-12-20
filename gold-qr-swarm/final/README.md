# Gold QR swarm (final, vanilla)

The gold QR studio's code with the **swarm animation only**, and the **N logo** in the middle, in its own gold gradient.
No React, no motion, no uqr, no dependencies. A plain ES module that draws on a `<canvas>`.

What it keeps from the studio file (`../original/gold_qr_studio_v1_5.html`):
- Error correction level **H** (the studio's `errorCorrectionLevel: 'H'`), so the logo can cover modules.
- The gold gradient: a diagonal, three stops `#B88A32`, `#F6DEA0`, `#C9A34E` at 0, 0.5 and 1, rotation PI / 4.
- Logo at 22% of the width (the studio's default `imageSize`). The studio hides the dots under the logo box (`hideBackgroundDots`); here they fly in with the swarm and fade out as the N lands.
- Dot and eye shape (rounded dots, rounded finder eyes), white paper.
- Not kept: the studio's 18 px margin. The quiet zone here is 2 modules.

What it drops, and what it adds:
- **Dropped:** the ripple, scan and smoke variants. Only the swarm is here.
- **Added:** the N logo, drawn from `n-logo.js` (generated from `../original/n-logo.svg`) with its own seven-stop gradient, so it keeps the look of the N artwork. It flies in last: it starts at 600 ms, when the swarm is mostly out, lands at 1100 ms, and grows from 30% of its size at the origin to full size as it lands. It stays upright: it is moved and scaled, never rotated or stretched. It is drawn above the dots.

## Files

- `gold-qr-swarm.js`: the animation. Exports `mountGoldQrSwarm(canvas, options)`.
- `qr-encode.js`: the QR encoder it imports. Levels M and H, no border, no dependencies.
- `n-logo.js`: the N outline and its two gradients. **Generated** by `../checks/build-n-logo.mjs`. Do not edit by hand.
- `gold-qr-swarm.d.ts`: types.
- `gold-qr-swarm.bundle.js`: the three files above in one classic script (IIFE), global `GoldQrSwarm`. Built with esbuild:
  `npx esbuild final/gold-qr-swarm.js --bundle --format=iife --global-name=GoldQrSwarm --minify --outfile=final/gold-qr-swarm.bundle.js`
- `preview.html`: a demo page. It uses the bundle and works from a double-click (no server). It has a show/hide button, a logo toggle and a value field.

## Use

```js
import { mountGoldQrSwarm } from "./gold-qr-swarm.js";

const canvas = document.querySelector("#qr");
const qr = mountGoldQrSwarm(canvas, {
  value: "https://example.com",
  shown: false,
  size: 296,
  logoSize: 0.22,            // share of the canvas width; the N keeps its proportions
  showLogo: true,            // false: no N, and no dots are hidden
  origin: { x: 0.5, y: 1 },  // swarm origin, as fractions of the canvas (default: bottom centre)
  onSettled: (shown) => {},
});

qr.update({ shown: true });   // build; false plays it backwards from where it is
qr.update({ value: "https://example.com/other" });
qr.paintAt(600);              // draw one frame at 600 ms (0 to 1100), stops the animation
qr.destroy();
```

Options: `value`, `shown`, `size`, `logoSize`, `showLogo`, `origin`, `gradient` (`{ angle, stops }`, default the studio gold), `paper`, `className`, `labels: { label }` (default `"QR code for {value}"`), `onSettled`.

The paper colour is the canvas's CSS background, which `mountGoldQrSwarm` sets to `paper`.

## Is it lighter?

Yes, the animation is lighter. Measured here (esbuild, production, minified; zlib level 9 and brotli quality 11 defaults):

| Bundle | min | gzip | brotli |
|---|---|---|---|
| React + ReactDOM only (from the earlier measurement) | 222.7 KB | 68.9 KB | 59.3 KB |
| Earlier vanilla version, four variants, no logo | 13.5 KB | 6.2 KB | 5.6 KB |
| Previous round of this version (before the optimisation below) | 19.7 KB | 9.6 KB | 8.2 KB |
| **This version**, swarm only, with the N logo and level H | **18.4 KB** | **8.6 KB** | **7.5 KB** |

What the numbers mean:
- Against the React original, this is about 9 times smaller (gzip), and it needs no framework.
- Against the earlier four-variant vanilla version, it is **bigger**, not smaller. Removing ripple, scan and smoke saved less than the logo and the level-H tables add. About 2.9 KB gzip of the total is the N's path data alone.
- The lighter part is the **work per frame**: only the swarm runs, with no ripple ring, scan line or smoke puffs. Flying dots are drawn in at most eight fills per frame, not one fill per dot. Measured on a recording canvas (not a browser): average 9.6 fill calls per frame, down from 135; peak 16, down from 577. Frame time was not timed (see below).
- The N path data is rounded to one decimal place in `checks/build-n-logo.mjs`, which is under 0.01 px on screen. This took about 1.3 KB off the gzip size. The N's two gradients are also made once per canvas instead of on every frame.

## What was checked

- **Level H encoder:** `checks/encoder-check-h.mjs` compares `qr-encode.js` at level H with uqr 0.1.3 `encode(text, { ecc: "H", border: 0 })` on 542 inputs (URLs, numeric, alphanumeric, byte, Unicode and long text). Size, mask and every module match. Run it from this folder; it uses the `node_modules` of `../../animated-qr-code`.
- **Module smoke test in Node:** `checks/smoke-swarm.mjs` runs `mountGoldQrSwarm` against a recording canvas, with and without the logo, normal and reduced motion, and devicePixelRatio 2. It draws 14 clock values for 2 values and 2 logo settings (112 frames), checks that the N logo is centred on the canvas once it has settled, checks that the mask is composited with `source-in`, and checks that the animation settles and calls `onSettled` once for show and once for hide. This test does not run a browser and does not check pixels.
- **Before and after:** `checks/parity-before.mjs` runs the saved bundle from before this optimisation (`checks/before/`) and the current bundle on the same recording canvas: 180 frames (clock 0 to 1100 ms in steps of 25; normal and reduced motion; logo off and on; dpr 2). Every dot and eye has the same device-space geometry as before (83,259 dot draws matched exactly). Flying dots differ in alpha by at most one step (1/16). The N is drawn at the same transform.
- **Bundle sizes:** above.

## What was not checked

- **No browser test.** `preview.html` has not been opened in a browser. Nothing was timed: no frame time, long tasks, or throttled CPU. Those need the user's approval for a browser test first.
- **Pixels and the studio's look.** The gradient runs across the whole code at the studio's angle, but the studio uses `qr-code-styling`, which may place its gradient a little differently, so the colours may not match the studio exactly. The studio's own masks may also differ from this encoder's, though both produce valid codes for the same text. The quiet zone and dot sizes were set by eye from the studio's options, not compared pixel by pixel.
- **Browser support.** `Path2D` with `roundRect` and `CanvasRenderingContext2D.roundRect`, and `Path2D` built from SVG path strings, are needed. Support was not checked against the tables.
- **Mask cost.** Each frame draws the dots and eyes onto an offscreen canvas, fills the gradient through them with `source-in`, then draws that canvas onto the main one. This keeps the gradient fixed while the pieces fly, and it adds one full-canvas fill and one full-canvas `drawImage` per frame. Not timed.
- **Batching depends on canvas path rules.** The flying dots are batched because a canvas path stores each point after the transform that was current when the point was added (HTML canvas spec). Chrome, Firefox and Safari are expected to follow this, but it has not been checked in a browser. If a browser drew every dot with the last transform, the flight would look wrong; that would show in `preview.html` at once.

## Choices to revisit

- The N logo has its own gradient (the seven stops from the SVG), and the dots and eyes use the studio's three-stop gold. If the dots should share the N's gradient, change `gradient` in the options or the `STUDIO_GRADIENT` constant.
- Dots under the logo box are not left out. They fly in with the swarm and fade out as the N lands (over the same 500 ms as its flight). Leaving them out, as the studio does, left an empty hole in the code while the N was still flying in. Once the N has landed, the result matches the studio's look.
- Flying dots fade in over eight alpha steps instead of smoothly, because they share one fill per step. Steps are 1/8 apart, which should not be visible at 60 fps; check in `preview.html`.
- The N flies in as one piece, starting at 600 ms (a fixed time, not its distance from the origin) and growing as it lands. The 600 ms start and the growth from 30% are choices, not from the studio. It is drawn after the dots, so it sits on top.
