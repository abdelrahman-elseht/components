# Animated checkboxes and radio buttons (pure HTML/CSS)

Pure version of the Codrops "Animated Checkboxes and Radio Buttons with SVG" demo
(https://tympanus.net/Development/AnimatedCheckboxes/). No JavaScript, no library.

## Files

- `index.html`: the whole page. CSS is inline, markup holds the 33 controls and their SVG check paths.

## Run

Open `index.html` in a browser. No build step, no server needed.

## What changed from the original

- The JavaScript (`js/svgcheckbx.js`) is gone. Each SVG path is in the markup with `pathLength="1"`, and CSS draws it: hidden with `stroke-dashoffset: 1`, drawn with a transition to `0` on `:checked`.
- Same timings and easings as the original `animDefs`. Second strokes (cross, list) start after the first, as before.
- Unchecking or switching a radio now plays the stroke back out with the same timing (reverse of the draw). The original removed the stroke instantly; this is a deliberate change.
- Removed from the demo page: Modernizr, Google Analytics, the Codrops ad script, the Cloudflare challenge script, the Codrops top nav and "related" links, normalize.css and demo.css. The look is kept by copying the rules the page used.
- Fonts load with a `<link>` and `display=swap` (the original used a CSS `@import`).
- Fixed invalid HTML in the original: two unclosed `<ul>`/`<ol>` tags (checkmark and list forms).
- Section background alternates with `section:nth-of-type(even)`, because the nav element that shifted `nth-child` is gone.

## Size (measured with gzip -9 and brotli q11, not in a browser)

| | Raw | Gzip | Brotli | JavaScript |
|---|---|---|---|---|
| Original component: `svgcheckbx.js` + `component.css` + `demo.css` | 15.3 KB | about 5.7 KB | not measured | 10.4 KB raw, 4.0 KB gzip |
| `final/index.html` | 32.2 KB | 6.3 KB | 4.6 KB | 0 |

The gzip size is about the same as the original's component files. The gain is in runtime work, not transfer size: no script to parse or run, no `createElementNS` calls, no `getTotalLength()`, and no forced layout per click. The 42 paths repeat the 10 shapes (fill and swirl are used 4 times each), which costs bytes. Using a `<symbol>`/`<use>` sprite would cut the raw size, but it needs a browser check first.

## Not measured yet

- No browser run: no timing, no CPU or network throttling, no screenshot comparison. The check so far is static: all 42 path strings match the original script's path data, and the page has 33 inputs, 33 labels and 33 SVGs.
- Browser support for `pathLength` with `stroke-dasharray`: widely supported in current Chromium and Firefox, Safari not checked.
- Kept from the original, not changed: no visible focus ring (inputs have `opacity: 0`), and no `prefers-reduced-motion` handling.
- Original start point: the first stroke began with a 1 px dot (`length - 1` offset). This version starts from no stroke, so the dot is not drawn.
