# Animation inventory

Source: `../confirm-bottom-up/index.html` (4,973 lines). Line references below are source lines. “RM” means `prefers-reduced-motion: reduce`.

| ID | Where | Trigger | What moves; duration/easing | Technique | Source lines (CSS; JS) | RM behavior | Cost notes |
|---|---|---|---|---|---|---|---|
| A01 | All tappable controls | Pointer active | Scale to .98; 160ms cubic-bezier(.2,0,0,1) | CSS transition/:active | 13–20; n/a | Scale disabled | Transform only; shared selector. |
| A02 | Tactile buttons, FAQ | Hover / press | Hover filter; press scale .97, pressed shadow `--shadow-button-pressed`; 150ms press ease/filter, bg .2s | CSS :hover/:active/transition | 292–296, 1204–1232; n/a | Press transform suppressed; transition/filter remains | Filter and box-shadow state swap may repaint; shadow is not interpolated. |
| A03 | General buttons | Click | Jelly wobble `option-jelly`, `--jelly-ms`/`--jelly-ease` | CSS keyframes + delegated JS class; forced reflow to replay | 1137–1146; 4955–4969 | Click handler skips | One document click and animationend listener; synchronous `offsetWidth` per click. |
| A04 | Focusable controls | Keyboard focus | Accent outline / offset; no timed motion | CSS :focus-visible/:focus | 116, 148, 296, 394, 418–420, 466, 829, 991, 1186, 1254, 1260, 1689 | N/A | No animation; focus indication. |
| A05 | Service contact quick action | Load until added | Person icon bobs vertically, 1.8s ease-in-out infinite; click removes bob | CSS keyframes + JS class toggle | 409–415; 3680 | Bob animation disabled by shared rule at 1389–1391 | Infinite compositor transform. |
| A06 | FAQ question rows | Click open/close | Question transform/filter/bg; answer grid rows 0↔1 over .42s custom linear curve + .16s; FAQ band height and following sections translate over .42s | CSS transition/keyframe + JS measurements/classes | 292–319, 329–366; 4741–4815 | Transitions, pop and press disabled | Animates `grid-template-rows`, height, and layout; resize listener recalculates geometry. |
| A07 | FAQ row entrance | Open row | `faq-pop` opacity/transform, .57s custom linear spring | CSS keyframes + class/state | 329–366; 4756–4760 | Animation disabled | Transform/opacity; one-shot. |
| A08 | Catalog section expand | See more/less | Section/empty height grows; chevron ±4px, 450ms ease-out | JS class toggle + CSS animation; scrollIntoView optionally smooth | 770–816; 3258–3260, 3495–3505 | Chevron explicitly suppressed; scroll uses `auto` | Height causes layout; delayed scroll timer. |
| A09 | Category chips/select pill | Chip click / load | Selected pill tracks position/size; label width 0↔measured width, 900ms cubic-bezier(.65,0,.35,1); text ink clipping updated | JS geometry/class/inline style + CSS width transition; load event | 706–768, 1359; 3310–3372 | Label and scrollbar transitions disabled | Width triggers layout; chip positioning reads geometry; load listener. |
| A10 | Product/catalog switching | Category click | Old sections wipe/fade and new content appears; generated rows animate; wipe has per-frame rAF | JS DOM clone/class + rAF style updates | 808–816, 3390–3440; 3400–3449 | RM handling: wipe disabled (1794–1797); rows snap | Per-frame style writes and geometry reads; one rAF while wipe active. |
| A11 | Product card | Hover/focus/tap | Generic press scale; focus outline; image/card itself otherwise static | CSS state | 13–20, 829–837 | Press disabled | No continuous work. |
| A12 | Item window open/close | Product tap, close, Escape/backdrop | Card parts morph by translate/scale; overlay opacity; content fades in; open 380ms cubic-bezier(.23,1,.32,1), close 300ms | JS measurements + Web Animations API plus CSS transitions/class toggle | 995–1055; 4480–4632 | Morph and content animation removed; snap path | Per open/close geometry reads; WAAPI animations; transitionend + timer fallback; forced style/layout for snap. |
| A13 | Item photo carousel/dots | Swipe, drag, auto-advance | Spring translate between slides; active dot width/background transition 320ms; photos use same carousel engine | JS rAF spring + CSS dot transition | 1103–1105, 2701–2821; 3780–3810, 4900–4952 | Auto advance skipped; dot transition disabled; spring drag remains available | rAF only while moving; pointermove/window listeners during drag; observer and visibility listener. |
| A14 | Offers/profile carousels and service carousel | Swipe/drag, timer | Track translation spring; dots update; offers auto-step every 3s and resume 4s after interaction | JS rAF spring + interval/IO + CSS dot transition | 1103–1105, 2701–2821; 3780–3950, 4900–4952 | Auto-play disabled; manual gesture remains | rAF while animating; interval only in-view; IO per carousel, visibilitychange listener per autoplay. |
| A15 | Carousel drag/wheel | Pointer drag / wheel | Pointer-following spring; release settles to snap; wheel pauses auto-play | JS pointer/wheel handlers + rAF | 2737–2821, 3876–3918 | Manual interaction stays | Move handler passive; resize listener passive; wheel timeout per carousel. |
| A16 | Services flip cards | Tap/checkbox | 3D rotateY 180deg, 750ms cubic-bezier(.33,0,.2,1); face visibility swaps after 600ms; staggered content slides/fades and CTA fades after 260ms | CSS transitions/keyframes and checkbox state | 112–156 | Card/content transition disabled; CTA transition not included in RM selector | 3D transform; staggered opacity/transform; CSS `:has`. |
| A17 | Flip card CTA | Hover/focus | Arrow translates 4px over 300ms; CTA opacity in 450ms | CSS transitions | 146–153 | CTA motion may persist (RM rule omits CTA) | Transform/opacity; visibility delay. |
| A18 | Profile footer reveal | Scroll into view | Footer top/bottom opacity 0→1 and Y +48→0 over 1.1s; wordmark SVG translates 105% over 1.6s; block delays .1/.28s | IntersectionObserver toggles attribute; CSS transitions | 981–991; 3935–3941 | Footer styles show immediately under RM | Transform/opacity; observer per footer copy; observed copies not unobserved. |
| A19 | About paragraph highlight | Scroll through paragraph | Background-size 0→100% along view timeline; scroll range cover 15–55% | CSS scroll-driven animation/view-timeline | 1735–1753; n/a | Fully highlighted static | Browser compositor/browser scroll timeline; unsupported browsers show lit text. |
| A20 | Infinite update tape | Load, scroll in/out, tap, hover | Track translateX(0→−50%) linear 18.95s infinite; pause on offscreen, hover, 800ms tap hold | CSS keyframes; IO and pointer/timer JS | 1710–1727; 4833–4893 | Animation disabled; width returns auto | Infinite CSS compositor motion; IO observed tapes; resize listener passive with 150ms debounce; observer not disconnected. |
| A21 | Cart add flying item | Add to cart | Ghost flies from product button toward badge over 620ms cubic-bezier(.4,0,.2,1); dust particles fade/translate over 800ms | JS creates ghost/particles; CSS keyframes | 1761–1778; 3615–3643 | Ghost/dust hidden | DOM additions; per-particle animation and animationend listener. |
| A22 | Cart badge/count | Add/remove/item count change | Badge pop scale 1.35→1 over 320ms; numeric value rolls vertically .65s cubic-bezier(.16,1,.3,1) | CSS keyframe + custom element/rAF and CSS transition | 138–140, 1783–1785, 1920–1927; 1880–1988 | Rolling transition disabled; pop reduced by cart RM | rAF only while changing; IntersectionObserver per flow-number, disconnected on element disconnect. |
| A23 | Cart empty state | Cart becomes empty | Fade and Y +8→0, 360ms ease-out after 60ms | CSS keyframes/class | 1789–1797; 3991–4005 | Disabled | One-shot opacity/transform. |
| A24 | Cart item deletion | Remove item | Row opacity/translate and staged dust particles; item block removal transition ~600–800ms | CSS transition/keyframes + JS deferred removal on transitionend/timer | 1793–1797; 4300–4350 | Vanishing transition disabled; dust/fly hidden | Animates row layout/opacity/transform; fallback timers; per-item end listeners. |
| A25 | Quantity stepper / price | Plus/minus click | Quantity and price update; flow-number digits roll .65s | JS value update + flow-number motion | 1920–1927; 3607–3608, 3530–3540 | Rolling motion disabled | DOM/value writes; rAF only while number rolls. |
| A26 | Cart tabs/page navigation | Tab click/swipe | Page track slides; nav indicator/bar animates between tab geometry using rAF; cart badge transfers position | JS class/style + rAF; geometry measurement | 2680–2690, 3700–3718; 3710–3950 | RM treatment in tab/nav code; CSS transitions suppressed where declared | rAF loops only during transition; layout reads at endpoints; resize fit listener. |
| A27 | Cart segments / details | Segment click / expand | Select segment pill moves; details height 0↔measured over 900ms cubic-bezier(.65,0,.35,1) | JS inline transition + class/style + transitionend | 4380–4400; 4377–4395 | No explicit reduced-motion branch found | Height causes layout; resize/load placement. |
| A28 | Scrollbar thumb | Scroll page | Thumb opacity/visibility appears while scrolling, hides after 900ms; CSS opacity 300ms | Passive scroll event + class/timer; CSS transition | 1315; 4430–4438 | Transition disabled with chip/thumb RM rule | Passive scroll listener per page; no frame loop. |
| A29 | Profile and catalog preloader | Initial page load | Counter digits roll; letters rise; rule expands; four panels slide out after 5.6s; hide at 7.5s | CSS keyframes and delayed animations | 1424–1561 | No explicit RM override found in preloader block | Animates transforms; panel dimensions are static; 7.5s animation sequence. |
| A30 | Order receipt | Receipt shown | Overlay fade 200ms; paper rises 1.4s; stamp pops after 1.65s; controls fade after 2.2s | CSS keyframes + JS generated receipt/timer | 1577–1705; 4250–4296 | Overlay/paper/stamp/actions snap to final state | Transform/opacity; countdown interval (1s) only after stamp or 2.5s fallback; timers cleared on completion. |
| A31 | Vodafone Cash / Wi-Fi dialog | Quick action or payment CTA | Same morphing dialog as item window; copy button text changes to “Copied” for 1.6s | Shared WAAPI/CSS morph; JS text/timer | 1020–1055, 1254–1283; 4634–4738 | Morph snap under shared RM CSS; copy feedback is immediate text | Same morph costs; text timer. |
| A32 | Wi-Fi form to QR | Valid form submit | Card flips 180deg over 750ms; face visibility swaps after 600ms; QR populated asynchronously | CSS 3D transition + JS class toggle/QR generation | 1265–1283; 4706–4735 | Flip transition disabled | QR generation and lazy script load; flip is compositor transform. |
| A33 | Toasts / copy feedback | Copy action / button completion | Label changes to “Copied” / temporary text, restored at 1.6s; no motion | JS text/timer | 4639–4650; 4646–4649 | N/A | Timer per button, cleared before restart. |
| A34 | Icon tap feedback | See more/edit click | Chevron 450ms; edit icon wiggle 600ms; generic delegated click replay | CSS keyframes + JS class toggle/reflow | 800–803, 1387–1391; 3479–3505 | Explicitly disabled | Forced `getBoundingClientRect()` to restart; one document click handler; one-shot animationend listener. |
| A35 | FAQ focus/key navigation | Arrow/Home/End | Focus moves among questions; no motion itself | JS keydown/focus; focus outline CSS | 296, 4741–4815 | N/A | Event handler only on keydown. |
| A36 | Skeleton/loading | Image loading | No animated skeleton/loading shimmer found; images use lazy loading/async decode beneath preloader | Native loading/decode; preloader is A29 | 3123, 3151; 4826–4830 | See A29 | Image decode promises; one load listener. |

