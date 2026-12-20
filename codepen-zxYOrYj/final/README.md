# Preloader: percentage counter and welcome reveal (final, CSS only)

Optimised version of CodePen `zxYOrYj` by aosceola56. The animation is the same idea: a counter from 0 to 100, then the word "welcome" is revealed and the black screen opens. The animation itself has no media and no script. You can drop its markup and CSS into any page.

## Files
- `preloader.html`: the markup and the CSS of the animation, in one file. There is no `<script>`, no font file, no image and no network request. The `<h1>` line is only a placeholder for the rest of the page.

## What is inside
- **Markup:** the same seven tracks as the original (`w`, `e`, hundreds, tens, ones, `m`, `e`). The ones track has 101 digits, then `o` and `█`. The zero-width spaces (U+200B) are kept in the `w`, `e`, `m`, `e` tracks.
- **Counter:** the hundreds, tens and ones tracks move with one CSS keyframe animation each, linearly from 0 to 100 in the first 2 s. The row positions are the original's (-2ch per row).
- **Reveal:** the whole timeline is CSS: the page zooms to 1.2 at 2.6 s; each track moves up one row at 3.2 s and another at 4.4 s (+30 ms per track, as in the original); the clip opens at 5.2 s for 1.3 s. The whole animation ends at 6.5 s, and the preloader is then hidden with `visibility: hidden`.
- **Clip:** the same polygon shape as the original, with the easing `cubic-bezier(.65,.05,0,1)`. The original's `1.36` overshoot is gone, so the sides do not close again.
- **Mobile:** the page has a viewport meta tag. The text size is `min(15vh, 17vw)`: on a landscape screen this is the original's 15vh; on a narrow phone it is smaller, so the word fits.

## What changed from the earlier versions
- **No script.** The counter and the reveal used to run in JavaScript. They are now CSS keyframes, so the browser does not run any code for the animation.
- **No media.** The Google Fonts link, the five 4K images and the image counting are gone.
- **The counter is no longer tied to loading.** Before, the counter followed the page's loading state (document, images), with a time limit. Now it is a fixed 2 s count, so it does not wait for anything and does not stop at 70. The trade-off: it no longer shows how much of the page has really loaded.
- **Font.** `--font` is a system monospace font by default. Replace it with your own font in the `:root` block. A monospace font keeps the digits and letters on the same grid; a proportional font will misalign the tracks.
- **Hidden at the end.** The clip ends with `visibility: hidden`, so nothing is painted or clicked after the reveal.

## Why it should be light
- Each number track and the page zoom only change `transform`, which the browser can move on its own layer without repainting the page.
- No JavaScript runs during the animation, so the main thread is free for the rest of the page.
- Nothing is downloaded: no font, no image, no script.

## Not checked yet
- **Browser test.** This version has not been run in a browser. The timing (6.5 s), the counter's mid-count look and the mobile sizes need a browser run, which has not been approved for this version.
- **The clip still uses `clip-path`.** Animating `clip-path` repaints the full black layer on the main thread each frame. A transform-based version (four black panels moving out) would avoid that, but it would look a little different from the original. Not done.
- **The font.** With the default system font the look is not the original's JetBrains Mono. Set `--font` to the font of your site.
- **Browser support.** `dvh` falls back to `vh` where unsupported. `clip-path` with `polygon(evenodd, ...)` is what the original used.
