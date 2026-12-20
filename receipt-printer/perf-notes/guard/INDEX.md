# guard

Automatic checks that every change to a profile-page build (default `confirm-bottom-up-v4/final-next`) must pass before it is accepted. Every rule comes from a real breakage; the "why" printed with a failure says which.

Not here: the full 69-point prototype parity run (`../parity/`), benchmarks (`../bench/`).

| File | What it does |
| --- | --- |
| `lint.mjs` | Static rules: no inline base64 images, Brotli size budgets, minified files equal a fresh build of `src/`, asset paths resolve, stylesheet blocks the page (no unstyled flash), only 3 font families, image size caps, SVG `<use>` targets exist, forbidden and required code patterns, raw font-size/colour counts may not grow, ground-truth file unchanged. |
| `smoke.mjs` | UI test in Chromium at 390x844, driven by taps: CSS delayed 6 s (no unstyled page, tab bar drawn), then a 4x-slow-CPU flow: item window size and X, option scribble, rolling price digits, add-to-cart flight and badge, cart card, tab bar on every page and at the footer, receipt fit, receipt Cancel, 0 console errors and failed requests. Writes `report.json` and screenshots. |
| `baseline.json` | Budgets, allowed fonts, raw-value maxima, protected file hashes, and the forbidden/required code patterns with their reasons. Raise a budget only with the owner's OK. When a new bug is fixed, add a pattern or a smoke check for it. |
| `VERIFIER.md` | The brief for the verifier agent that runs after every implementer task. |

Run (TEMP/TMP on `E:/nextap-tmp`, never C:):

```
node lint.mjs [buildDir]
node smoke.mjs [buildDir] [evidenceDir]
```

Both exit 1 on any failure. Proven against the broken snapshot `E:/nextap-tmp/final-next-snapshot-1615`: lint fails 4 rule groups, smoke fails 6 checks.
