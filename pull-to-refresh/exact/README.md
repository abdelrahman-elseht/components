# Pull to refresh, exact (hand removed)

Port of the `HandPullRefresh` source from the 21st.dev bundle, with the hand removed.

- Gesture, resistance and the return curve are the source's.
- Notch at the threshold: once the pull reaches it, the page gives a little, springs back onto it, and holds there while the finger stays down. Pulling further does nothing.
- Release past the notch starts the refresh and the return in the same frame. The page does not hold.
- The fold is the source's soft crease shading at the pinch point. It grows with the pull and fades as the page returns.
- Page content is never scaled, restyled or changed. Only the whole page moves.

## Files

- `pull-to-refresh.css`: return motion and fold styles. `--hpr-tension` (0 to 1) drives the fold during a pull.
- `pull-to-refresh.js`: touch, mouse and wheel pull; resistance; release threshold; refresh start; crease geometry.
- `index.html`: demo in a phone frame. The feed is static; the refresh is a 1.2 s stand-in that changes nothing.
- `reference-original-no-hand.png`: frames from the original page with the hand hidden (`.hpr-arm` set to `display: none`).

## Use

```html
<link rel="stylesheet" href="pull-to-refresh.css">
<div class="hpr-root" data-ptr>
  <div class="hpr-shade" aria-hidden="true"></div>
  <div class="hpr-move"><div class="hpr-scroll"><div class="hpr-content"><!-- your content --></div></div></div>
  <div class="hpr-origin" aria-hidden="true"></div>
</div>
<script src="pull-to-refresh.js"></script>
<script>
  const ptr = PullToRefresh.create(document.querySelector('[data-ptr]'), {
    onRefresh: () => loadNewItems(), // may return a Promise; the page has already returned
  });
  ptr.refresh(); // runs onRefresh with no drag; nothing moves
  ptr.destroy();
</script>
```

Options: `threshold` (default 88 px), `maxPull` (230 px), `mouseDrag` and `wheel` (default on). The root needs a height, for example `height: 100%` inside a sized parent.

## Changes from the source

- No hand, no lean tilt, no label text.
- No hold after release. The source waited at 136 px for the refresh and at least 1.5 s; here the page returns at once and `onRefresh` runs in the background. `minDuration` is removed.
- No content scaling. The source stretched the content and bounced it on the yank and settle. Removed.
- The fold follows the pull (`--hpr-tension`) instead of appearing only after the refresh started.
- `user-select: none` on the root, so a drag does not select the text under the finger.

## Checked

Playwright, Chromium. See the session output for the numbers.

## Not checked

- Touch devices, Firefox and Safari. Only Chromium ran.
- Your real content. The demo feed is a stand-in.
- Frame rate on low-end phones.
