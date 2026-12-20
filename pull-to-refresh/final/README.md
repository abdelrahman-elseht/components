# Pull to refresh, hand-free

Plain HTML, CSS and one small script. No framework, no animation library, no hand.

## Files

- `index.html`: standalone demo (web frame and phone frame). Open it directly; it needs no build or network.
- `pull-to-refresh.js`: the component. Gesture, resistance, release and refresh state. Classic script, works from `file://`.
- `pull-to-refresh.css`: the component's look: rays indicator, release easing, reduced-motion switch.
- `demo.js`, `demo.css`: demo only (feed markup, refresh button, autoplay until a visitor interacts). Not part of the component.

## Use

```html
<link rel="stylesheet" href="pull-to-refresh.css">
<section class="ptr" data-ptr>
  <div class="ptr-rays" data-ptr-rays aria-hidden="true"></div>
  <div class="ptr-content" data-ptr-content><!-- your content --></div>
  <span class="ptr-live" data-ptr-live aria-live="polite"></span>
</section>
<script src="pull-to-refresh.js"></script>
<script>
  const ptr = PullToRefresh.create(document.querySelector('[data-ptr]'), {
    onRefresh: () => loadNewItems(), // may return a Promise
    threshold: 76,   // resisted px needed to refresh
    maxPull: 132,    // resisted px ceiling
    holdDistance: 68 // px the content rests at while refreshing
  });
  ptr.refresh();     // same as a completed pull; returns a Promise
  ptr.destroy();     // removes listeners
</script>
```

The region scrolls on its own; the pull only starts when it is scrolled to the top.

## Measured (static only)

Sizes from `bundle-size.mjs`:

| File | Raw | Minified | Gzip | Brotli |
| --- | --- | --- | --- | --- |
| `pull-to-refresh.js` | 4,798 B | 2,311 B | 1,041 B | 909 B |
| `pull-to-refresh.css` | 2,333 B | 1,953 B | 920 B | 787 B |

Also checked: both scripts pass `node --check`; every stylesheet and script link in `index.html` resolves inside this folder.

## Not measured or not done

- **No browser run yet.** Visual match to the screenshot, frame timing, CPU and network throttling, and behaviour on touch devices are unverified.
- **Original source missing.** The demo imports `HandPullRefresh` from `@/components/ui/hand-pull-refresh`, which was not available locally or in ReUI (free plan). The timings, spring feel, pull distances and rays here are reconstructed: distances borrow the defaults of the ui-vault `PullToRefresh`, and the rays are drawn from the reference screenshot. Compare against the original before shipping.
- **Original not bundled.** `original/demo-hand-pull-refresh.tsx` is the pasted React demo; its size was not measured because its dependencies are unknown.
- **Browser support not checked** for pointer capture and the `data-URI` background on older Safari. Treat as uncertain.
- **Tokens:** colours and fonts are hard-coded for this demo, not taken from a design-token set.
