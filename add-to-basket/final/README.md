# Add to basket: pure HTML, CSS and JavaScript

A version of the React `AddToBasket` component with no framework and no animation library. The markup is plain HTML, the look and the animation are CSS, and a small vanilla script keeps the count, the "Added" label and the auto loop.

## Files

| File | What it is |
|---|---|
| `add-to-basket.standalone.html` | The same page with CSS and JS inlined. One file, no folder needed. |
| `add-to-basket.html` | Demo page. Runs two instances: interactive (click "Add to cart") and the auto loop. Includes the icon sprite inline. Open it directly; no server needed. |
| `add-to-basket.css` | All styles and animations: layout, container-query phone layout, label swap, the flying copy, the badge pop, reduced motion. |
| `add-to-basket.js` | State and wiring: count, in-flight limit (3), "Added" timer (1.4 s), announcements, auto loop steps, one delegated click listener. |

The original is kept outside this folder, in `add-to-basket/original/AddToBasket.tsx`.

To use it in a page, copy the `<div class="atb-stage">…</div>` block from `add-to-basket.html` (it is plain markup), the sprite symbols, and the two files. Replace the sprite with your own icon set if you have one: the markup refers to `#i-motion`, `#i-pen`, `#i-dashboard`, `#i-bag`, `#i-tick`.

## Dependencies

None. No React, no motion library, no `cn` helper, no icon package. The icon paths were taken from `@hugeicons/core-free-icons` 4.4.0 (same SVG data as the React version).

## What changed from the React version

- **Flying copy:** was `element.animate()` (WAAPI) with JavaScript measuring. Now two CSS keyframe animations (`atb-fly-x`, `atb-fly-y`, same timings and keyframes as the original). JavaScript sets the start position and two custom properties (`--atb-dx`, `--atb-dy`) from two box measurements per add.
- **Badge pop:** was `element.animate()`. Now a CSS keyframe on a class that JavaScript restarts.
- **Label swap:** was Tailwind classes with `motion-safe:` transitions. Now CSS on `data-shown`, with the transitions inside `prefers-reduced-motion: no-preference`.
- **Reduced motion:** was read in JavaScript (`prefersReducedMotion()`). Now CSS only. The flying copy still runs for 1 ms so its `animationend` fires and the count goes up; the badge pop is off.
- **Auto loop:** was `useAutoplay`. Now a `setTimeout` chain over the same five steps and durations (1200, 1500, 900, 1500, 900 ms). It stays in JavaScript because the count and the button labels are state. Pausing sets `.is-paused` on the root, which pauses the CSS of any flying copy.
- **Event handling:** one click listener on the root (delegated), not one per button.
- **Phone layout:** container query on the stage (`@container atb (max-width: 639.98px)`), replacing the `@max-[640px]/motion` variants.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`, using esbuild for the minified column:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `add-to-basket.js` | 7,850 B | 4,070 B | 1,644 B | 1,460 B |
| `add-to-basket.css` | 7,274 B | 5,802 B | 1,774 B | 1,524 B |

Total for the component: about 3.4 KB gzip (JS plus CSS), with no framework.

The React version cannot be built here: it imports `@wunderui/react`, `@hugeicons/react`, the project's `motion` helpers and `cn`, none of which are in this folder. So its real bundle size is unknown. React and ReactDOM alone are about 69 KB gzip (figure from the skill's notes, not re-measured here), and the component adds its own code and its library imports on top. The pure version ships none of that, only the 3.4 KB above.

## Not measured

- No browser run: no behaviour check, no geometry check, no screenshot, no CPU or network throttling. The plan is written and dry-run only (`scripts/browser-bench.mjs --dry-run`, 126 runs).
- No side-by-side with the React original: it needs the project to build it.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Theme tokens.** Colours and durations use `var(--token, fallback)`. The fallbacks are the values the React code falls back to (`--duration-deliberate` 450 ms, `--ease-entrance` ease-out, `--ease-overshoot` cubic-bezier(0.34, 1.56, 0.64, 1), `--duration-slow` 350 ms, `--ease-move` ease). The others (`--duration-base`, `--duration-fast`, `--duration-instant`, `--ease-exit`, the tint, border, card and brand colours, and the "In stock" green) are guesses: the project's theme decides them.
- **`LogoMark`.** The project's square logo is replaced by a plain 24 px square in `.atb-logo`.
- **`Badge`.** The "In stock" pill's colours are guesses; replace them with the project's green badge.
- **`useAutoplay` semantics.** The original's auto loop is assumed to cycle through the five steps while `playing` is true and to pause on its current step when it is false. The timing matches the array in the React code; the pause behaviour is an assumption.

## Browser support (from memory, not checked here)

- Container queries (`@container`): Chrome 105+, Safari 16+, Firefox 110+. Without them the phone layout does not apply and the desktop layout stays.
- The `translate` property (for the label swap): Chrome 104+, Safari 14.1+, Firefox 72+.
- Without `translate`, the label swap jumps (no slide), but the labels still switch.

## Reduced motion

Under `prefers-reduced-motion: reduce`: no label transition, no badge pop, the flying copy lasts 1 ms, and the count and labels update at once.