## Animation loops and scroll/resize listeners

| Source | Work | Passive? | Idle/offscreen behavior |
|---|---|---|---|
| 1902–1904 | `flow-number` digit interpolation rAF | N/A | Starts only on value change; stops at completion; IO pauses/reconciles offscreen. |
| 2737–2740 | Carousel spring rAF | N/A | Starts only while moving; canceled on halt/drag takeover; offscreen does not cancel an in-progress spring. |
| 3427–3430 | Category wipe rAF | N/A | Runs only during wipe; canceled on replacement/cleanup; not visibility-gated. |
| 3786–3798 | Carousel slide spring rAF | N/A | Runs only during slide; canceled when interrupted; can continue offscreen. |
| 3825–3863 | Bottom-nav indicator rAF | N/A | Runs only while indicator moves; no idle loop. |
| 4544–4553 | Dialog morph Web Animations API | N/A | One-shot per open/close; not a persistent rAF loop. |
| 4793 | FAQ `requestAnimationFrame` callback | N/A | Single callback after layout, not a loop. |
| 4438 | Page `scroll` → `showThumb` | Yes | Fires on scroll only; one listener per page node. |
| 4798 | `window.resize` → FAQ `layout` | No option specified | Fires on resize; recalculates geometry, one listener. |
| 4889–4892 | `window.resize` → debounced tape rebuild | Yes | Debounced 150ms; only rebuilds after resize. |
| 2821 | `window.resize` → carousel measure/paint | Yes | Fires on resize; snaps/paints current index. |
| 3675 | `window.resize` → fit | No option specified | Recalculates viewport fitting on resize. |
| 3940 | IntersectionObserver footer reveal | N/A | Callback on intersection changes; observer per footer copy and never disconnected. |
| 4867–4874 | IntersectionObserver tape pause | N/A | Callback on intersection changes; shared observer, never disconnected. |
| 4928–4932 | IntersectionObserver carousel autoplay | N/A | Interval runs only in view; observers per autoplay carousel, never disconnected. |
| 1943–1987 | IntersectionObserver flow-number | N/A | Drives visible number updates; component unobserves on disconnect. |

