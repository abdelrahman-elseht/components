# FlipCard (final, pure CSS, flips on tap)

A two-sided card that flips on tap or click (not on hover). It needs no client JavaScript, no GSAP and no hooks, so it works as a server component.

## Files
- `FlipCard.tsx`: the component. Server component, no `'use client'`.
- `FlipCard.module.css`: its styles (CSS modules). Keep it next to the .tsx.
- `preview.html`: a plain-HTML preview with two cards, one of them starting flipped. It uses the same CSS file, so the dark-mode rules do not apply in this preview.

## Props
`title` (required), `eyebrow`, `subtitle`, `description`, `image`, `imageAlt`, `features` (string[]), `href`, `ctaText`, `defaultFlipped`, plus any `div` props.

## Notes
- The state is a hidden checkbox. A tap on the card toggles it, and Space toggles it from the keyboard.
- The flip relies on `:has()`. Browsers without it (for example Firefox before 121) show the front face and do not flip.
- The `flipped` / `onFlippedChange` controlled props from the GSAP version are gone. Use `defaultFlipped` instead.
- Dark mode uses a `.dark` class on an ancestor.
- Not yet checked in a browser.
