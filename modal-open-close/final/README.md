# Modal open and close: pure HTML, CSS and JavaScript

A version of the React `ModalOpenClose` component with no framework, no motion library and no `@wunderui/react` components (`AvatarLabel`, `Button`, `IconButton`, `Input`, `Segment`). The team card, the invite dialog, the backdrop and the status text are plain HTML. The motion is CSS, keyed on two attributes on the root: `data-open` and `data-sent`. A small vanilla script keeps the open and sent state, the role, the focus moves and the Escape key, and writes those attributes.

## Files

| File | What it is |
|---|---|
| `modal-open-close.html` | Demo page: an interactive instance and the auto loop. Links the CSS and JS. Holds the icon sprite (close, invite, send) inline. |
| `modal-open-close.standalone.html` | The same page with CSS and JS inlined. One file. |
| `modal-open-close.css` | The team card, the dialog's open and close, the backdrop, the subtext swap, the role control, reduced motion. |
| `modal-open-close.js` | Open and close, Send, Cancel, the close X, the backdrop, Escape, focus moves, the role control and its arrow keys, the auto loop (5 steps). |

The original is in `modal-open-close/original/ModalOpenClose.tsx`, outside this folder.

## What changed from the React version

- **State on the root.** `data-open` is set while the dialog is open. `data-sent` is set after an invite is sent. The CSS reads both: the dialog's opacity, scale and travel, the backdrop's click area, and which of the two team subtexts shows.
- **Auto loop.** Five steps (1100, 1700, 900, 1500, 900 ms) as in `useAutoplay`: closed, open, sent, sent, closed. Open is step 1; sent is steps 2 and 3. The loop starts on load unless the root has `data-paused`. `ModalOpenClose.init(root)` returns `{ play, pause }`.
- **Focus.** As in the React effects: the email field gets focus when the dialog opens, and the trigger button gets focus when it closes (Cancel, the X, the backdrop, Escape or Send). The dialog is `inert` while closed, so its controls cannot be reached by Tab.
- **Escape.** A window `keydown` listener closes the dialog while it is open. It is only active in the interactive instance.
- **Click area.** The backdrop takes clicks only while open. Clicking it closes the dialog.
- **Role control.** The three roles are buttons with `role="radio"` and `aria-checked`, inside a `role="radiogroup"`. Arrow keys move the choice, as in a radio group. The React `Segment` was not in the file, so its semantics are assumed.
- **Status text.** The live region is interactive only, as in the original. It reads "Invite sent to daniel.okafor@wunderui.com" after Send.
- **Reduced motion.** Transitions sit inside `prefers-reduced-motion: no-preference`. Under reduced motion the dialog and the subtexts change at once.
- **Not added.** The original has no focus trap, and neither does this version. `aria-modal` is set, as in the original.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `modal-open-close.js` | 4,789 B | 2,492 B | 1,052 B | 923 B |
| `modal-open-close.css` | 7,254 B | 5,919 B | 1,720 B | 1,447 B |

Total: about 2.8 KB gzip (JS plus CSS), with no framework. The React original's dependencies (`@wunderui/react`, `@hugeicons/react`, the motion helpers) are not in this folder, so their size is not measured here, and the React original was not built or run.

Static checks: `node --check` on the script; the CSS and JS links in the demo resolve; two instances, each with one trigger, one dialog, three role buttons, a Close (X) and Cancel; the standalone file has one inlined style block and one inlined script; the sprite has the three symbols the markup uses.

## Not measured

- No browser run: the dialog's open and close motion, the subtext swap, the backdrop click, focus moves, Escape, the role arrow keys, the placement on a phone width and reduced motion are all unchecked.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Durations, easings and the travel distance.** The React code uses `duration-fast`, `duration-base`, `duration-slow`, `duration-instant`, `ease-entrance`, `ease-exit`, and `--travel-md` for the dialog's offset. The CSS reads the same names with fallbacks (150 ms, 250 ms, 450 ms, 60 ms, cubic-bezier curves, 8 px). The fallback values are guesses.
- **Colours.** `var(--token, fallback)` with `--popover`, `--card`, `--border`, `--border-control`, `--bg-muted`, `--bg-subtle`, `--background`, `--foreground`, `--text-secondary`, `--text-tertiary`, `--primary`, `--dark`, `--dark-foreground`. The fallback colours are guesses, and the dialog's ring is written as a shadow.
- **Components replaced by plain markup.** `AvatarLabel`, `Button`, `IconButton`, `Input` and `Segment` are rebuilt with CSS classes. Their sizes and states (height, radius, focus ring, hover) are guesses from the Tailwind classes in the original.
- **Phone placement.** The React dialog used `@max-[640px]/motion:left-0` to move to the left edge on narrow stages. That container is not in the file, so the dialog keeps `left: 50px`. At the 420 px stage the dialog is centred either way; on a narrower stage it may sit off-centre.
- **Dark mode.** The dialog's surface comes from `--popover`. Only its shadow has a dark rule.
- **Pause API.** The React `playing` prop is replaced by `play()` and `pause()` on the instance. How the original's pause behaves (whether it keeps the step) is assumed.

## Browser support (from memory, not checked here)

- `translate` and `scale` individual properties: current browsers.
- `inert` and `toggleAttribute`: current browsers.
- `role="radio"` inside `role="radiogroup"`: standard.
