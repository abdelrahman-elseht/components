# FAQ (final)

A CSS-only React FAQ. It replaces the motion/react version. The open and close are CSS grid-row transitions and `linear()` springs, so the component needs no animation library.

## Files
- `faq-optimized.tsx`: the React component. Needs React 19.
- `faq.module.css`: its styles (CSS modules). Keep it next to the .tsx.
- `utils.ts`: a minimal `cn()` (joins class names). Swap it for your project's `cn` (clsx + tailwind-merge) if you have one, and change the import.
- `preview.html`: a built, self-contained page of the same component (Tailwind included). Open it in a browser.

## Notes
- The component uses Tailwind class names. Your project must build Tailwind for them to apply.
- Closed answers stay in the DOM (the trade-off for no JS on toggle). For long lists, consider `content-visibility: auto`.
