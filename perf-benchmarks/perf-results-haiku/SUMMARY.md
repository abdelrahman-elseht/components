# Browser benchmark summary (Haiku run)

Source: result JSON files in this folder, produced by `browser-bench.mjs` (plans in `../perf-plans-haiku/`).
Browser: Chrome (channel chrome) 158.0.8127.108. Viewport 412x860. Compression gzip. Cache cold. 5 measured runs + 1 warm-up per scenario. Medians shown. Timings in ms; transfer in bytes.
Click cells: handler / commit / frame ms. `null` handler/commit = the stepper was clicked with `input: mouse` (pointer events only, no handler timing).

## Footer (preview.html), normal motion

File: `footer-preview.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 13.5 | 52 | 4696 | 67 | 0 | 48.6 | 1.5 | 19.6 | - |
| 4x | none | 46.6 | 176 | 4696 | 67 | 1 | 223.9 | 8.5 | 105 | - |
| 1x | fast3g | 373.6 | 388 | 4696 | 67 | 0 | 52.7 | 1.6 | 18.6 | - |
| 4x | fast3g | 478.3 | 484 | 4696 | 67 | 1 | 214 | 7.4 | 91.3 | - |
| 1x | slow3g | 937 | 960 | 4696 | 67 | 0 | 46.1 | 1.6 | 18.6 | - |
| 4x | slow3g | 1028.4 | 1052 | 4696 | 67 | 1 | 249 | 8.5 | 104.8 | - |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- reveal before scroll: 0
- scroll to bottom: 1101
- reveal after scroll: 3
- scroll to top: 0
- reveal after leaving: 0

Run health: scenario errors 0, console errors 0, failed checks 0.

## Footer (preview.html), reduced motion ON

File: `footer-preview-reduced-motion.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 11.9 | 44 | 4696 | 67 | 0 | 37.1 | 1.1 | 18.3 | - |
| 4x | none | 47.9 | 172 | 4696 | 67 | 1 | 185.9 | 7.1 | 102 | - |
| 1x | fast3g | 372.2 | 388 | 4696 | 67 | 0 | 37.6 | 1.3 | 18.2 | - |
| 4x | fast3g | 472.9 | 488 | 4696 | 67 | 1 | 165.6 | 6.7 | 87.8 | - |
| 1x | slow3g | 909.9 | 940 | 4696 | 67 | 0 | 36.5 | 1.3 | 17.5 | - |
| 4x | slow3g | 1021.3 | 1048 | 4696 | 67 | 1 | 174 | 6.5 | 92.6 | - |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- reveal before scroll: 0
- scroll to bottom: 1101
- reveal after scroll: 0
- scroll to top: 0
- reveal after leaving: 0

Run health: scenario errors 0, console errors 0, failed checks 0.

## number-flow-examples.html (main), normal motion

