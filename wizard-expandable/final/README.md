# Wizard (expandable panels): pure HTML, CSS and JavaScript

A version of the React `WizardExpandable` component with no framework and no animation library. The steps, the panels, the trail and the footer are plain HTML. The motion is CSS, driven by data attributes. A small vanilla script keeps the step, the workspace name and the chosen plan, and writes the state attributes.

## Files

| File | What it is |
|---|---|
| `wizard-expandable.html` | Demo page: an interactive wizard and the auto loop. Links the CSS and JS. Includes the tick icon sprite inline. |
| `wizard-expandable.standalone.html` | The same page with CSS and JS inlined. One file, no folder needed. |
| `wizard-expandable.css` | Trail, panel expand and collapse, slide, footer collapse, label swap, plan radio, done state, reduced motion. |
| `wizard-expandable.js` | Step state, name and plan state, Continue and Back, Start over, auto loop, `inert` on the panels not shown. |

The original is kept outside this folder, in `wizard-expandable/original/WizardExpandable.tsx`.

## Dependencies

None. No React, no motion library, no Avatar or Badge component, no `cn` helper. The tick icon is taken from `@hugeicons/core-free-icons` 4.4.0 and inlined as an SVG sprite symbol.

## What changed from the React version

- **State on the root:** the script sets `data-step` (0 to 3) and `data-done` on the root. The CSS reads them for the Continue label swap, the Back button hiding on step 1 and the footer collapse. The Start over button is hidden in auto mode with `[data-mode="auto"]`.
- **Panels:** each panel is a grid whose rows go from `0fr` to `1fr` when it becomes current (`data-pos="current"`). The panels behind slide left (`before`), the ones ahead slide right (`after`), as the React classes did. The script sets `data-pos` and `inert` per panel.
- **Trail:** the dots and the track fills are attributes too (`data-state`, `data-filled`); the fill is a `scaleX` transition.
- **Plan choice:** the two plan buttons use `aria-pressed`; the radio dot is CSS.
- **Auto loop:** was `useAutoplay`. Now a `setTimeout` chain over the same five steps and durations (1400, 1600, 1600, 1800, 900 ms), mapped to the panels as in the original (`0, 1, 2, 3, 0`). Pausing sets `.is-paused`.
- **Reduced motion:** every transition is inside `prefers-reduced-motion: no-preference`; under reduced motion all transitions are off and the states change at once.
- **Events:** one delegated click listener on the root (plans, Continue, Back, Start over) and one `input` listener for the name.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`, with esbuild for the minified column:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `wizard-expandable.js` | 6,398 B | 3,436 B | 1,422 B | 1,235 B |
| `wizard-expandable.css` | 10,336 B | 8,307 B | 1,863 B | 1,609 B |

Total for the component: about 3.3 KB gzip (JS plus CSS), with no framework. The React original's dependencies (`@wunderui/react`, `@hugeicons/react`, the project's motion helpers) are not in this folder, so their size is not measured here, and the React original was not built or run.

Static checks passed: `node --check` on the script; the CSS and JS links in the demo resolve; the demo has 4 panels and 2 plan buttons per instance, and 3 trail dots per instance; the standalone file has one inlined style block and one inlined script. The avatar photos (`/avatars/04.png`, `05.png`, `14.png`) are site-root paths and are not in this folder, so they do not resolve when the demo is opened on its own.

## Not measured

- No browser run: no check of the panel animation, the trail fill, the footer collapse, the label swap, focus behaviour or reduced motion.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Tokens and colours.** Colours use `var(--token, fallback)` with the names `--foreground`, `--background`, `--card`, `--bg-subtle`, `--bg-muted`, `--border`, `--border-control`, `--text-secondary`, `--text-tertiary`, `--success`, `--success-foreground`, `--dark`, `--dark-foreground`. The fallback values are guesses. Durations and easings are plain values in the CSS, not tokens, so they need to be matched to the project's motion values by hand.
- **Avatar.** `AvatarLabel` is replaced by a circle with initials and the photo on top. The size and initials styling are guesses.
- **Input.** The `Input` is a plain `<label>` with an `<input>`. The project's focus ring and error styles are not copied.
- **`useAutoplay` semantics.** The auto loop is assumed to cycle through its five steps while playing and to pause on its current step when paused. This was read from the component, not from the hook's source, which is not in this folder.

## Browser support (from memory, not checked here)

- `grid-template-rows` transitions: Chrome 107+, Firefox 66+, Safari 16+. Older browsers jump to the new state.
- `translate` and `filter` individual properties and `overflow-y: clip`: recent browsers; `overflow-y: clip` is Chrome 90+, Safari 16+ (uncertain here).
- `aria-pressed`, `inert` and `toggleAttribute`: standard in current browsers.
