# Infinite marquee (optimised)

## Files
- `marquee.html`: the whole component (CSS and a small inline script) plus a demo page. Open it directly in a browser; no other file is needed.

## What changed from the original (`../marquee-original.html`)
- **Fewer DOM nodes:** one item per text, with the ✶ divider drawn by `::after`, instead of separate divider `<li>`s. Copies are built with `cloneNode`, not by re-parsing HTML.
- **Compositor-only animation:** only `transform: translateX(-50%)` is animated. No mask on the moving content; the edge fades are two plain gradient overlays.
- **Pauses off screen:** one `IntersectionObserver` pauses the animation when the bar is not visible.
- **One measurement per build:** the group width is measured once; the number of copies is calculated, not found by looping.
- **Debounced resize:** one timer for the page, rebuilds after resize only.
- **No external requests:** system fonts only, so no font download on 3G.

## Behaviour (unchanged)
- Infinite, seamless loop at any width.
- Pauses on hover and keyboard focus.
- Reduced motion: no scroll, no fades; the real items show as a wrapping row.
- Hidden copies are `aria-hidden` and `inert`.

## Configuration
Set these on `.marquee`:
- `--marquee-duration`: time per loop (lower = faster).
- `--marquee-gap`: spacing between items.
- `--marquee-bg`, `--marquee-fg`, `--marquee-page` (the colour the edge fades blend into).

## Not measured yet
No browser test has been run. The benchmark plan is in `../bench-marquee.plan.json` (dry-run only). Results for CPU throttling and Slow 3G are pending the user's approval.