File: `number-flow-examples.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 58.3 | 80 | 6184 | 847 | 0 | 115.3 | 17.4 | 29.9 | cart plus: handler 0.5 / commit 0.5 / frame 19.1<br>cart minus: handler 0.3 / commit 0.3 / frame 24.1<br>stepper up: handler n/a / commit n/a / frame 28.9 |
| 4x | none | 349.6 | 364 | 6184 | 847 | 1 | 573.5 | 99.3 | 180.8 | cart plus: handler 2.7 / commit 2.7 / frame 24.2<br>cart minus: handler 2.8 / commit 2.8 / frame 29.1<br>stepper up: handler n/a / commit n/a / frame 46.8 |
| 1x | fast3g | 240.9 | 220 | 6184 | 847 | 0 | 113.7 | 16.9 | 30.3 | cart plus: handler 0.5 / commit 0.5 / frame 20.3<br>cart minus: handler 0.4 / commit 0.4 / frame 27.6<br>stepper up: handler n/a / commit n/a / frame 29.4 |
| 4x | fast3g | 463.4 | 484 | 6184 | 847 | 1 | 503 | 83.4 | 150 | cart plus: handler 2.4 / commit 2.5 / frame 23.8<br>cart minus: handler 2.1 / commit 2.1 / frame 24.9<br>stepper up: handler n/a / commit n/a / frame 46.6 |
| 1x | slow3g | 572.7 | 512 | 6184 | 847 | 0 | 117.2 | 17.1 | 30.9 | cart plus: handler 0.4 / commit 0.4 / frame 21.2<br>cart minus: handler 0.4 / commit 0.4 / frame 28.1<br>stepper up: handler n/a / commit n/a / frame 29.2 |
| 4x | slow3g | 774.5 | 596 | 6184 | 847 | 2 | 538.1 | 86.7 | 155.8 | cart plus: handler 2 / commit 2.1 / frame 28.3<br>cart minus: handler 2.2 / commit 2.3 / frame 22.9<br>stepper up: handler n/a / commit n/a / frame 48.6 |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- total after plus: "30"
- total after minus: "15"
- input after stepper up: "1"

Run health: scenario errors 0, console errors 0, failed checks 0.

## number-flow-examples.html (main), reduced motion ON

File: `number-flow-examples-reduced-motion.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 57.7 | 76 | 6184 | 847 | 0 | 101.9 | 17.6 | 29.5 | cart plus: handler 0.5 / commit 0.5 / frame 19.9<br>cart minus: handler 0.5 / commit 0.5 / frame 10.2<br>stepper up: handler n/a / commit n/a / frame 29.2 |
| 4x | none | 328.8 | 356 | 6184 | 847 | 1 | 540.7 | 98.2 | 171.5 | cart plus: handler 3.1 / commit 3.1 / frame 24.4<br>cart minus: handler 2.3 / commit 2.3 / frame 10.9<br>stepper up: handler n/a / commit n/a / frame 19.9 |
| 1x | fast3g | 242.3 | 216 | 6184 | 847 | 0 | 102.4 | 16.9 | 30.9 | cart plus: handler 0.4 / commit 0.4 / frame 15.9<br>cart minus: handler 0.4 / commit 0.4 / frame 8.1<br>stepper up: handler n/a / commit n/a / frame 29.7 |
| 4x | fast3g | 485.9 | 492 | 6184 | 847 | 1 | 498 | 86.2 | 155.1 | cart plus: handler 2.8 / commit 2.8 / frame 25.6<br>cart minus: handler 2.2 / commit 2.2 / frame 13.4<br>stepper up: handler n/a / commit n/a / frame 47.8 |
| 1x | slow3g | 572.5 | 524 | 6184 | 847 | 0 | 104.1 | 16.9 | 30.1 | cart plus: handler 0.5 / commit 0.5 / frame 19.9<br>cart minus: handler 0.4 / commit 0.4 / frame 4.3<br>stepper up: handler n/a / commit n/a / frame 29.9 |
| 4x | slow3g | 754.3 | 588 | 6184 | 847 | 2 | 482.1 | 82.4 | 153.2 | cart plus: handler 2 / commit 2 / frame 9.3<br>cart minus: handler 2.1 / commit 2.3 / frame 12.1<br>stepper up: handler n/a / commit n/a / frame 47.5 |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- total after plus: "30"
- total after minus: "15"
- input after stepper up: "1"

Run health: scenario errors 0, console errors 0, failed checks 0.

## number-flow-examples-optimized.html

