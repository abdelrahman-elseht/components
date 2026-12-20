# Rolling number (final)

`rolling-number-trend.html` is the final version: a rolling number with a trend select (default, +1, 0, -1). Only the digits that change move, and an unchanged digit does not spin.

## Files
- `rolling-number-trend.html`: self-contained (no other files, no build). Open it in a browser.

## Notes
- Vanilla web components, no dependencies.
- Measured in the Haiku run as `rolling-number` (1x CPU, no network): 86 DOM nodes, 47 ms task time.
