# Static gaps

Compared ground truth `..\confirm-bottom-up\index.html` against candidate `..\confirm-bottom-up-v4\final\index.html`, `src/app.css`, and `src/app.js`, using candidate README and both animation inventories as cross references. No browser, install, network, or runtime checks used.

| Point | Ground-truth lines | Candidate lines | Difference | Severity |
|---|---|---|---|---|

**No unintentional static gaps found.** Readable candidate data, content order, selectors, animation timings/easing, and interaction handlers match the source on reviewed points. Confirmed matching sample: FAQ resize uses 32px payment gap in both (truth 4769–4790; candidate app.js 2500–2521); animation README rows A01–A36 report preservation. “No gaps” means no statically demonstrated divergence; raster derivative appearance and runtime parity require visual/runtime evidence.

## Intentional candidate additions (excluded from gaps)

- Item-window per-item option/details data and option price display.
- Cart on-site Table number card, persistence and validation.
- On-site receipt Table row.
- Receipt “Sent” / “Not sent” stamp wording.
- Responsive AVIF/WebP `<picture>` markup and derivative images.
- Local font files/font declarations (candidate README notes Open Sans 600 still Google-hosted).
- Shared autoplay `IntersectionObserver` and `visibilitychange` listener infrastructure.
