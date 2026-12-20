# Animated QR code (final, vanilla)

The `AnimatedQrCode` component with no React, no motion and no uqr. It is a
plain ES module that draws on a `<canvas>`. Same looks, same timings, same
build, teardown and reduced-motion behaviour as `../original/qr-code.tsx`.

## Files

- `animated-qr-code.js`: the animation. Exports `mountAnimatedQrCode(canvas, options)`.
- `qr-encode.js`: the QR encoder it imports (level M, no border). No dependencies.
- `animated-qr-code.d.ts`: types for the module.
- `animated-qr-code.css`: the canvas look (square, rounded, 1px ring). Optional.
- `animated-qr-code.bundle.js`: the two files above in one classic script (IIFE), global `AnimatedQrCode`. Built with esbuild:
  `npx esbuild final/animated-qr-code.js --bundle --format=iife --global-name=AnimatedQrCode --minify --outfile=final/animated-qr-code.bundle.js`
- `preview.html`: a page that uses the bundle and the CSS. It works from a double-click (no server).

## Use

```js
import { mountAnimatedQrCode } from "./animated-qr-code.js";

const canvas = document.querySelector("#qr");
const qr = mountAnimatedQrCode(canvas, {
  value: "https://example.com",
  shown: false,
  variant: "swarm",          // "swarm" | "ripple" | "scan" | "smoke"
  size: 296,
  className: "animated-qr-code",
  onSettled: (shown) => {},
});

qr.update({ shown: true });   // build; false plays it backwards from wherever it is
qr.update({ value: "https://example.com/other" });
qr.paintAt(600);              // draw one frame at 600 ms (0 to 1100), stops the animation
qr.destroy();
```

Options match the React props: `value`, `shown`, `variant`, `size`, `origin`,
`ink`, `paper`, `onSettled`, `labels: { label }` (default `"QR code for {value}"`),
`className`. The paper colour comes from the canvas's CSS background, which
`mountAnimatedQrCode` sets to `paper`.

React: call `mountAnimatedQrCode` in an effect on a ref, call `update` when props change, and `destroy` on unmount.

## What was measured

- **Bundle size** (esbuild, production, minified, gzip; the baseline includes React and ReactDOM, which the page would ship anyway):

  | Bundle | min | gzip | brotli |
  |---|---|---|---|
  | React + ReactDOM only | 222.7 KB | 68.9 KB | 59.3 KB |
  | Original component (React, motion, uqr, clsx, tailwind-merge, the component) | 271.5 KB | 85.3 KB | 73.7 KB |
  | This version (no React) | 13.5 KB | 6.1 KB | 5.5 KB |

  On top of React, the original adds about 16.4 KB gzip. This version adds nothing on top of the page, because it needs no framework.
  CSS: the original's classes come from Tailwind (not counted here). This version's CSS is 375 bytes raw.

- **Encoder parity**: `checks/parity-check.mjs` compares `qr-encode.js` with uqr 0.1.3 `encode(text, { ecc: "M", border: 0 })` on 407 inputs (URLs, numeric, alphanumeric, byte and Unicode text). Size, mask and every module match.
- **Drawing parity**: the same script ports `draw()` from the React file line by line and compares the device-space geometry, alpha and fill rules of every fill, stroke, rect and image call: 4 variants × normal and reduced motion × 2 sizes × 5 values × 13 clock times (1,040 frames, 74,380 draw calls). All match. The check runs in Node against a recording canvas, not a browser.

## What was not measured

- Frame time, main-thread time, long tasks, or anything on a real device or a throttled CPU. No browser test has been run. The per-frame changes below remove calls and allocations, but that is not a timed result.
- Real browsers. Path2D.roundRect and CanvasRenderingContext2D.roundRect are needed, as in the original. Support was not checked against the tables for this version.
- `preview.html` has not been opened in a browser yet.

## What changed, and why

- **No framework, no animation library, no uqr.** The encoder is in `qr-encode.js`: level M only, one segment (numeric, alphanumeric or byte, picked for the whole text), no border. A text uqr would encode with its `encodeURI`-based UTF-8 path throws on a lone surrogate; this encoder replaces it with U+FFFD.
- **One rAF loop, same clock.** The reversible clock, the turnaround easing and the reduced-motion scale are unchanged. `onSettled` fires once at the end, as before.
- **Per frame:** `setTransform` with precomputed matrices replaces `save`, `translate`, `rotate`, `scale` and `restore` for each piece. Finder eyes are two `Path2D`s built once per layout. Start times per variant are computed once and cached. Swarm control points and smoke hashes are precomputed. Typed arrays hold the pieces.
- **Clear, don't fill.** The frame is cleared and the CSS background paints the paper. The result is the same colour because the ink is composited over the same paper. Remove the CSS background and the paper colour is lost.
- **Reduced motion** comes from `matchMedia` with a change listener, not a hook.

## Not kept

- The i18n hook. Only the `label` string is supported, with `{value}`.
- The React prop surface. The API is `mountAnimatedQrCode`, `update`, `paintAt` and `destroy`.
- Server rendering. The canvas is drawn in the browser only. The React version rendered an empty canvas on the server too, so nothing visible changes there.

## Check the claims

```
cd ..\checks
node parity-check.mjs
```

`parity-check.mjs` needs `uqr@0.1.3` from the folder's `node_modules` (run `npm install` in the component folder).
