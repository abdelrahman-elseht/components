# Receipt printer (rebuild of the beUI Pro "Receipt" component)

A plain HTML/CSS receipt that feeds out of a printer slot, then a PAID stamp drops onto the total. "Print again" replays the animation. No framework, no library.

## Files

| Path | What it is |
|---|---|
| `final/index.html` | Demo page with the receipt markup, sample content and the Print again button. Open it in a browser. |
| `final/receipt.css` | All styling and animation: the paper feed (CSS keyframes), the stamp drop (`linear()` spring), the shine sweep, reduced-motion switch. |
| `final/receipt.js` | 660 bytes. Only job: restart the two CSS animations when Print again is clicked. |
| `video/reference-live-page-print-h264-crf0.mp4` | Recording of the live page's print animation (both prints, 60 fps, 440x740 crop). |
| `video/rebuild-h264-crf0.mp4` | Recording of this rebuild, same capture and encode path (440x712 crop). |

## How to run

Open `final/index.html` directly in a browser. No build step, no server needed.

## Dependencies

None at runtime. Fonts are the system stack (`ui-sans-serif`, `ui-monospace`). The reference uses its own fonts, so text widths differ slightly.

## Behaviour

- Paper starts hidden above the slot and feeds down in short jerks over about 1.4 s, then settles.
- The PAID stamp drops onto the total at 1.65 s (0.43 s spring) and a light sweep crosses it every 4.5 s.
- Print again restarts the paper and stamp animations.
- `prefers-reduced-motion: reduce` shows the printed state immediately, with no motion.

## Measured

- Sizes (raw / gzip / brotli): `receipt.css` 7217 / 2322 / 1946 bytes; `receipt.js` 660 / 371 / 286 bytes; `index.html` 5495 / 1373 / 1093 bytes. Total gzip about 4.1 KB, with no framework runtime.
- Timing against the live page (same Playwright capture, Chrome 158, no throttling): the paper finishes feeding at about 1.4 s after the first move in both; the stamp starts at 1.65 s and settles by about 1.9 to 2.0 s in both.
- Video encode: H.264 CRF 0 (`sequence.py --codec h264 --quality 0`), same settings for both videos. Checked on the reference encode: decoded frames match the source PNG crops to within 1 level per channel on static frames; on frames in motion the largest differences (up to 70 levels) sit on colour edges. This is near-lossless, not bit-exact: the encode is YUV 4:2:0, which subsamples colour. The rebuild encode was not decoded and compared.

## Not measured

- Benchmark runs (CPU throttling, network profiles, interaction timing). Not run yet.
- Real devices, Safari, Firefox, other Chrome versions.
- Pixel-level comparison of the rebuild against the reference. Fonts and some spacing differ, so only timing and positions were compared.

## Notes

- The reference is a paid component. Its source code was not copied; this rebuild was written from the visible result and the recording.
- The shine sweep is my own reading of the reference's infinite highlight; its exact look may differ.
