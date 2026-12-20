# Footer wordmark reveal (final)

CSS-only reveal for the footer wordmark. It replaces the GSAP version. The reveal replays each time the footer scrolls into view, and reduced-motion users see the content at once.

## Files
- `FooterWordmarkRise.tsx`: the React component. Needs React only (no GSAP).
- `FooterWordmarkRise.module.css`: its styles. Keep it next to the .tsx.
- `preview.html`: plain-HTML preview. Open it in a browser. It loads `FooterWordmarkRise.module.css` from this folder.

## Notes
- The inline reveal script must not be delayed. Behind Cloudflare Rocket Loader, add `data-cfasync="false"` to it.
- Browser results so far are from a Haiku run (footer 1x and 4x CPU, none/fast3g/slow3g): 0 long tasks at 1x, one at 4x. Those are directional, not final numbers.
