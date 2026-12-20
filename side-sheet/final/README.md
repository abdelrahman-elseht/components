# Side sheet: pure HTML, CSS and JavaScript

A version of the React `SideSheet` component with no framework, no motion library and no `@wunderui/react` components (`Avatar`, `AvatarLabel`, `Badge`, `Button`, `IconButton`). The table, the page behind the sheet, the sheet and its five customer layers are plain markup. The table rows and the customer layers are built by the script from one list, so the HTML stays small. The motion is CSS, keyed on `data-open` (root), `data-via` (sheet), and `data-active`, `data-dir`, `data-selected` and `data-hot` on the layers and rows.

## Files

| File | What it is |
|---|---|
| `side-sheet.html` | Demo page: an interactive instance and the auto loop. Links the CSS and JS. Holds the icon sprite (arrows, close, download) inline. |
| `side-sheet.standalone.html` | The same page with CSS and JS inlined. One file. |
| `side-sheet.css` | The page's step-back, the sheet's slide, the rising content groups with stagger, the cross-slide on a swap, the row states, the status pills, reduced motion. |
| `side-sheet.js` | Builds the rows and layers from the customer list; open, index and via state; row clicks; the page click; Escape; up and down keys; the previous and next buttons; the auto loop (6 steps). |

The original is in `side-sheet/original/SideSheet.tsx`, outside this folder.

## What changed from the React version

- **Built from one list.** The five customers are in the script. Each becomes a table row and a customer layer. The React version rendered the same data with `.map`.
- **Sheet state on the markup.** The root has `data-open`. The sheet has `data-via`: `fresh` when it opens from closed, `switch` when the customer changes while open. The layers have `data-active` and `data-dir` (`up` or `down`, the direction the old content leaves). Rows have `data-selected` and `data-hot`.
- **Stagger.** The four content groups (identity, details, actions and the sheet header) each carry `--i` (0 to 3). On a fresh open their transition delay is `fast + stagger × i`. On a switch there is no delay, as in the React version.
- **Swap.** The old layer leaves in the direction of the new row, with a fast exit and blur. The new one comes in after a fast beat, with a base entrance. The swap is in CSS; the script only changes `data-active` and `data-dir`.
- **Close.** The content groups reset after a slow delay, so they leave with the panel and come back ready for the next open.
- **Focus.** On open, the sheet takes focus on the next frame (so it is not `inert` at that moment). On close, focus returns to the row the sheet belongs to.
- **Keys.** Escape closes. Up and down move between customers, but only when the sheet itself has focus (not a button inside it). The previous and next buttons disable at the ends.
- **Clicks.** A row or its name button opens or swaps the sheet. A click on the page beside the sheet, outside any row, closes it. The sheet is `inert` while closed.
- **Live region.** Interactive only, as in the original. It reads "Name, 2 of 5" on open or swap, and "Details closed" on close.
- **Auto loop.** Six steps (1200, 320, 1800, 320, 1700, 1300 ms): closed, row 3 pressed, sheet open on Aiko, row 5 pressed, the sheet swaps to Clara, closed. The loop starts on load unless the root has `data-paused`. `SideSheet.init(root)` returns `{ play, pause, show, close }`.
- **Reduced motion.** No travel and no blur: the page, the sheet and its content appear and swap in place. The sheet's own transform is not in the motion block, so it still jumps to its place under reduced motion, as the React version did.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `side-sheet.js` | 10,159 B | 6,150 B | 2,328 B | 2,058 B |
| `side-sheet.css` | 9,427 B | 7,760 B | 2,158 B | 1,856 B |

Total: about 4.5 KB gzip (JS plus CSS), with no framework. The React original's dependencies (`@wunderui/react`, `@hugeicons/react`, the motion helpers) are not in this folder, so their size is not measured here, and the React original was not built or run.

Static checks: `node --check` on the script; the CSS and JS links in the demo resolve; two instances, each with one page, one table, one sheet, four icon uses per instance of the sprite symbols; the standalone file has one inlined style block and one inlined script; the sprite has the four symbols the markup uses.

## Not measured

- No browser run: the sheet slide, the page step-back, the stagger, the swap, the row hover and selected states, focus moves, Escape, the up and down keys, the click on the page, the table at phone widths and reduced motion are all unchecked.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Durations, easings and travel.** The React code uses `duration-fast`, `duration-base`, `duration-slow`, `duration-instant`, `duration-deliberate`, `duration-stagger`, `ease-entrance`, `ease-exit`, `travel-md` and `travel-lg`. The CSS reads the same names with fallbacks (150, 250, 450, 60, 600 and 60 ms; cubic-bezier curves; 8 px and 16 px). The fallback values are guesses.
- **Phone columns.** The React table hid the Plan and Status columns on narrow stages with `@max-[640px]/motion:hidden`. That container is not in the file, so all four columns show here. At 480 px the table fits; on a real phone it may be tight.
- **Colours.** `var(--token, fallback)` with `--popover`, `--card`, `--border`, `--bg-page`, `--bg-subtle`, `--bg-muted`, `--foreground`, `--text-secondary`, `--text-tertiary`, `--primary`, `--dark`, `--dark-foreground`. The status pill colours (green, yellow, red) and the shadow are guesses from the library's light badge style.
- **Replaced components.** `Avatar`, `AvatarLabel`, `Badge`, `Button` and `IconButton` are rebuilt with plain markup and CSS classes. Their sizes (24 px avatars, 40 px identity avatar, 20 px pill, 28 px icon buttons) and focus rings are guesses.
- **Sheet width and shadow.** The sheet is 264 px wide with a 16 px extra travel for the shadow, as the React comment says. The shadow is written by hand.
- **Pause API.** The React `playing` prop is replaced by `play()` and `pause()` on the instance, plus `show(i)` and `close()`.
- **Export.** The Export button does nothing in both versions.

## Browser support (from memory, not checked here)

- `translate` and `scale` individual properties: current browsers.
- `inert`, `toggleAttribute`, `Element.closest` and `requestAnimationFrame`: standard.
- `transition-delay` with `calc()` and a custom property: current browsers.
