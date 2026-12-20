# Guest pager options

Three design options for the on-site "pager" request: the guest types the table number from the table stand, and Confirm sends a push to staff. Nothing is stored. Each option is one generalized design driven by `--primary` and `--secondary`, so it adapts to each business palette.

## Files

| File | Concept |
| --- | --- |
| `index.html` | Comparison page linking the three options. |
| `option-a.html` | **Receipt pager.** The table number is a printed field on the receipt that rises from the slot (same motion as the reference Confirm receipt). Sending, sent, rate-limited and failed appear as a status strip on the receipt; "sent" stamps the strip. |
| `option-b.html` | **Table tag.** A tent-style table chip sits in the cart header. Sent, rate-limited and failed slide up as a bottom sheet. Sent has a subtle pulse ring. Failed keeps the full order visible behind the sheet and shows a card with the table number for staff. |
| `option-c.html` | **Bell.** One large bell. Enter the table, then press and hold the bell for about 600 ms to ring (a quick tap shows a hint). Enter or Space rings at once. Sending swings the bell, sent rings and settles, failed shows a show-this-screen card. |

Each option file has a lab bar above the phone (not part of the design) with:
- Palette: Plum (`#490f24` / `#e7dac3`), Teal (`#0f3d3e` / `#e8dcc2`), Navy (`#1e2a78` / `#f2e6d8`).
- Language: EN / AR (sets `dir="rtl"`).
- Guest state: 1 Entry (with sub-states Empty, Focused, Invalid, Filled), 2 Sending, 3 Sent, 4 Rate limited, 5 Failed.

## How to open

Double-click any `.html` file, or open it from the browser's File > Open menu. No build step and no dependencies. Fonts load from Google Fonts when online; without network the page falls back to system sans-serif fonts. Arabic falls back to the system Arabic font if Noto Sans Arabic does not load.

## Implementation notes

- Palette: `body[data-palette]` sets `--primary` and `--secondary`. Every other colour is derived with `color-mix()`.
- Table input: `inputmode="numeric"`, `pattern="[0-9]{1,4}"`, `maxlength="4"`, non-digits stripped on input.
- Motion: transform and opacity only. Reduced motion shortens animations to 1 ms and turns off the looping ones.
- JavaScript is a small IIFE per file: language, palette, state switch, and a fake 1.4 s send that stands in for the staff push. Timers are cleared on manual state changes.
- Copy follows the brief (EN and AR). The invalid, failed title and sheet copy were written by me because the brief did not give them; please review them.
- Sample order: Flat white x 2 (6.50 EGP) and Croissant x 1 (2.75 EGP), in the same currency as the reference page.

## Not checked

- Not rendered or viewed in a browser. Layout, motion and the Arabic (RTL) layout are unverified visually.
- No 360px viewport check, no keyboard walk-through, no screen reader test, no axe or Lighthouse run.
- Colour contrast is not measured for the three palettes, especially muted text on the cream surface and the alert colour.
- The press-and-hold timing (600 ms) and the tap hint are untested on touch devices.
- Google Fonts links were not fetched, so the font rendering is unverified.
- The files were checked only by reading the source. No HTML validator was run.
- Nothing is connected to a real push, rate limit or staff system; the states are driven by the switcher.
