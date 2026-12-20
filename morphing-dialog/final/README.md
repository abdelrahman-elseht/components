# Morphing dialog (final, pure HTML/CSS + one small script)

A card that morphs into a dialog on tap, with no animation library, no Radix and no React in the dialog. It uses a native `<dialog>`, CSS transitions, and one small delegated script that measures the card once per open and close.

## Files
- `menu-morph.html`: the full working example (three cards). It is self-contained, so open it in a browser. The markup and script are the reusable part.

## How to use it
- Each card: a `button` with `data-md-trigger` and `aria-controls="<dialog id>"`, containing `data-part` elements (`surface`, `image`, `title`, `subtitle`).
- Each dialog: `<dialog class="md-dialog" id="...">` with an overlay div and a `.md-surface` that holds the same `data-part` elements, plus a `data-md-close` button.
- Include the script once on the page. It handles all dialogs with one listener.

## Notes
- Size: the CSS and script together are about 5 KB minified and 2 KB gzipped.
- Checked in Chrome: opening, Escape, the close button, the morph in both directions, the card coming back, and no console errors.
- Not checked: the backdrop click, throttled CPU/network runs, other browsers, and real devices.
- Text scales during the morph (transform only), so the title can look slightly stretched for a moment.