File: `number-flow-examples-optimized.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 53.8 | 76 | 6612 | 605 | 0 | 103.2 | 16.6 | 26.8 | cart plus: handler 0.4 / commit 0.4 / frame 17.3<br>cart minus: handler 0.4 / commit 0.4 / frame 26.6<br>stepper up: handler n/a / commit n/a / frame 29.2 |
| 4x | none | 265 | 288 | 6612 | 605 | 1 | 476.6 | 80.6 | 134.4 | cart plus: handler 2 / commit 2 / frame 8.5<br>cart minus: handler 2 / commit 2 / frame 29.5<br>stepper up: handler n/a / commit n/a / frame 47.3 |
| 1x | fast3g | 227.4 | 208 | 6612 | 605 | 0 | 104.8 | 15.9 | 27 | cart plus: handler 0.4 / commit 0.4 / frame 23.6<br>cart minus: handler 0.4 / commit 0.4 / frame 23.8<br>stepper up: handler n/a / commit n/a / frame 29.6 |
| 4x | fast3g | 435.1 | 452 | 6612 | 605 | 1 | 492.7 | 80.2 | 134.9 | cart plus: handler 2.3 / commit 2.4 / frame 10.1<br>cart minus: handler 2 / commit 2 / frame 22.4<br>stepper up: handler n/a / commit n/a / frame 48.9 |
| 1x | slow3g | 562.8 | 524 | 6612 | 605 | 0 | 107.7 | 16.2 | 26.7 | cart plus: handler 0.4 / commit 0.4 / frame 18.3<br>cart minus: handler 0.5 / commit 0.5 / frame 27.5<br>stepper up: handler n/a / commit n/a / frame 29.5 |
| 4x | slow3g | 735.1 | 588 | 6612 | 605 | 2 | 549.7 | 85.5 | 139.4 | cart plus: handler 3 / commit 3 / frame 10.5<br>cart minus: handler 2.2 / commit 2.2 / frame 20.8<br>stepper up: handler n/a / commit n/a / frame 22.6 |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- total after plus: "30"
- total after minus: "15"
- input after stepper up: "1"

Run health: scenario errors 0, console errors 0, failed checks 0.

## number-flow-examples-lite.html

File: `number-flow-examples-lite.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 50.9 | 68 | 6614 | 148 | 0 | 96.3 | 15.6 | 24.7 | cart plus: handler 0.3 / commit 0.3 / frame 19<br>cart minus: handler 0 / commit 0.1 / frame 25.5<br>stepper up: handler n/a / commit n/a / frame 28.9 |
| 4x | none | 245 | 268 | 6614 | 148 | 1 | 441.2 | 76.1 | 127.8 | cart plus: handler 1.3 / commit 1.3 / frame 10.4<br>cart minus: handler 0.2 / commit 0.4 / frame 22.9<br>stepper up: handler n/a / commit n/a / frame 49.9 |
| 1x | fast3g | 225.3 | 212 | 6614 | 148 | 0 | 92.6 | 14.7 | 24.5 | cart plus: handler 0.3 / commit 0.3 / frame 18.2<br>cart minus: handler 0.2 / commit 0.2 / frame 22.4<br>stepper up: handler n/a / commit n/a / frame 29.4 |
| 4x | fast3g | 412.6 | 324 | 6614 | 148 | 2 | 426.1 | 72.6 | 120.7 | cart plus: handler 1.3 / commit 1.3 / frame 8<br>cart minus: handler 0.4 / commit 0.4 / frame 21.5<br>stepper up: handler n/a / commit n/a / frame 47.6 |
| 1x | slow3g | 556.6 | 484 | 6614 | 148 | 0 | 93.5 | 15 | 24.5 | cart plus: handler 0.3 / commit 0.3 / frame 18.6<br>cart minus: handler 0 / commit 0 / frame 23<br>stepper up: handler n/a / commit n/a / frame 29.4 |
| 4x | slow3g | 693 | 524 | 6614 | 148 | 1 | 415.3 | 70 | 118.7 | cart plus: handler 1.2 / commit 1.4 / frame 5.8<br>cart minus: handler 0.3 / commit 0.3 / frame 21.1<br>stepper up: handler n/a / commit n/a / frame 45.5 |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- total after plus: "4.5"
- total after minus: "2.25"
- input after stepper up: "1"

Run health: scenario errors 0, console errors 0, failed checks 0.

## rolling-number.html

File: `rolling-number.json`

| CPU | Network | Load | FCP | Transfer | DOM | Long tasks | Task | Script | Layout | Click timings |
|---|---|---|---|---|---|---|---|---|---|---|
| 1x | none | 29 | 44 | 2064 | 86 | 0 | 47.4 | 11 | 9.1 | shuffle: handler 0.3 / commit 0.3 / frame 24.2 |
| 4x | none | 130.9 | 172 | 2064 | 86 | 1 | 209.2 | 51.4 | 43.1 | shuffle: handler 1.9 / commit 1.9 / frame 8.9 |
| 1x | fast3g | 198.5 | 212 | 2064 | 86 | 0 | 47.5 | 11.1 | 9.1 | shuffle: handler 0.4 / commit 0.5 / frame 17.2 |
| 4x | fast3g | 298 | 324 | 2064 | 86 | 1 | 210.9 | 50.6 | 42.4 | shuffle: handler 2 / commit 2.2 / frame 10.2 |
| 1x | slow3g | 477.1 | 496 | 2064 | 86 | 0 | 47.2 | 11.2 | 9.1 | shuffle: handler 0.4 / commit 0.4 / frame 20.9 |
| 4x | slow3g | 560.3 | 592 | 2064 | 86 | 1 | 195.6 | 50.6 | 40.2 | shuffle: handler 1.6 / commit 1.6 / frame 13 |

Eval values (from the first scenario, 1x none; the JSON holds all scenarios):

- counter value after shuffle: "3988.31", "7992.26", "8633.23", "3501.70", "2751.30"

Run health: scenario errors 0, console errors 0, failed checks 0.

## Notes

- Footer: reveal count is 0 before scroll, 3 after scrolling to the bottom (normal motion), 0 after scrolling back to top. The markup has 4 `data-reveal` elements; which one stays hidden at the bottom was not checked.
- Footer reduced motion: the reveal script exits early, so `data-in` is never set and the count stays 0 in every scenario (expected for the reduced-motion path).
- Cart totals: main and optimized pages go 15 -> 30 -> 15; lite page goes 2.25 -> 4.5 -> 2.25 (its unit price is 2.25). Stepper input goes 0 -> 1.
- Synthetic click on `.step` buttons would not fire (they listen for `pointerdown`), so the stepper uses mouse input.
- Rolling number: eval values are the random values written by the shuffle click, so they differ per run by design.
