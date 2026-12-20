# Avatar upload: pure HTML, CSS and JavaScript

A version of the React `AvatarUpload` component with no framework, no motion library and no Avatar, Button or Hugeicon components. The card, the photo, the progress ring, the check badge and the status lines are plain HTML. The motion is CSS, keyed on one attribute on the root: `data-status` (`empty`, `uploading`, `done`). A small vanilla script runs the upload timer, the auto loop and the file handling, and writes that attribute.

## Files

| File | What it is |
|---|---|
| `avatar-upload.html` | Demo page: an interactive instance and the auto loop. Links the CSS and JS. Holds the icon sprite (camera and upload) inline. |
| `avatar-upload.standalone.html` | The same page with CSS and JS inlined. One file. |
| `avatar-upload.css` | Layout, every state, the photo arrival, the ring, the badge, the status lines, the buttons, reduced motion. |
| `avatar-upload.js` | Upload timer, file and drop handling, avatar picks, Remove, the auto loop (12 frames), `inert` is set in the markup. |

The original is in `avatar-upload/original/AvatarUpload.tsx`, outside this folder.

## What changed from the React version

- **One state attribute.** The root carries `data-status`. Photo opacity and scale, the initials, the ring track, the badge, the check and the three status lines are all CSS rules on that attribute.
- **Photo and ring are replaced on each upload.** As the React keys did, a new upload creates a new photo element (so `@starting-style` fades it in) and a new ring element (so the closed ring does not sweep back). The ring's start offset is set before it is inserted.
- **Ring offset.** The script still sets the dash offset from the progress, since the value changes with each step. The start, end and sweep timing are CSS.
- **Check badge.** The check draws with `stroke-dashoffset` from CSS, after the badge's base delay.
- **Auto loop.** The 12 frames and their durations (1900, 1300, 420 ×3, 480, 2000, 1300, 420 ×3, 480 ms) are the same. Frames after the first fade the photo in. The loop starts on load unless the root has `data-paused`. `AvatarUpload.init(root)` returns `{ play, pause, start }`.
- **Interactive upload.** Same steps: progress rises 16–30 points every 260 ms, then waits 460 ms at 100 % before "Photo saved". A new upload cancels one in progress. Remove clears the state and starts a fresh ring.
- **Events.** One click listener each on the photo, Upload, Remove and the four avatar buttons; drag and drop on the photo; the file input's `change`.
- **Live region.** The script writes "Uploading photo", "Photo uploaded" and "Photo removed" to the interactive instance's `aria-live` region. The auto loop has none, as in the original.
- **Reduced motion.** All transitions and the `@starting-style` fade sit inside `prefers-reduced-motion: no-preference`. Under reduced motion every state changes at once, with no ring sweep and no fade.

## Measured (static only, no browser run)

Measured with `scripts/bundle-size.mjs`:

| File | Raw | Minified | Gzip | Brotli |
|---|---|---|---|---|
| `avatar-upload.js` | 7,972 B | 4,405 B | 1,611 B | 1,374 B |
| `avatar-upload.css` | 9,108 B | 7,444 B | 1,992 B | 1,725 B |

Total: about 3.6 KB gzip (JS plus CSS), with no framework. The React original's dependencies (`@wunderui/react`, `@hugeicons/react`, `@/components/motion/*`) are not in this folder, so their size is not measured here, and the React original was not built or run.

Static checks: `node --check` on the script; the CSS and JS links in the demo resolve; two instances, each with one photo button, one Remove, one Upload and four avatar buttons; the standalone file has one inlined style block and one inlined script.

Not checked: the `/avatars/*.png` photos are site-root paths and are not in this folder. Opened on their own, the avatar photos and the main photo do not load; the initials and the numbered avatar fallbacks show instead.

## Not measured

- No browser run: the fade on arrival, the ring sweep, the check draw, the status line blur, focus rings, the drag overlay, the file picker and reduced motion are all unchecked.
- No side-by-side with the React original.
- Real devices, Safari, Firefox.

## Things to check in the project

- **Durations and easings.** The React code uses the project's motion tokens (`--duration-fast`, `--duration-base`, `--duration-slow`, `--duration-instant`, `--ease-entrance`, `--ease-exit`, `--ease-overshoot`) and `--scale-hover`. The CSS reads the same names with fallbacks (150 ms, 250 ms, 450 ms, 60 ms, and cubic-bezier curves). The fallback values are guesses and need matching to the project's real tokens.
- **Colours.** `var(--token, fallback)` with `--card`, `--border`, `--border-control`, `--bg-muted`, `--bg-subtle`, `--foreground`, `--text-secondary`, `--primary`, `--success`, `--success-foreground`, `--dark`, `--dark-foreground`. The fallback colours are guesses.
- **Phone wrap.** The React row used `@max-[640px]/motion:flex-wrap` so Remove wraps under Upload on narrow stages. That container is not in this file, so the row here does not wrap. At 328 px of inner width the two buttons fit.
- **Avatar sizes.** The 72 px photo, the 84 px ring box, the 20 px badge and the 24 px avatar buttons come from the React classes or are guesses; check them against the design.
- **Pause API.** The React `playing` prop is replaced by `play()` and `pause()` on the instance. The original's pause behaviour (whether it keeps the frame) is assumed.
- **Avatar paths.** The photos are the same `/avatars/...` strings as the React version, so they work on the site and not on their own.

## Browser support (from memory, not checked here)

- `@starting-style` (the photo fade on arrival): Chrome 117+, Safari 17.5+, Firefox 129+. Older browsers show the new photo without its fade.
- `scale` and `translate` individual properties: current browsers.
- `stroke-dashoffset` transitions on SVG circles: current browsers.
- `inert`, `aria-live` and `URL.createObjectURL`: standard.