`navigator.vibrate`/haptics: no reference or call exists in this source. No `pointerdown` haptic handler exists. Pointer handlers are used for carousel drag and tape pause only (A15, A20). No `select-pill` animation is compositor-only: its measured label width is transitioned.

## Top 10 visual-preserving optimization opportunities (ranked by expected gain)

1. Avoid animating FAQ band `height`, answer `grid-template-rows`, and downstream layout shifts; preserve the same final positions with a measured transform/clip strategy. (A06)
2. Replace chip label `width` transition with a transform/clip reveal using the already measured label width. (A09)
3. Reduce cart deletion DOM particle count and batch particle creation/removal; preserve the dust trajectory with fewer elements. (A21, A24)
4. Avoid repeated geometry reads interleaved with style writes in category wipes and select-pill positioning; measure once before writes. (A09, A10)
5. Share autoplay visibility/visibilitychange infrastructure across carousels rather than one observer and document listener per carousel. (A14)
6. Unobserve footer reveal targets after their reveal completes when replay is not required; current reveal replays and retains observers. (A18)
7. Use a single delegated scroll listener for the scrollbar thumb if multiple page nodes can coexist; currently one listener per page node. (A28)
8. Avoid the `offsetWidth` forced reflow for jelly replay by restarting with Web Animations API or a restartable animation strategy. (A03)
9. Debounce/coalesce resize geometry work across FAQ, carousel, fit, and tape handlers into one scheduled measurement pass. (A09, A13, A26, A30)
10. Pause active carousel spring rAF when its carousel becomes offscreen and resume at its settled target; auto-play is already visibility-gated. (A13–A15)

## Effects requiring JavaScript

Dialog origin/size measurement and card-to-window morph orchestration; carousel spring, one-item snapping, drag/wheel gesture handling, dots, and autoplay; dynamic select-pill geometry and ink clipping; category wipes and generated product/cart content; flow-number digit values and rAF progression; add/remove cart ghosts, dust, badge movement, and deferred deletion; bottom-nav indicator geometry and cart badge transfer; footer/tape/carousel/flow-number visibility observation and pause/reveal state; receipt countdown and generated actions; form validation, QR generation, and temporary copied-label feedback. CSS alone cannot reproduce these state-dependent measurements, content changes, timers, or event-driven behaviors.
