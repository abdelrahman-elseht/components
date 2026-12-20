# Vaporize delete: pure HTML, CSS and JavaScript

A version of the React `VaporizeDelete` component with no framework and no animation library. The markup is plain HTML, the collapse, fades, toast and particles are CSS, and a small vanilla script keeps the state (deleted messages, undo stack, 4 s undo window, auto loop steps).

## Files

| File | What it is |
|---|---|
| `vaporize-delete.html` | Demo page: an interactive channel (delete, then Undo) and the auto loop. Links the CSS and JS. Includes the icon sprite inline. |
| `vaporize-delete.standalone.html` | The same page with CSS and JS inlined. One file, no folder needed. |
| `vaporize-delete.css` | Layout, row collapse, bubble fade and blur, delete button reveal, particles, toast, reduced motion. |
| `vaporize-delete.js` | State and wiring: deletes, undo, toast timer, announcements, auto loop, one delegated click listener. |

The original is kept outside this folder, in `vaporize-delete/original/VaporizeDelete.tsx`.

## Dependencies

None. No React, no motion library, no Avatar or Badge component. The icons (`Delete02Icon`, `HashtagIcon`) are the same SVG data as the React version, from `@hugeicons/core-free-icons` 4.4.0.

## What changed from the React version

- **Particles:** were one WAAPI animation per particle, created and cancelled by a `useCallback`. Now each particle is a `span` with a CSS keyframe animation. JavaScript reads the bubble and list boxes once per burst, sets each particle's start point, drift and delay, and removes it on `animationend`.
- **Row collapse:** was a Tailwind `grid-rows` transition with `motion-safe:delay`. Now `grid-template-rows` on `data-deleted`, with the same durations and the delay only when a message is deleted.
- **Bubble, row and toast:** were Tailwind classes. Now the same transitions in CSS, gated by `prefers-reduced-motion` exactly as the original's `motion-safe:` variants were.
- **Empty line:** was `@starting-style` (`starting:opacity-0`). Now a fade keyframe that runs when the line appears; under reduced motion it does not run.
- **Auto loop:** was `useAutoplay`. Now a `setTimeout` chain over the same four steps (1300, 1200, 1500, 1200 ms). Step 1 deletes Daniel's message and shows the toast; the other steps restore him and hide it. Pausing sets `.is-paused`, which pauses any particle still in the air.
- **Event handling:** one click listener on the root, not one per button.
- **Reduced motion:** particles run for 1 ms so `animationend` fires and they are removed; their delay is cut to 0.

## One behaviour change (a fix)

In the original, a deleted message collapses to zero height with `overflow: hidden`, but its Delete button stays in the tab order and can still take focus while invisible. The pure version sets `inert` on the collapsed part of each deleted message, so keyboard focus skips it. Everything else matches the React code.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`, using esbuild for the minified column:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `vaporize-delete.js` | 6,839 B | 3,418 B | 1,454 B | 1,295 B |
| `vaporize-delete.css` | 7,047 B | 5,713 B | 1,589 B | 1,350 B |

Total for the component: about 3.0 KB gzip (JS plus CSS), with no framework. The React version cannot be built here (it imports `@wunderui/react`, `@hugeicons/react` and the project's motion helpers), so its real bundle size is unknown. React and ReactDOM alone are about 69 KB gzip, per the skill's notes.

Static checks passed: `node --check` on the script, every `href="#…"` icon id exists in the sprite, the file links resolve, and the standalone file has one inlined style block and one inlined script.

## Not measured

- No browser run: no behaviour check, no geometry check, no screenshot, no throttling.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Theme tokens.** Colours and durations use `var(--token, fallback)`. The duration and easing fallbacks come from the React code (`--duration-deliberate` 450 ms, `--ease-exit` ease-in, `--duration-slow` 350 ms, `--ease-move` ease). The colours (`--bg-subtle`, `--border-control`, `--tint-red`, the text tints) are guesses.
- **Avatar.** The project's `Avatar` (size `sm`) is replaced by a 24 px circle with the initials underneath and the image on top. If an image fails to load, its alt text is empty and it renders as nothing, so the initials show. Check this in the browser (see the note on broken images below).
- **Images.** The demo uses the same `/avatars/…` paths as the original, so they 404 in the demo; the initials show instead.
- **Toast red tint.** The icon colours are guesses.
- **`useAutoplay` semantics.** The original's auto loop is assumed to cycle through its four steps while `playing` is true and to pause on its current step when it is false.

## Browser support (from memory, not checked here)

- `grid-template-rows` transitions: Chrome 107+, Firefox 66+, Safari 16+. Older browsers jump to the collapsed state.
- The `translate` and `scale` properties (toast and bubble): Chrome 104+, Safari 14.1+, Firefox 72+.
- `:focus-within` and `:hover` are used for the delete button reveal; `@media (hover: none)` shows it on touch screens.
- Broken `<img alt="">` rendering as nothing: this is how the browsers I know render it, not checked here.
