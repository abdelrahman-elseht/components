# Toast: pure HTML, CSS and JavaScript

A version of the React toast system (`ToastCard`, `Toaster`, `toast`) with no framework, no sonner, no motion library and no squircle library. The card and icon are plain HTML, the stack, the enter and leave motion and the icon springs are CSS, and a small vanilla script keeps the list, the timers and the swipe state.

## Files

| File | What it is |
|---|---|
| `toast.html` | Dark demo page matching the screenshot: Success, Error, Warning, Info, Promise and Undo buttons. Links the CSS and JS. |
| `toast.standalone.html` | The same page with CSS and JS inlined. One file, no folder needed. |
| `toast.css` | Card, icon tile, glyph draw, the stack, enter and leave keyframes, dark mode (`.dark` ancestor), reduced motion. Spring curves are inserted (see below). |
| `toast.js` | Toast list, offsets, timers (pause on hover and hidden tab), swipe to dismiss, promise updates. |

The original is kept outside this folder, in `toast/original/Toast.tsx`.

## Use

Load `toast.css` and `toast.js` (or the standalone file). The region is created the first time a toast is shown, so there is no `<Toaster />` to mount.

```js
Toast.toast("Event created", { description: "Sunday, December 3 at 9:00 AM" });
Toast.toast.success("Changes saved");
Toast.toast.error("Upload failed", { description: "Check your connection and try again." });
Toast.toast.info("New version available", { action: { label: "Update", onClick: () => {} } });
Toast.toast.loading("Syncing...");                 // stays until updated or dismissed
const id = Toast.toast.success("Saved");
Toast.toast.dismiss(id);                           // Toast.toast.dismiss() dismisses all
Toast.toast.promise(fetchThing(), { loading: "Saving...", success: "Saved", error: "Could not save" });
```

Options: `id`, `description`, `action: { label, onClick }`, `duration` (ms; loading defaults to Infinity; default 4000), `dismissible` (default true).

## What changed from the React version

- **Stack:** was sonner. Now a CSS grid cell where all toasts share one position at the top centre. Collapsed, the older toasts peek out below the front one and shrink a little (10 px and 5 % per step). Hovering the region opens the stack: JavaScript measures each toast's height on a change and writes the offsets (`--vt-y`, `--vt-y-open`, `--vt-scale`). Only three are visible; the rest stay hidden, as sonner's default does.
- **Timers:** pause while the stack is hovered and while the page is hidden; resume with the remaining time.
- **Swipe to dismiss:** ported as a pointer drag. Past 45 px on release, the toast leaves in the drag direction; otherwise it springs back.
- **Enter:** CSS keyframe, 400 ms, from above (sonner's enter duration, as the original's comment notes).
- **Leave:** CSS keyframe, 200 ms, slide out and fade. The duration is a guess.
- **Icons:** the tile and glyph are plain SVG. The glyph draws itself with `pathLength="1"` and a dash.
- **Springs:** the two motion springs were sampled with `scripts/spring-linear.mjs`:
  - POP (stiffness 520, damping 30): `visualDuration` 0.2296 s, bounce 0.3422, CSS duration 0.3 s.
  - SETTLE (stiffness 320, damping 36): `visualDuration` 0.2927 s, bounce 0 (the true value is -0.006; the script takes 0), CSS duration 0.42 s.
  Each `linear()` curve has an `ease-out` fallback declared before it.
- **First icon:** the tile eases in with SETTLE (delay 0.24 s); the glyph pops in with POP (delay 0.32 s) and draws after 0.1 s.
- **Promise:** the same toast id is updated in place. The spinner leaves (140 ms), the new glyph pops in, and the tile bumps once (1 to 1.08 to 1 over 0.4 s).
- **Reduced motion:** springs, bumps and draws are off; the glyph appears with its stroke drawn. Enter and leave run for 1 ms so their `animationend` removes the element. Stack and colour transitions are off, as in the original's `motion-reduce` variants.
- **Events:** each toast has its own action and close button listeners, added when the toast is built; the Toaster region has its hover listeners.

## Not ported, or different

- **Squircle corners:** the `figma-squircle` path is not used. Where the browser supports `corner-shape: squircle` the card, tile and action get it; otherwise they use a plain 21 px / 11 px radius. The 1 px inner hairline is an inset `box-shadow` instead of an SVG path, so the outline matches only where `corner-shape` is supported.
- **Title and description:** plain text, not React nodes.
- **Position:** top centre only. `position`, `gap` and `richColors`, `invert`, `closeButton` and the other sonner styling options are not ported.
- **Keyboard:** sonner's region hotkey (Alt+T) and Escape-to-dismiss are not ported.
- **Stack height:** heights are measured when a toast is shown, updated or removed. If a toast's content changes size without an update call, its offset is stale until the next change.
- **Dark mode:** the `.dark` class on an ancestor (the demo sets it on `<html>`). The original uses Tailwind's `dark:` variant; the project's setup decides how dark mode is switched.
- **Tokens and colours:** the colours are the original's hex values; durations use the original's values where it gives them, and the stack transition (400 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`) and the leave duration (200 ms) are guesses.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`, with esbuild for the minified column:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `toast.js` | 12,631 B | 7,265 B | 2,550 B | 2,267 B |
| `toast.css` | 8,416 B | 6,764 B | 2,128 B | 1,838 B |

Total for the component: about 4.7 KB gzip (JS plus CSS), no framework or library. The React original's dependencies (`sonner`, `motion`, `figma-squircle`, `react-dom`) are not in this folder, so their size is not measured here.

Static checks: `node --check` on the script; the file links in `toast.html` resolve; the spring curves are inserted (no placeholder left in `toast.css`); the standalone file has one inlined style block and one inlined script.

## Not measured

- No browser run: no check of the stack, the timers, swipe, promise swap, reduced motion or dark mode. The script was not run against a DOM.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Browser support (from memory, not checked here)

- `linear()` easing: Chrome 113+, Firefox 112+, Safari 17.2+. Older browsers use the `ease-out` fallback.
- `corner-shape: squircle`: recent Chromium only (uncertain); other browsers use the plain radius.
- `translate` and `scale` individual properties: Chrome 104+, Safari 14.1+, Firefox 72+.
- `setPointerCapture`, pointer events, `animationend`: standard.
