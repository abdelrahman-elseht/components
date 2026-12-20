// Responsive photo sources for the catalog, item sheet, and cart. Static home photos are in index.html.
const prototypePhotos = {
  "cat-breakfast": {"ratio":0.75,"main":{"avif":"img/a510c0ef392642e8.avif 395w, img/798ee1db35548089.avif 790w, img/010d0d1f63908b10.avif 960w","webp":"img/f3979469af439e5e.webp 395w, img/ba5f6a84f80062ac.webp 790w, img/73f7c073589550f2.webp 960w","fallback":"img/c2c43f5dcf15d8ab.jpg"},"chip":{"avif":"img/9d9dc16a43efb177.avif 49w, img/3ca75d0a5d038ffe.avif 98w, img/b99c079369969967.avif 146w","webp":"img/651c4393112e33a9.webp 49w, img/7a2389897e49b0c6.webp 98w, img/0015e903b26a8014.webp 146w","fallback":"img/17d248cca3957325.jpg"},"background":{"fallback":"url(\"img/258e81b0d40f5aed.jpg\")","imageSet":"image-set(url(\"img/4bc40712b2589a22.avif\") type(\"image/avif\") 1x, url(\"img/b7ba005304949a11.avif\") type(\"image/avif\") 2x, url(\"img/b7582bd109b930a0.avif\") type(\"image/avif\") 3x, url(\"img/8c8cfeb9ea7805f7.webp\") type(\"image/webp\") 1x, url(\"img/8cbd6132551a3861.webp\") type(\"image/webp\") 2x, url(\"img/2bdd234b4d43e31a.webp\") type(\"image/webp\") 3x)"}},
  "cat-coffee": {"ratio":0.75,"main":{"avif":"img/d693d0682544f406.avif 395w, img/f71c129322d493c4.avif 790w, img/04359257106d2a9d.avif 960w","webp":"img/871842dd18536b67.webp 395w, img/ac180e0eccb9bc6f.webp 790w, img/03131f4140e67678.webp 960w","fallback":"img/b7adca98a17ba783.jpg"},"chip":{"avif":"img/c7a667cf7fe9565e.avif 49w, img/5c79b5364d061c27.avif 98w, img/1de2a6412009f72d.avif 146w","webp":"img/d6dd23bd4f5f7ab0.webp 49w, img/0afa63c18a8ed786.webp 98w, img/aa042eda4d3a3f86.webp 146w","fallback":"img/894bb264717adf24.jpg"},"background":{"fallback":"url(\"img/25856c68e377d3f2.jpg\")","imageSet":"image-set(url(\"img/3e61a9abc9ad090b.avif\") type(\"image/avif\") 1x, url(\"img/07b823fa1f4f3cc5.avif\") type(\"image/avif\") 2x, url(\"img/2c3380f151469422.avif\") type(\"image/avif\") 3x, url(\"img/0d5d22a6a59d556c.webp\") type(\"image/webp\") 1x, url(\"img/d1a1d92c43499d3c.webp\") type(\"image/webp\") 2x, url(\"img/0a49913badd5e477.webp\") type(\"image/webp\") 3x)"}},
  "cat-cold": {"ratio":0.75,"main":{"avif":"img/7fe15631e4ce2e07.avif 395w, img/3a4bc2c7e3a04815.avif 790w, img/6cb0947ff76eba05.avif 960w","webp":"img/51c80fe70ed2ac9e.webp 395w, img/828ddd3f398ed491.webp 790w, img/d3522913fc3f687e.webp 960w","fallback":"img/405cc20ad954fc22.jpg"},"chip":{"avif":"img/030449abed51f5a2.avif 49w, img/ec1e54035fd244d4.avif 98w, img/8ed83bd9f2aa4b88.avif 146w","webp":"img/68bd51e84272b9e7.webp 49w, img/663cdfd0bd85bdcc.webp 98w, img/a19e8cc88b729d38.webp 146w","fallback":"img/0fe1350336b81f03.jpg"},"background":{"fallback":"url(\"img/93e697905ffa7245.jpg\")","imageSet":"image-set(url(\"img/8b0a35fda93e123f.avif\") type(\"image/avif\") 1x, url(\"img/2c95b7bbec4f0d7a.avif\") type(\"image/avif\") 2x, url(\"img/d7320be231bfaf09.avif\") type(\"image/avif\") 3x, url(\"img/c5965f3cc6e6bf6e.webp\") type(\"image/webp\") 1x, url(\"img/97066a48e32ace70.webp\") type(\"image/webp\") 2x, url(\"img/d77440550f63b04b.webp\") type(\"image/webp\") 3x)"}},
  "coffee": {"ratio":1.3333333333333333,"main":{"avif":"img/71e4c6761401cce0.avif 395w, img/da2e3fa4cc26af39.avif 790w, img/696aeaafe92e7f5f.avif 1185w","webp":"img/88ef1a63f65128fd.webp 395w, img/6c1c29d8a8cb3247.webp 790w, img/216f3f57f14e2043.webp 1185w","fallback":"img/13f391c9058b3010.jpg"},"background":{"fallback":"url(\"img/c2bd5de940fcd3d1.jpg\")","imageSet":"image-set(url(\"img/682492fedd8b0e17.avif\") type(\"image/avif\") 1x, url(\"img/7b85acd7312fbbc6.avif\") type(\"image/avif\") 2x, url(\"img/6fddab24c7183497.avif\") type(\"image/avif\") 3x, url(\"img/e14185456b521473.webp\") type(\"image/webp\") 1x, url(\"img/01d21b8d6ea801fb.webp\") type(\"image/webp\") 2x, url(\"img/f49da0026aef5639.webp\") type(\"image/webp\") 3x)"}},
  "cover": {"ratio":1.3333333333333333,"main":{"avif":"img/5448a7edb2133759.avif 430w, img/7136705313fdfb95.avif 860w, img/201b7ce613827e5b.avif 1280w","webp":"img/d35dba2f1740ab88.webp 430w, img/6ddbff0fa4811904.webp 860w, img/81c8aaffb17190d1.webp 1280w","fallback":"img/13af93c2f7debc57.jpg"},"background":{"fallback":"url(\"img/78437fc783749fb4.jpg\")","imageSet":"image-set(url(\"img/625b0cfaa2f0a264.avif\") type(\"image/avif\") 1x, url(\"img/924a2655c1545658.avif\") type(\"image/avif\") 2x, url(\"img/aefca99f289deda6.avif\") type(\"image/avif\") 3x, url(\"img/adc531cd006a013a.webp\") type(\"image/webp\") 1x, url(\"img/4ea0a2301b103726.webp\") type(\"image/webp\") 2x, url(\"img/6512639207efde43.webp\") type(\"image/webp\") 3x)"}},
  "flat-white": {"ratio":1.3333333333333333,"main":{"avif":"img/5fb31e9a4915ec66.avif 395w, img/06a1baa5c1cca52e.avif 790w, img/934918244f66398f.avif 1185w","webp":"img/cde4735922eb5649.webp 395w, img/add1209bc9e77849.webp 790w, img/c7eb82c2e5cc9776.webp 1185w","fallback":"img/a978a89a85c60d13.jpg"},"background":{"fallback":"url(\"img/b86b0387d7e3a148.jpg\")","imageSet":"image-set(url(\"img/76446670f24af75f.avif\") type(\"image/avif\") 1x, url(\"img/49d1986ee908b0b1.avif\") type(\"image/avif\") 2x, url(\"img/1ebe9518f64242bd.avif\") type(\"image/avif\") 3x, url(\"img/92ca3acebba42044.webp\") type(\"image/webp\") 1x, url(\"img/2495440046896e44.webp\") type(\"image/webp\") 2x, url(\"img/2f1d7a8f2bcf8895.webp\") type(\"image/webp\") 3x)"}},
  "offer-1": {"ratio":0.75,"main":{"avif":"img/8fba86b54981aa83.avif 395w, img/53b0a1f248680426.avif 790w, img/c8ac6558ca68dfe2.avif 960w","webp":"img/9261f2de9444c3ff.webp 395w, img/14367d2f978d29ab.webp 790w, img/e35720f6e94335a1.webp 960w","fallback":"img/1e520b6028c215f5.jpg"},"chip":{"avif":"img/6d1399113fc97ea0.avif 49w, img/3bb6024daed082a1.avif 98w, img/57517e55acb0f02d.avif 146w","webp":"img/fdce05a6aa5ff83f.webp 49w, img/6ecd512b87d349c7.webp 98w, img/dd207c19e2b935d2.webp 146w","fallback":"img/210bed3d8555e56a.jpg"},"background":{"fallback":"url(\"img/adf4875665ae19cf.jpg\")","imageSet":"image-set(url(\"img/d3bea077d0c24f8c.avif\") type(\"image/avif\") 1x, url(\"img/5b47c1e906e235ca.avif\") type(\"image/avif\") 2x, url(\"img/73d978fd06a6abf6.avif\") type(\"image/avif\") 3x, url(\"img/ab54a02b4233e87f.webp\") type(\"image/webp\") 1x, url(\"img/e68024b9e9c37439.webp\") type(\"image/webp\") 2x, url(\"img/77af1e42092e4c42.webp\") type(\"image/webp\") 3x)"}},
  "offer-2": {"ratio":0.75,"main":{"avif":"img/86d9abce401fa06f.avif 392w, img/99bd0c689ca0d658.avif 783w, img/94d5058f8910f222.avif 960w","webp":"img/fbf3a7b4ab869432.webp 392w, img/6243a7ede2181172.webp 783w, img/510ac2d78c4aed80.webp 960w","fallback":"img/7db71fb92b78a3bf.jpg"},"chip":{"avif":"img/29a481cfc162d8a2.avif 49w, img/d39d440a6c036775.avif 98w, img/e235bc2de15d5f81.avif 146w","webp":"img/2663f1f56531d3b1.webp 49w, img/4010dc40819fe99d.webp 98w, img/65aeb5b8c4b5d3b5.webp 146w","fallback":"img/7ea254e54f50caf9.jpg"},"background":{"fallback":"url(\"img/4f0695d187015fd1.jpg\")","imageSet":"image-set(url(\"img/f50d687325d3f6e1.avif\") type(\"image/avif\") 1x, url(\"img/21d00d63e18d88c5.avif\") type(\"image/avif\") 2x, url(\"img/4f22ab2e3d335875.avif\") type(\"image/avif\") 3x, url(\"img/2eab2d83fb4cfa1a.webp\") type(\"image/webp\") 1x, url(\"img/794531f7519a864b.webp\") type(\"image/webp\") 2x, url(\"img/9d3b0202e3a7c8e5.webp\") type(\"image/webp\") 3x)"}},
  "pour-over": {"ratio":1.3333333333333333,"main":{"avif":"img/6978412ce7eea697.avif 395w, img/e787cf5761bbd6ae.avif 790w, img/0e52701b44cf27d1.avif 1185w","webp":"img/0db0ed40d0de859e.webp 395w, img/aabbb365104a240c.webp 790w, img/31ffd5bbbb79b4b7.webp 1185w","fallback":"img/02fe72c1a89f7b46.jpg"},"background":{"fallback":"url(\"img/db052eac0bf325c8.jpg\")","imageSet":"image-set(url(\"img/7b63b79762bf523d.avif\") type(\"image/avif\") 1x, url(\"img/601716f784fc4e5f.avif\") type(\"image/avif\") 2x, url(\"img/6905f7f8bbc8ebce.avif\") type(\"image/avif\") 3x, url(\"img/a2597baf8b8d35c2.webp\") type(\"image/webp\") 1x, url(\"img/5cf24e24ffe9b719.webp\") type(\"image/webp\") 2x, url(\"img/94953ebe7b356c36.webp\") type(\"image/webp\") 3x)"}},
};

function photoPicture(id, { width, height, attributes = "", variant = "main", loading = "lazy" }) {
  const photo = prototypePhotos[id];
  const { avif, webp, fallback } = photo[variant];
  // An object-fit: cover crop can need extra source width for a landscape image in a tall box.
  const sourceWidth = Math.max(width, height * photo.ratio);
  const sizes = "(max-width: 500px) " + Number((sourceWidth / 390 * 100).toFixed(4)) + "vw, " + Number(sourceWidth.toFixed(4)) + "px";
  return `<picture class="responsive-photo"><source type="image/avif" srcset="${avif}" sizes="${sizes}"><source type="image/webp" srcset="${webp}" sizes="${sizes}"><img ${attributes} src="${fallback}" alt="" width="${width}" height="${height}" loading="${loading}" decoding="async"></picture>`;
}


/* Original inline script 1; block scope preserves independent script bindings. */
(()=>{

  /* SelectPill: one sliding pill for every "pick one" row (cart segments, catalog categories).
     It moves on the navbar's timing: it squeezes as it starts, travels (its width follows the target),
     then settles with a small overshoot. Each item's text and icon get a white copy, clipped to the part
     of the pill that covers it, so the colour changes as soon as the pill touches an item. */
  window.SelectPill = (() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp01 = v => Math.min(1, Math.max(0, v));
    const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const easeOutBack = t => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    // default box of an item: its own position and size inside the track
    const ownBox = (item) => ({ left: item.offsetLeft, width: item.offsetWidth });

    // track: a positioned container; items: its selectable children, in order.
    // pillBox(item): where the pill sits for an item (read live, so it follows layout changes);
    // inkHost(item): the element that gets the white copy; inkHTML(item): the copy's content;
    // inkBox(item, ink): where that copy sits, used to clip it to the pill
    function create(track, items, opts) {
      const {
        inkClass, radius, active = 0,
        pillBox = ownBox,
        inkHost = (item) => item,
        inkHTML = (item) => item.innerHTML,
        inkBox = (item) => ownBox(item),
      } = opts;

      const pill = document.createElement('span');
      pill.className = 'select-pill';
      pill.style.borderRadius = `${radius}px`;
      pill.setAttribute('aria-hidden', 'true');
      track.prepend(pill);

      const inks = items.map((item) => {
        const ink = document.createElement('span');
        ink.className = inkClass;
        ink.setAttribute('aria-hidden', 'true');
        ink.innerHTML = inkHTML(item);
        inkHost(item).appendChild(ink);
        return ink;
      });

      let index = active;
      let cur = { l: 0, w: 0 };     // the pill's resting box (before the squeeze)
      let anim = null;

      const updateInk = (left, width) => {
        const right = left + width;
        items.forEach((item, i) => {
          const b = inkBox(item, inks[i]);
          const a = Math.max(left, b.left) - b.left;
          const z = Math.min(right, b.left + b.width) - b.left;
          inks[i].style.clipPath = z <= a ? 'inset(0px 0px 0px 100%)' : `inset(0px ${b.width - z}px 0px ${a}px)`;
        });
      };

      // l, w: the resting box; s: squeeze around its centre
      const paint = (l, w, s) => {
        pill.style.left = `${l}px`;
        pill.style.width = `${w}px`;
        pill.style.transform = `scaleX(${s})`;
        updateInk(l + w * (1 - s) / 2, w * s);
      };

      const place = () => {
        const it = items[index], b = pillBox(it);
        pill.style.top = `${it.offsetTop}px`;
        pill.style.height = `${it.offsetHeight}px`;
        cur = { l: b.left, w: b.width };
        paint(cur.l, cur.w, 1);
      };

      const move = (to) => {
        if (to === index && !anim) return;
        index = to;
        if (anim) cancelAnimationFrame(anim);
        const from = { ...cur };
        const t0 = performance.now();
        const dur = reduce.matches ? 1 : 900;
        const frame = (t) => {
          const p = clamp01((t - t0) / dur);
          const e = easeInOut(p);
          const tgt = pillBox(items[to]);       // live: the target may still be moving (chips grow)
          cur = { l: from.l + (tgt.left - from.l) * e, w: from.w + (tgt.width - from.w) * e };
          const s = p < 0.2 ? 1 - 0.08 * easeOut(p / 0.2)
            : p < 0.7 ? 0.92
            : 0.92 + 0.08 * easeOutBack(clamp01((p - 0.7) / 0.3));
          paint(cur.l, cur.w, s);
          anim = p < 1 ? requestAnimationFrame(frame) : null;
        };
        anim = requestAnimationFrame(frame);
      };

      place();
      return { place, move, pill };
    }

    return { create };
  })();

})();


/* Original inline script 2; block scope preserves independent script bindings. */
(()=>{

// <flow-number> (NumberFlow, lite). Defined before the page scripts, so every number upgrades when it is created.
// value (attribute): changes animate. trend (attribute): "1" up, "-1" down, "0" digit order; default follows the change.
// Unchanged digits never move. format (property): Intl options, set once after the element is in the page.
// One element per digit: a reel whose text is 0..9 twice, one digit per line.
// Numbers that are off-screen only record the new value; they draw when they scroll in.
const FLOW_CSS = ':host{display:inline-flex;align-items:center;font-variant-numeric:tabular-nums;white-space:nowrap;contain:layout style;position:relative;top:var(--flow-drop,.11em)}'
  + '.slot{display:inline-block;height:1em;overflow:hidden}'
  + '.reel{display:block;white-space:pre;line-height:1em;transition:transform .65s cubic-bezier(.16,1,.3,1)}'
  + '.snap .reel{transition:none}'
  + '.w{display:inline-flex;align-items:flex-start}'
  + '.sym{display:inline-block;height:1em;line-height:1em}'
  + '@media (prefers-reduced-motion:reduce){.reel{transition:none}}';
const FLOW_SHEET = new CSSStyleSheet();
FLOW_SHEET.replaceSync(FLOW_CSS);
const FLOW_REEL = '0123456789'.repeat(2).split('').join('\n');

// roundingMode "trunc" is newer Intl. Older engines fall back to standard rounding.
const TRUNC_OK = (() => {
  try { return new Intl.NumberFormat('en', { roundingMode: 'trunc' }).resolvedOptions().roundingMode === 'trunc'; }
  catch (e) { return false; }
})();
function makeFormatter(opts) {
  const o = Object.assign({}, opts);
  if (o.roundingMode && !TRUNC_OK) delete o.roundingMode;
  return new Intl.NumberFormat('en-US', o);
}

// One observer for every number: off-screen numbers skip their draw until they scroll in.
const flowIO = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const el = e.target;
    el._vis = e.isIntersecting;
    if (el._vis && el._dirty) { el._dirty = false; el.draw(false); }
  }
}, { rootMargin: '150px 0px' });

class FlowNumber extends HTMLElement {
  static get observedAttributes() { return ['value', 'trend']; }

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [FLOW_SHEET];
    this.wrap = document.createElement('span');
    this.wrap.className = 'w'; // symbols and digits share one line box, so "$" centres with the digits
    root.appendChild(this.wrap);
    this._opts = {};
    this._fmt = makeFormatter({});
    this._text = '';
    this._vis = false;
    this._dirty = false;
    this.num = 0;
    this.drawn = false;
  }

  get format() { return this._opts; }
  set format(opts) {
    this._opts = opts || {};
    this._fmt = makeFormatter(this._opts);
    this._text = '';
    if (this.drawn) this.draw(false);
  }

  connectedCallback() {
    if (!this.drawn) {
      this.num = Number(this.getAttribute('value')) || 0;
      this.drawn = true;
      this.draw(false);
    }
    flowIO.observe(this);
  }

  disconnectedCallback() { flowIO.unobserve(this); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.drawn) return;
    if (name === 'value') {
      const prev = this.num;
      this.num = Number(newVal) || 0;
      if (this._vis) this.draw(true, this.num - prev);
      else this._dirty = true;
    } else if (name === 'trend') {
      if (this._vis) this.draw(false);
      else this._dirty = true;
    }
  }

  draw(animate, delta) {
    if (!this.isConnected) return;
    const text = this._fmt.format(this.num);
    if (text === this._text) return;
    this._text = text;
    if (this.getAttribute('aria-label') !== text) this.setAttribute('aria-label', text);

    const w = this.wrap;
    const chars = [...text];
    const fresh = new Set();

    // 1. Structure: rebuilt only when the number of characters changes.
    //    Digits stay aligned from the right; an existing digit keeps its reel position.
    if (w.children.length !== chars.length) {
      const oldPos = [];
      for (const s of w.children) { const r = s.firstChild; if (r && r._p !== undefined) oldPos.push(r._p); }
      let digitTotal = 0;
      for (const ch of chars) if (ch >= '0' && ch <= '9') digitTotal++;
      const frag = document.createDocumentFragment();
      let seen = 0;
      for (const ch of chars) {
        if (ch >= '0' && ch <= '9') {
          const oldIdx = oldPos.length - digitTotal + seen;
          const slot = document.createElement('span');
          slot.className = 'slot';
          const reel = document.createElement('span');
          reel.className = 'reel';
          reel.textContent = FLOW_REEL;
          reel._p = oldIdx >= 0 ? oldPos[oldIdx] : 0;
          slot.appendChild(reel);
          frag.appendChild(slot);
          fresh.add(reel);
          seen++;
        } else {
          const sym = document.createElement('span');
          sym.className = 'sym';
          sym.textContent = ch;
          frag.appendChild(sym);
        }
      }
      w.textContent = '';
      w.appendChild(frag);
    }

    // 2. Decide all writes first (no DOM writes in this loop).
    const trend = this.getAttribute('trend') || 'default';
    const snaps = []; // [reel, pos, ...]: same digit on another copy, or first placement
    const moves = []; // [reel, pos, ...]: animated
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const el = w.children[i];
      if (ch < '0' || ch > '9') {
        if (el.textContent !== ch) el.textContent = ch;
        continue;
      }
      const reel = el.firstChild;
      const b = ch.charCodeAt(0) - 48;
      const pos = reel._p;
      if (!animate) { snaps.push(reel, b); continue; }
      if (fresh.has(reel)) snaps.push(reel, pos);

      const a = pos % 10;
      let dir;
      if (trend === '1' || trend === '+1') dir = 1;
      else if (trend === '-1') dir = -1;
      else if (trend === '0') dir = b > a ? 1 : b < a ? -1 : 0;
      else dir = delta > 0 ? 1 : delta < 0 ? -1 : 0;
      if (dir === 0) continue;
      const n = dir > 0 ? (b - a + 10) % 10 : (a - b + 10) % 10;
      if (n === 0) continue; // unchanged digit stays still

      // Snap only if the move would leave copies 0-19 (same digit, so invisible).
      let start = pos;
      if (dir > 0 && pos + n > 19) start = pos - 10;
      else if (dir < 0 && pos - n < 0) start = pos + 10;
      if (start !== pos) snaps.push(reel, start);
      moves.push(reel, start + dir * n);
    }

    // 3. Apply. Snaps run with transitions off, then ONE reflow, then the animated moves.
    if (snaps.length) {
      w.classList.add('snap');
      for (let k = 0; k < snaps.length; k += 2) {
        snaps[k].style.transform = 'translateY(' + (-snaps[k + 1]) + 'em)';
        snaps[k]._p = snaps[k + 1];
      }
      void w.offsetHeight;
      w.classList.remove('snap');
    }
    for (let k = 0; k < moves.length; k += 2) {
      moves[k].style.transform = 'translateY(' + (-moves[k + 1]) + 'em)';
      moves[k]._p = moves[k + 1];
    }
  }
}
customElements.define('flow-number', FlowNumber);

})();


/* Original inline script 3; block scope preserves independent script bindings. */
(()=>{

  /* Swipe carousel with spring physics. Transform only, so the native scroll never fights it.
     A swipe moves exactly one item, however hard it is flicked; past an end the row stretches and springs back
     with a faint bounce. Auto moves use a gentler spring (no bounce, about 0.8 s). One animation loop, and only
     while something moves. Layout is read when a gesture starts, when the row is shown, and on resize. */
  window.makeCarousel = (el, hooks = {}) => {
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zoom = () => Number(document.querySelector('.app')?.dataset.scale) || 1;
    const SLOP = 6, STRETCH = 0.35, MIN_MOVE = 40, MIN_FLING = 400;
    let K = 240, C = 22;                                  // spring: stiffness, damping (set per move)
    let snaps = [0], maxPos = 0, x = 0, v = 0, target = 0, index = 0, raf = 0, last = 0;
    let drag = null, suppress = false, wheelT = 0, wheelStart = null;

    const measure = () => {
      const kids = el.children, n = kids.length;
      snaps = [0]; maxPos = 0;
      if (!n) return;
      const cs = getComputedStyle(el);
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const first = kids[0].offsetLeft, lastK = kids[n - 1];
      maxPos = Math.max(0, lastK.offsetLeft + lastK.offsetWidth - first - (el.clientWidth - pad));
      snaps = [];
      for (let i = 0; i < n; i++) snaps.push(Math.min(kids[i].offsetLeft - first, maxPos));
    };

    const paint = () => {
      const t = `translate3d(${-x}px,0,0)`;
      const kids = el.children;
      for (let i = 0; i < kids.length; i++) kids[i].style.transform = t;
    };
    const setIndex = (i) => { if (i !== index) { index = i; hooks.onChange && hooks.onChange(i); } };

    const frame = (now) => {
      const dt = Math.max(0, Math.min(1 / 30, (now - last) / 1000));
      last = now;
      v += (-K * (x - target) - C * v) * dt;
      x += v * dt;
      if (Math.abs(x - target) < 0.1 && Math.abs(v) < 0.1) { x = target; v = 0; paint(); raf = 0; return; }
      paint();
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const halt = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

    // move to item i: soft = the gentle auto spring
    const go = (i, soft = false) => {
      i = Math.max(0, Math.min(snaps.length - 1, i));
      target = snaps[i];
      setIndex(i);
      if (reduced()) { halt(); x = v = target; paint(); return; }
      K = soft ? 70 : 240; C = soft ? 17 : 22;
      run();
    };

    // one item from where the gesture began, at most; the release speed only decides whether it counts
    const stepFrom = (start, moved, speed) => {
      if (moved > MIN_MOVE || speed > MIN_FLING) return start + 1;
      if (moved < -MIN_MOVE || speed < -MIN_FLING) return start - 1;
      return start;
    };

    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        if (Math.abs(e.clientX - drag.sx) < SLOP) return;   // small moves are still taps
        drag.on = true; drag.sx = e.clientX; drag.sp = x;
        hooks.grab && hooks.grab();
      }
      let p = drag.sp - (e.clientX - drag.sx) / drag.z;
      if (p < 0) p *= STRETCH; else if (p > maxPos) p = maxPos + (p - maxPos) * STRETCH;
      const dt = Math.max(1, e.timeStamp - drag.lt);
      const now = -(e.clientX - drag.lx) / drag.z / dt * 1000;   // carousel px per second
      drag.v += (now - drag.v) * 0.5;
      drag.lx = e.clientX; drag.lt = e.timeStamp;
      x = p; paint();
    };

    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const d = drag; drag = null;
      if (!d.on) { run(); return; }                       // a tap: let any spring in progress carry on
      suppress = true;                                    // the click that ends a drag is not a tap
      v = d.v;
      const n = snaps.length;
      const t = Math.max(0, Math.min(n - 1, stepFrom(d.start, x - d.sp, v)));
      go(t);
      hooks.free && hooks.free();
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      measure();
      halt();
      suppress = false;
      drag = { id: e.pointerId, sx: e.clientX, lx: e.clientX, sp: x, lt: e.timeStamp, v: 0, on: false, z: zoom(), start: index };
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }, { passive: true });

    el.addEventListener('click', (e) => {
      if (suppress) { suppress = false; e.preventDefault(); e.stopPropagation(); }
    }, true);

    // trackpad or wheel: one sideways gesture is one item; it settles 120 ms after the wheel stops
    el.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;   // mostly vertical: the page scrolls
      if (wheelStart === null) wheelStart = index;
      halt(); v = 0;
      x = Math.min(maxPos, Math.max(0, x + e.deltaX / zoom()));
      paint();
      hooks.grab && hooks.grab();
      clearTimeout(wheelT);
      wheelT = setTimeout(() => {
        const start = wheelStart; wheelStart = null;
        go(stepFrom(start, x - snaps[start], 0));
        hooks.free && hooks.free();
      }, 120);
    }, { passive: true });

    window.addEventListener('resize', () => { measure(); x = target = snaps[index] || 0; paint(); }, { passive: true });

    return {
      measure,
      count: () => snaps.length,
      index: () => index,
      go,
      // back to the first item, for when the row is shown again
      reset() { halt(); x = v = target = 0; index = -1; setIndex(0); paint(); },
    };
  };

})();


/* Original inline script 4; block scope preserves independent script bindings. */
(()=>{

  /* =========================================================
     DATA — edit products, offers, categories and chips here
     ========================================================= */
  window.CURRENCY = 'EGP';
  const CURRENCY = window.CURRENCY;
  const PREVIEW_COUNT = 2;   // items shown per category before "SEE MORE"

  const PRODUCTS = [
    {
      id: 'cappuccino', section: 'coffee',
      name: 'House cappuccino',
      price: 4.75,
      desc: 'Double espresso · silky milk',
      longDesc: 'Double espresso with silky steamed milk and a soft layer of foam.',
      photo: 'cat-coffee',
    },
    {
      id: 'honey-oat-latte', section: 'coffee',
      name: 'Honey oat latte',
      price: 5.80,
      desc: 'Oat milk · wildflower honey',
      longDesc: 'Double espresso, oat milk, and wildflower honey. Smooth, softly sweet, and served hot or iced.',
      photo: 'cat-cold',
    },
    {
      id: 'flat-white', section: 'coffee',
      name: 'Northside Flat White',
      price: 5.50,
      desc: 'Double espresso, silky oat milk',
      longDesc: 'Double espresso with silky oat milk.',
      photo: 'flat-white',
    },
    {
      id: 'pour-over', section: 'coffee',
      name: 'Single-Origin Pour-over',
      price: 6.00,
      desc: 'Rotating beans, brewed to order',
      longDesc: 'Rotating single-origin beans, brewed to order.',
      photo: 'pour-over',
    },
    {
      id: 'iced-caramel-latte', section: 'cold',
      name: 'Iced caramel latte',
      price: 5.40,
      was: 6.75,
      desc: 'Espresso · milk · caramel',
      longDesc: 'Espresso over milk and caramel, poured over ice.',
      photo: 'offer-1',
    },
    {
      id: 'pistachio-cloud', section: 'cold',
      name: 'Pistachio cloud',
      price: 5.90,
      desc: 'Pistachio · rose · cold milk',
      longDesc: 'Pistachio and rose over cold milk, finished with a light cloud of foam.',
      photo: 'cat-cold',
    },
    {
      // PLACEHOLDER — not in the Figma file yet; replace with the real item
      id: 'cold-brew', section: 'cold',
      name: 'Cold brew',
      price: 4.50,
      desc: 'Placeholder item',
      longDesc: 'Placeholder description. Replace with the real item.',
      photo: 'cat-cold',
    },
    {
      // PLACEHOLDER — not in the Figma file yet; replace with the real item
      id: 'iced-matcha', section: 'cold',
      name: 'Iced matcha',
      price: 5.20,
      desc: 'Placeholder item',
      longDesc: 'Placeholder description. Replace with the real item.',
      photo: 'offer-1',
    },
    {
      id: 'butter-croissant', section: 'bakery',
      name: 'Butter croissant',
      price: 3.60,
      was: 4.50,
      desc: 'Baked in small batches',
      longDesc: 'Laminated in-house and baked in small batches every morning.',
      photo: 'offer-2',
    },
    {
      id: 'market-focaccia', section: 'bakery',
      name: 'Market focaccia',
      price: 8.50,
      desc: 'Vegetables · mozzarella',
      longDesc: 'Warm focaccia with seasonal vegetables and fresh mozzarella.',
      photo: 'cat-breakfast',
    },
    {
      id: 'cardamom-bun', section: 'bakery',
      name: 'Cardamom Morning Bun',
      price: 4.25,
      desc: 'Laminated in-house, every morning',
      longDesc: 'Laminated in-house, every morning.',
      photo: 'cover',
    },
    {
      id: 'avocado-toast', section: 'breakfast',
      name: 'Avocado toast',
      price: 9.00, was: 10.00, badge: 'sticker',
      desc: 'Sourdough · avocado · chili',
      longDesc: 'Toasted sourdough, smashed avocado, lime, and a little chili flake.',
      photo: 'cat-breakfast',
    },
    {
      id: 'halloumi-eggs', section: 'breakfast',
      name: 'Eggs and halloumi',
      price: 12.00, was: 16.00, badge: 'family',
      desc: 'Two eggs · grilled halloumi',
      longDesc: 'Two soft eggs with grilled halloumi and warm bread. Made for sharing.',
      photo: 'cover',
    },
    {
      id: 'ethiopia-beans', section: 'beans',
      name: 'Ethiopia Yirgacheffe',
      price: 18.00, was: 22.50, badge: 'limited',
      desc: 'Whole bean · floral · citrus',
      longDesc: '250 g of whole beans. Floral and citrus, roasted in small batches.',
      photo: 'coffee',
    },
    {
      id: 'house-blend', section: 'beans',
      name: 'House blend 500 g',
      price: 22.00, was: 30.00, badge: 'new',
      desc: 'Whole bean · chocolate · nut',
      longDesc: '500 g of our house blend. Chocolate and nut, good as espresso or as filter.',
      photo: 'coffee',
    },
    // combos: a set of items at one price. Tapping one opens the window with the combo's price before and after; no milk or temperature.
    {
      id: 'combo-breakfast-duo', section: 'combos', offer: true,
      name: 'Breakfast duo',
      price: 11.00, was: 13.75, badge: 'combo',
      desc: 'Avocado toast · cappuccino',
      longDesc: 'Avocado toast and a cappuccino, together for less. Includes Avocado toast, House cappuccino.',
      photo: 'offer-1',
    },
    {
      id: 'combo-family-box', section: 'combos', offer: true,
      name: 'Family box',
      price: 17.50, was: 21.85, badge: 'family',
      desc: 'Four items to share',
      longDesc: 'Four items to share. Includes Market focaccia, Butter croissant, Cardamom Morning Bun, Northside Flat White.',
      photo: 'cover',
    },
    {
      id: 'combo-beans-brew', section: 'combos', offer: true,
      name: 'Beans and brew',
      price: 19.20, was: 24.00, badge: 'combo',
      desc: 'Pour-over · Ethiopia beans',
      longDesc: 'A pour-over brew and 250 g of Ethiopia Yirgacheffe. Includes Single-Origin Pour-over, Ethiopia Yirgacheffe.',
      photo: 'pour-over',
    },
  ];

  // Categories with recommendation sections on the "All" view
  const SECTIONS = [
    { id: 'coffee', title: 'Recommended in Coffee' },
    { id: 'cold', title: 'Recommended in Cold drinks' },
    { id: 'bakery', title: 'Recommended in Bakery' },
    { id: 'breakfast', title: 'Recommended in Breakfast' },
    { id: 'beans', title: 'Recommended in Beans' },
    { id: 'combos', title: 'Combos' },
  ];

  const OFFERS = [
    {
      variant: 'glass',
      title: 'A little extra',
      price: '20.00 EGP',
      detail: 'Add a pastry to any latte, save 2.00 EGP',
      image: 'offer-1',
      cta: 'GET OFFER',
    },
    {
      variant: 'glass',
      title: 'A better morning',
      price: '8.00 EGP',
      items: ['flat-white', 'butter-croissant'],
      detail: 'Coffee and pastry',
      image: 'offer-2',
      cta: 'GET OFFER',
    },
    {
      variant: 'glass',
      title: 'Breakfast duo',
      price: '11.00 EGP',
      detail: 'Avocado toast and a cappuccino',
      image: 'offer-1',
      cta: 'GET OFFER',
      items: ['avocado-toast', 'cappuccino'],
      badge: 'combo',
    },
    {
      variant: 'glass',
      title: 'Sweet pair',
      price: '8.00 EGP',
      detail: 'Iced caramel latte and a cardamom bun',
      image: 'offer-2',
      cta: 'GET OFFER',
      items: ['iced-caramel-latte', 'cardamom-bun'],
    },
    {
      variant: 'glass',
      title: 'Family box',
      price: '17.50 EGP',
      detail: 'Four items to share',
      image: 'cover',
      cta: 'GET OFFER',
      items: ['market-focaccia', 'butter-croissant', 'cardamom-bun', 'flat-white'],
      badge: 'family',
    },
    {
      variant: 'glass',
      title: 'Beans and brew',
      price: '19.20 EGP',
      detail: 'Pour-over and Ethiopia beans',
      image: 'pour-over',
      cta: 'GET OFFER',
      items: ['pour-over', 'ethiopia-beans'],
      badge: 'limited',
    },
  ];

  // category: a SECTIONS id, or null for "All". Chips without products show the empty message.
  const CHIPS = [
    { label: 'All', image: 'cat-coffee', size: 44, category: null },
    { label: 'Cold drinks', image: 'cat-cold', size: 44, category: 'cold' },
    { label: 'Pastries', image: 'offer-2', size: 44, category: 'bakery' },
    { label: 'Breakfast', image: 'cat-breakfast', size: 44, category: 'breakfast' },
    { label: 'Beans', image: 'offer-1', size: 44, category: 'beans' },
    { label: 'Combos', image: 'offer-2', size: 44, category: 'combos' },
  ];

  const MILK_OPTIONS = [
    { id: 'oat', label: 'Oat milk' },
    { id: 'dairy', label: 'Dairy' },
    { id: 'almond', label: 'Almond' },
  ];
  const TEMP_OPTIONS = [
    { id: 'hot', label: 'Hot' },
    { id: 'iced', label: 'Iced' },
  ];

  const coffeeGroups = [
    { id: 'size', label: 'Size', type: 'single', required: true, options: [{ id: 'small', label: 'Small', price: 0, default: true }, { id: 'medium', label: 'Medium', price: 10 }, { id: 'large', label: 'Large', price: 18 }] },
    { id: 'milk', label: 'Milk', type: 'single', required: true, options: [{ id: 'full', label: 'Full cream', price: 0, default: true }, { id: 'skimmed', label: 'Skimmed', price: 0 }, { id: 'oat', label: 'Oat', price: 15 }, { id: 'almond', label: 'Almond', price: 15 }, { id: 'lactose-free', label: 'Lactose-free', price: 10 }] },
    { id: 'temperature', label: 'Temperature', type: 'single', required: false, options: [{ id: 'hot', label: 'Hot', price: 0, default: true }, { id: 'iced', label: 'Iced', price: 5 }] },
    { id: 'extras', label: 'Extras', type: 'multi', required: false, max: 3, options: [{ id: 'extra-shot', label: 'Extra shot', price: 12 }, { id: 'vanilla', label: 'Vanilla syrup', price: 8 }, { id: 'caramel', label: 'Caramel syrup', price: 8 }, { id: 'hazelnut', label: 'Hazelnut syrup', price: 8, soldOut: true }, { id: 'whipped-cream', label: 'Whipped cream', price: 6 }] },
  ];
  const foodGroups = [
    { id: 'warm', label: 'Warm it up', type: 'single', required: false, options: [{ id: 'no', label: 'No', price: 0, default: true }, { id: 'yes', label: 'Yes', price: 0 }] },
    { id: 'addons', label: 'Add-ons', type: 'multi', required: false, max: 2, options: [{ id: 'butter', label: 'Butter', price: 5 }, { id: 'jam', label: 'Jam', price: 5 }, { id: 'cheese', label: 'Cheese', price: 12 }] },
  ];
  const comboGroups = [
    { id: 'drink', label: 'Choose your drink', type: 'single', required: true, options: [{ id: 'latte', label: 'Latte', price: 0, default: true }, { id: 'cappuccino', label: 'Cappuccino', price: 0 }, { id: 'iced-latte', label: 'Iced latte', price: 5 }, { id: 'spanish-latte', label: 'Spanish latte', price: 10 }] },
    { id: 'pastry', label: 'Choose your pastry', type: 'single', required: true, options: [{ id: 'butter-croissant', label: 'Butter croissant', price: 0, default: true }, { id: 'pain-chocolat', label: 'Pain au chocolat', price: 6 }, { id: 'almond-croissant', label: 'Almond croissant', price: 12 }] },
    { id: 'large', label: 'Make it large', type: 'single', required: false, options: [{ id: 'no', label: 'No', price: 0, default: true }, { id: 'yes', label: 'Yes', price: 15 }] },
  ];
  PRODUCTS.forEach(p => {
    p.details = { tags: p.section === 'coffee' || p.section === 'cold' ? ['Contains caffeine'] : p.section === 'bakery' || p.section === 'breakfast' ? ['Made fresh daily'] : ['Small batch'], facts: [{ label: 'Ready in', value: p.section === 'coffee' || p.section === 'cold' ? '5 min' : '10 min' }, { label: 'Serving', value: '1 person' }] };
    p.optionGroups = p.section === 'coffee' || p.section === 'cold' ? coffeeGroups : p.offer ? comboGroups : foodGroups;
    if (p.offer) p.details.includes = p.longDesc.replace(/^.*?Includes\s*/i, '').replace(/\.$/, '').split(/,\s*/);
  });

  /* =========================================================
     COMPONENTS
     ========================================================= */
  const fmtPrice = (n) => `${n.toFixed(2)} ${CURRENCY}`;
  const priceHTML = (n) => `${n.toFixed(2)} <span class="cur">${CURRENCY}</span>`;
  // discount helpers: the sticker's percentage, and the round gold sticker itself
  const dealPct = (was, now) => Math.round((1 - now / was) * 100);
  const dealBadge = (was, now, cls = 'deal-badge') => `<span class="${cls}"><span>OFF</span><b>${dealPct(was, now)}%</b></span>`;
  const dealSave = (was, now) => `You save ${(was - now).toFixed(2)} ${CURRENCY}`;
  // the badge for a discounted card: the kinds are the ones picked on the badge page (sticker, family, limited, new, combo)
  const badgeHTML = (kind, was, now, offer = false) => {
    const pct = dealPct(was, now);
    if (kind === 'family') return `<span class="deal-kind b-family">FAMILY DEAL<b>${pct}% OFF</b></span>`;
    if (kind === 'limited') return '<span class="deal-kind b-limited">LIMITED</span>';
    if (kind === 'new') return `<span class="deal-kind b-new"><span class="n">NEW</span><span class="o">−${pct}%</span></span>`;
    if (kind === 'combo') return '<span class="deal-kind b-combo">COMBO</span>';
    return dealBadge(was, now, offer ? 'deal-badge offer-deal-badge' : 'deal-badge');
  };
  // a combo's old price is the sum of its items at their menu prices; a plain offer uses its own "was"
  const offerWas = (o) => o.items
    ? o.items.reduce((sum, id) => sum + PRODUCTS.find((p) => p.id === id).price, 0)
    : (o.was ? parseFloat(o.was) : null);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function offerCard(o, width = 355, height = 192) {
    const card = el('article', 'offer');
    const was = offerWas(o);
    // like a product card: tapping an offer opens its window (the same morphing item window)
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${o.title}, ${o.price}`);
    card.setAttribute('data-md-trigger', '');
    card.setAttribute('aria-controls', 'item-sheet');
    card.dataset.part = 'surface';
    card.addEventListener('click', () => openOffer(o));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
    card.innerHTML = `
      ${photoPicture(o.image, { width, height, attributes: 'class="offer-img" data-part="image"' })}
      <div class="glass"></div>
      ${was ? badgeHTML(o.badge, was, parseFloat(o.price), true) : ''}
      <div class="offer-body glass-variant${was ? ' is-deal' : ''}">
        <div class="offer-title-row">
          <p class="offer-title type-sb" data-part="title">${o.title}</p>
          ${was
            ? `<p class="deal-price"><s>${was.toFixed(2)}</s><b>${o.price.replace(" EGP", " <span class=\"cur\">EGP</span>")}</b></p>`
            : `<p class="offer-price">${o.price.replace(" EGP", " <span class=\"cur\">EGP</span>")}</p>`}
        </div>
        <div class="offer-detail-row">
          <p class="offer-detail">${o.detail}${was ? ` · <span class="deal-save">${dealSave(was, parseFloat(o.price))}</span>` : ''}</p>
          <button class="offer-cta" type="button">${o.cta}</button>
        </div>
      </div>`;
    return card;
  }

  function productCard(p) {
    const card = el('div', 'product');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${p.name}, ${fmtPrice(p.price)}`);
    // morphing dialog: this card is the trigger; its photo, name and box map onto the item window
    card.setAttribute('data-md-trigger', '');
    card.setAttribute('aria-controls', 'item-sheet');
    card.dataset.part = 'surface';
    card.innerHTML = `
      ${photoPicture(p.photo, { width: 358, height: 220, attributes: 'class="product-photo" data-part="image"' })}
      <div class="glass"></div>
      ${p.was ? badgeHTML(p.badge, p.was, p.price) : ''}
      <div class="product-info">
        <div class="product-head">
          <p class="product-name" data-part="title">${p.name}</p>
          ${p.was
            ? `<div class="deal-prices"><p class="product-price deal-now">${priceHTML(p.price)}</p><p class="deal-was">${p.was.toFixed(2)}</p></div>`
            : `<p class="product-price">${priceHTML(p.price)}</p>`}
        </div>
        <p class="product-desc">${p.desc}</p>
      </div>
      <button class="product-add" type="button" aria-label="Add ${p.name}">
        <img src="assets/icon-plus.svg" alt="" width="16" height="16" loading="lazy" decoding="async">
      </button>`;
    // the click fills the item window first; the morphing dialog then opens it from this card
    card.addEventListener('click', () => openSheet(p));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
    return card;
  }

  // One recommendation section: header with SEE MORE, then the category's items
  function sectionView(section) {
    const products = PRODUCTS.filter((p) => p.section === section.id);
    const block = el('section', 'section');
    block.innerHTML = `
      <div class="section-inner">
        <div class="section-head">
          <h2>${section.title}</h2>
          <button class="see-more" type="button" aria-expanded="false"><span class="see-more-label">SEE MORE</span><svg class="see-chev see-chev-down" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><svg class="see-chev see-chev-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
        </div>
      </div>`;
    const row = el('div', 'section-row');
    products.forEach((p) => {
      p.node = productCard(p);
      row.appendChild(p.node);
    });
    block.querySelector('.section-inner').appendChild(row);
    return { id: section.id, title: section.title, el: block, seeMore: block.querySelector('.see-more'), products };
  }

  /* =========================================================
     STATE + RENDER
     ========================================================= */
  const state = { category: null, query: '', expanded: {} };
  const sectionsEl = document.getElementById('sections');
  const emptyEl = document.getElementById('empty');
  const views = SECTIONS.map(sectionView);
  views.forEach((v) => sectionsEl.appendChild(v.el));
  sectionsEl.appendChild(document.getElementById('empty'));   // the empty message comes after the sections

  function matches(p) {
    const q = state.query;
    return !q || `${p.name} ${p.desc}`.toLowerCase().includes(q);
  }

  /* ---------- Animated show / hide ----------
     A block's height moves from one size to the next and its overflow is clipped while it moves,
     so sections and items slide in and out instead of popping. Same ease and time as the cart's details. */
  const HEIGHT_EASE = 'height 900ms cubic-bezier(0.65, 0, 0.35, 1)';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sizeTokens = new WeakMap();

  // the height the block has with its inline size cleared (its natural size for the current classes)
  function naturalHeight(node) {
    const t = node.style.transition, h = node.style.height;
    node.style.transition = 'none';
    node.style.height = '';
    const px = node.offsetHeight;
    node.style.height = h;
    node.style.transition = t;
    return px;
  }

  // animates the height from `from` to `to` (px), then runs done
  function sizeTo(node, from, to, done) {
    const token = {};
    sizeTokens.set(node, token);
    if (reduceMotion.matches) {
      node.style.height = '';
      if (done) done();
      return;
    }
    node.style.transition = 'none';
    node.style.height = `${from}px`;
    void node.offsetHeight;                 // commit the starting height
    node.style.transition = HEIGHT_EASE;
    node.style.height = `${to}px`;
    setTimeout(() => {
      if (sizeTokens.get(node) !== token) return;   // a newer move took over
      sizeTokens.delete(node);
      node.style.transition = '';
      node.style.height = '';
      if (done) done();
    }, 920);
  }

  // stops any height move in progress and leaves the block at its plain size
  function settle(node) {
    sizeTokens.delete(node);
    node.style.transition = '';
    node.style.height = '';
  }

  function setLabel(v, isOpen, count) {
    v.seeMore.querySelector('.see-more-label').textContent = isOpen ? 'SEE LESS' : 'SEE MORE';
    v.seeMore.setAttribute('aria-expanded', String(isOpen));
    v.seeMore.hidden = count <= PREVIEW_COUNT;   // nothing more to reveal
  }

  // first two items only, unless the category is expanded
  function setItems(v, visible, isOpen) {
    v.products.forEach((p) => {
      const index = visible.indexOf(p);
      p.node.hidden = index === -1 || (!isOpen && index >= PREVIEW_COUNT);
    });
  }

  const emptyP = emptyEl.querySelector('p');

  // SEE MORE / SEE LESS. The section moves from its current height at once, so a new click always
  // takes over from wherever it is. Opening shows the rest of the items straight away; closing hides them when it has shrunk.
  function expandSection(v) {
    const open = !!state.expanded[v.id];
    const visible = v.products.filter(matches);
    setLabel(v, open, visible.length);
    const from = v.el.offsetHeight;
    v.el.classList.add('is-expanded');
    if (open) {
      setItems(v, visible, true);
      sizeTo(v.el, from, naturalHeight(v.el));
      return;
    }
    v.el.classList.remove('is-expanded');   // the collapsed height is the fixed one from the CSS
    const to = naturalHeight(v.el);
    v.el.classList.add('is-expanded');      // the rows keep their wrapped layout while it closes
    sizeTo(v.el, from, to, () => {
      v.el.classList.remove('is-expanded');
      setItems(v, visible, false);
    });
  }

  // instant update (chips, search); the wipe and SEE MORE handle their own motion
  function render() {
    let shown = 0;
    views.forEach((v) => {
      const inCategory = state.category === null || state.category === v.id;
      const visible = v.products.filter(matches);
      const isOpen = !!state.expanded[v.id];
      const willShow = inCategory && visible.length > 0;
      if (willShow) shown += 1;
      settle(v.el);
      v.el.hidden = !willShow;
      v.el.classList.toggle('is-expanded', isOpen);
      setLabel(v, isOpen, visible.length);
      setItems(v, visible, isOpen);
    });

    const showEmpty = shown === 0;
    if (showEmpty) {
      const chip = CHIPS.find((c) => c.category === state.category);
      emptyP.textContent = state.category
        ? `No items in ${chip ? chip.label : 'this category'} yet.`
        : 'Nothing matches your search.';
    }
    settle(emptyEl);
    emptyEl.hidden = !showEmpty;
  }

  /* ---------- Offers ---------- */
  const offersEl = document.getElementById('offers');
  OFFERS.forEach((o) => offersEl.appendChild(offerCard(o)));
  document.getElementById('home-offers').append(...OFFERS.map((o) => offerCard(o, 323, 226)));
  document.getElementById('offers-count').textContent = `${OFFERS.length} AVAILABLE`;

  /* ---------- Category chips ---------- */
  const chipsEl = document.getElementById('chips');
  const chipButtons = CHIPS.map((c, i) => {
    const chip = el('button', 'chip');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(c.category === null));
    chip.innerHTML = `${photoPicture(c.image, { width: c.size, height: c.size, attributes: 'class="chip-photo"', variant: 'chip' })}<span class="chip-label"><span class="chip-text">${c.label}</span></span>`;
    chip.addEventListener('click', () => chooseChip(i));
    chipsEl.appendChild(chip);
    return chip;
  });

  // the label of a chip opens (its width grows to the text) only while the chip is selected
  function setLabelOpen(chip, open, instant) {
    const label = chip.querySelector('.chip-label');
    const full = label.querySelector('.chip-text').offsetWidth;
    if (instant) label.style.transition = 'none';
    label.style.width = open ? `${full}px` : '0px';
    if (instant) { void label.offsetWidth; label.style.transition = ''; }
  }

  // the pill covers the photo's right edge and the label; it starts under the photo, so no sliver shows at its left
  const photoOf = (chip) => chip.querySelector('.chip-photo');
  let chipIndex = 0;
  let motionDir = 1;
  const chipPill = SelectPill.create(chipsEl, chipButtons, {
    inkClass: 'chip-ink',
    radius: 22,
    active: 0,
    pillBox: (chip) => {
      const p = photoOf(chip);
      return { left: chip.offsetLeft + p.offsetLeft, width: chip.offsetWidth - p.offsetLeft };
    },
    inkHost: (chip) => chip.querySelector('.chip-label'),
    inkHTML: (chip) => chip.querySelector('.chip-text').outerHTML,
    inkBox: (chip, ink) => {
      const p = photoOf(chip);
      return { left: chip.offsetLeft + p.offsetLeft + p.offsetWidth, width: ink.offsetWidth };
    },
  });
  const refreshChips = () => {
    chipButtons.forEach((b, j) => setLabelOpen(b, j === chipIndex, true));
    chipPill.place();
  };
  chipButtons.forEach((b, j) => setLabelOpen(b, j === 0, true));
  chipPill.place();
  window.addEventListener('load', refreshChips);
  if (document.fonts) document.fonts.ready.then(refreshChips);

  function chooseChip(i) {
    motionDir = i >= chipIndex ? 1 : -1;   // the direction the lists slide in (or stagger in from)
    chipIndex = i;
    state.category = CHIPS[i].category;
    chipButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    chipButtons.forEach((b, j) => setLabelOpen(b, j === i));
    chipPill.move(i);
    keepChipVisible(chipButtons[i]);
    wipe();
  }

  // Category change: the new list comes down from the top and pushes the old one down.
  // The two lists sit one above the other, so nothing overlaps and no space is left empty.
  // The box that holds them moves from the old height to the new one with the navbar's ease.
  // A click on another category mid-way finishes the move quickly first, so nothing jumps.
  const wrapEl = document.getElementById('sections-wrap');
  let shownCat = null;     // the category the list currently shows
  let wipeRef = null;      // the push in progress: { snap, oldH, newH, oldCat, e, raf }
  const wipeEase = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);   // the navbar's ease

  // e: 0 = the old list is in place, 1 = the new list is in place.
  // The lists slide sideways like tabs: forward moves them to the left, back moves them to the right.
  function paintWipe(w, e) {
    wrapEl.style.overflow = 'hidden';
    wrapEl.style.height = `${w.oldH + (w.newH - w.oldH) * e}px`;
    const W = wrapEl.clientWidth;
    sectionsEl.style.transform = `translateX(${(1 - e) * w.dir * W}px)`;   // the new list, coming in from the side
    w.snap.style.transform = `translateX(${-e * w.dir * W}px)`;           // the old list, pushed out
  }

  // ends the push where it is: the new list is shown in full, in the normal flow
  function finishWipe() {
    if (!wipeRef) return;
    cancelAnimationFrame(wipeRef.raf);
    wipeRef.snap.remove();
    sectionsEl.style.transform = '';
    wrapEl.style.height = '';
    wrapEl.style.overflow = '';
    wipeRef = null;
  }

  // moves the push from where it is to `to` (0 = old list, 1 = new list), taking `span` ms for a full move
  function runWipe(to, span, onEnd) {
    const w = wipeRef;
    cancelAnimationFrame(w.raf);
    const from = w.e;
    const t0 = performance.now();
    const dur = Math.max(0.01, Math.abs(to - from)) * span;   // a shorter way takes less time
    const frame = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      w.e = from + (to - from) * wipeEase(p);
      paintWipe(w, w.e);
      if (p < 1) w.raf = requestAnimationFrame(frame);
      else onEnd();
    };
    w.raf = requestAnimationFrame(frame);
  }

  // pushes the list on screen out, and renders the category in state.category in its place
  function startWipe() {
    const oldH = sectionsEl.offsetHeight;
    const snap = sectionsEl.cloneNode(true);
    snap.removeAttribute('id');
    snap.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));   // the frozen copy has no ids
    snap.className = 'wipe-old';
    snap.setAttribute('aria-hidden', 'true');
    snap.inert = true;
    snap.style.height = `${oldH}px`;
    wrapEl.appendChild(snap);
    const oldCat = shownCat;
    render();
    shownCat = state.category;
    const newH = sectionsEl.offsetHeight;
    wipeRef = { snap, oldH, newH, oldCat, e: 0, raf: null, dir: motionDir };
    paintWipe(wipeRef, 0);
    runWipe(1, 900, finishWipe);
  }

  // called after the chip has set state.category
  function wipe() {
    const newCat = state.category;
    if (reduceMotion.matches) { finishWipe(); render(); shownCat = newCat; return; }
    if (!wipeRef && newCat === shownCat) return;
    if (wipeRef && newCat === wipeRef.oldCat) {
      // back to the category the push started from: it runs in reverse from where it stands
      runWipe(0, 900, () => { render(); shownCat = newCat; finishWipe(); });
      return;
    }
    if (wipeRef) {
      // another category mid-way: finish this move quickly, then start the new one
      runWipe(1, 300, () => { finishWipe(); startWipe(); });
      return;
    }
    startWipe();
  }
  // scroll the chip row (smoothly) only when the chosen chip is cut off at an edge
  function keepChipVisible(chip) {
    const left = chip.offsetLeft, right = left + chip.offsetWidth;
    const view = chipsEl.scrollLeft, width = chipsEl.clientWidth;
    const behavior = reduceMotion.matches ? 'auto' : 'smooth';
    if (left < view + 16) chipsEl.scrollTo({ left: Math.max(0, left - 16), behavior });
    else if (right > view + width - 16) chipsEl.scrollTo({ left: right - width + 16, behavior });
  }

  /* ---------- tap feedback: replays a CSS animation once on the element (no timers, no library) ---------- */
  function playOnce(node) {
    if (!node) return;
    node.classList.remove('is-play');
    node.getBoundingClientRect();          // restart the animation
    node.classList.add('is-play');
    node.addEventListener('animationend', () => node.classList.remove('is-play'), { once: true });
  }
  // Edit in the cart wiggles its pencil on tap
  document.addEventListener('click', (e) => {
    const act = e.target.closest?.('.cart-act');
    if (act && act.querySelector('.ico-edit')) playOnce(act.querySelector('.ico-edit'));
  });

  /* ---------- SEE MORE / SEE LESS ---------- */
  views.forEach((v) => {
    v.seeMore.addEventListener('click', () => {
      state.expanded[v.id] = !state.expanded[v.id];
      clearTimeout(v.scrollTimer);
      expandSection(v);
      playOnce(v.seeMore.querySelector(state.expanded[v.id] ? '.see-chev-up' : '.see-chev-down'));
      // after SEE LESS has closed, bring the section into view only if it ended up above the screen
      if (!state.expanded[v.id]) {
        v.scrollTimer = setTimeout(() => {
          if (v.el.getBoundingClientRect().top < 0) v.el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }, 950);
      }
    });
  });

  /* ---------- Search ---------- */
  document.getElementById('search').addEventListener('input', (e) => {
    state.query = e.target.value.trim().toLowerCase();
    render(false);
  });

  render(false);

  /* =========================================================
     ITEM WINDOW
     ========================================================= */
  const NF_MONEY = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  const totalEl = document.getElementById('sheet-total');
  totalEl.format = NF_MONEY;
  const photoTrack = document.getElementById('photo-track');
  const photoDots = document.getElementById('photo-dots');
  const sheetName = document.getElementById('sheet-name');
  const sheetDesc = document.getElementById('sheet-desc');
  const sheetPrice = document.getElementById('sheet-price');
  const qtyEl = document.getElementById('qty');
  const addCartBtn = document.getElementById('add-cart');
  const optionGroupsEl = document.getElementById('option-groups');
  const sheetDetails = document.getElementById('sheet-details');
  let current = null;
  let sheetState = { qty: 1, selections: {} };
  let addTimer = null;

  const selectedOptions = () => (current?.optionGroups || []).flatMap(g => g.options.filter(o => (sheetState.selections[g.id] || []).includes(o.id)).map(o => ({ ...o, group: g.label })));
  const deltaOf = () => selectedOptions().reduce((sum, o) => sum + o.price, 0);
  const renderOptionGroups = () => {
    optionGroupsEl.innerHTML = '';
    (current.optionGroups || []).forEach(group => {
      const selected = sheetState.selections[group.id] || [];
      const section = el('section', 'option-group');
      const instruction = group.type === 'multi' ? `Choose up to ${group.max}` : group.required ? 'Required' : 'Optional';
      section.innerHTML = `<p class="group-label">${group.label}<span>${instruction}</span></p><div class="options" role="${group.type === 'multi' ? 'group' : 'radiogroup'}" aria-label="${group.label}"></div>`;
      const choices = section.querySelector('.options');
      group.options.forEach((opt, index) => {
        const isSelected = selected.includes(opt.id);
        const button = el('button', `option${isSelected ? ' is-jelly' : ''}`);
        button.type = 'button';
        button.disabled = !!opt.soldOut || (group.type === 'multi' && !isSelected && selected.length >= group.max);
        button.setAttribute('role', group.type === 'multi' ? 'checkbox' : 'radio');
        button.setAttribute(group.type === 'multi' ? 'aria-checked' : 'aria-checked', String(isSelected));
        button.innerHTML = `${opt.label}${opt.price ? ` <span>+${opt.price} EGP</span>` : ''}${opt.soldOut ? ' <span>Sold out</span>' : ''}`;
        button.addEventListener('click', () => {
          const picked = [...(sheetState.selections[group.id] || [])];
          if (group.type === 'single') sheetState.selections[group.id] = [opt.id];
          else if (picked.includes(opt.id)) sheetState.selections[group.id] = picked.filter(id => id !== opt.id);
          else if (picked.length < group.max) sheetState.selections[group.id] = [...picked, opt.id];
          renderOptionGroups(); updatePrice();
          const active = [...optionGroupsEl.querySelectorAll('.option')].find(b => b.textContent.startsWith(opt.label));
          if (active) active.classList.add('is-jelly');
        });
        button.addEventListener('keydown', e => {
          if (group.type !== 'single' || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
          e.preventDefault();
          const enabled = [...choices.querySelectorAll('.option:not(:disabled)')];
          const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
          enabled[(enabled.indexOf(button) + step + enabled.length) % enabled.length].focus();
        });
        choices.appendChild(button);
      });
      optionGroupsEl.appendChild(section);
    });
  };
  function updatePrice() {
    qtyEl.setAttribute('value', String(sheetState.qty));
    const wasTotal = document.getElementById('sheet-total-was');
    const delta = deltaOf();
    wasTotal.hidden = !current.was;
    wasTotal.textContent = current.was ? (Math.round((current.was + delta) * sheetState.qty * 100) / 100).toFixed(2) : '';
    totalEl.setAttribute('value', String(Math.round((current.price + delta) * sheetState.qty * 100) / 100));
  }
  function openSheet(p) {
    current = p;
    sheetState = { qty: 1, selections: {} };
    (p.optionGroups || []).forEach(g => {
      const defaults = g.options.filter(o => o.default).map(o => o.id);
      sheetState.selections[g.id] = defaults.length ? defaults : g.type === 'single' && g.required ? [g.options.find(o => !o.soldOut)?.id].filter(Boolean) : [];
    });
    photoTrack.innerHTML = '';
    [0, 1, 2].forEach(i => {
      const slide = el('div', 'photo-slide');
      slide.innerHTML = photoPicture(p.photo, { width: 326, height: 163, loading: i === 0 ? 'eager' : 'lazy' });
      photoTrack.appendChild(slide);
    });
    if (window.sheetCarousel) window.sheetCarousel.reset();
    photoDots.innerHTML = '';
    [0, 1, 2].forEach(i => photoDots.appendChild(el('span', 'dot' + (i === 0 ? ' is-active' : ''))));
    sheetName.textContent = p.name;
    sheetDesc.textContent = p.longDesc;
    sheetDetails.innerHTML = `${(p.details?.tags || []).map(t => `<span class="sheet-tag">${t}</span>`).join('')}${(p.details?.facts || []).map(f => `<div class="sheet-fact"><strong>${f.label}</strong>: ${f.value}</div>`).join('')}${p.details?.includes?.length ? `<div class="sheet-includes"><strong>Includes</strong>: ${p.details.includes.join(', ')}</div>` : ''}`;
    if ((p.details?.tags || []).length) sheetDetails.firstElementChild.classList.add('sheet-tags');
    renderOptionGroups();
    sheetPrice.innerHTML = p.was ? `<s class="sheet-was">${p.was.toFixed(2)}</s>${priceHTML(p.price)}` : priceHTML(p.price);
    updatePrice();
    addCartBtn.textContent = 'Add to cart';
  }
  function openOffer(o) {
    const was = offerWas(o);
    const names = o.items ? o.items.map(id => PRODUCTS.find(p => p.id === id).name) : [];
    openSheet({ id: `offer-${o.title}`, name: o.title, price: parseFloat(o.price), was: was || null, photo: o.image, longDesc: names.length ? `${o.detail}. Includes ${names.join(', ')}.` : o.detail, desc: o.detail, offer: true, details: { tags: ['Combo'], facts: [{ label: 'Ready in', value: '10 min' }], includes: names }, optionGroups: comboGroups });
  }
  document.getElementById('qty-minus').addEventListener('click', () => { sheetState.qty = Math.max(1, sheetState.qty - 1); updatePrice(); });
  document.getElementById('qty-plus').addEventListener('click', () => { sheetState.qty = Math.min(9, sheetState.qty + 1); updatePrice(); });

  // Fly to cart: a small copy of the photo leaves the Add to cart button and arcs to the cart tab; the badge pops when it lands.
  // It sits in the open sheet (a modal dialog, which is above the page), so it is added inside that dialog.
  const flyToCart = (fromEl, photo) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cartTab = document.querySelector('.tab[data-index="2"]');
    const badge = document.getElementById('cart-badge');
    if (!cartTab) return;
    const host = fromEl.closest('dialog') || document.body;
    const from = fromEl.getBoundingClientRect();
    const to = cartTab.getBoundingClientRect();
    const size = 44;
    const startX = from.left + from.width / 2 - size / 2;
    const startY = from.top + from.height / 2 - size / 2;
    const endX = to.left + to.width / 2 - size / 2;
    const endY = to.top + to.height / 2 - size / 2;
    const ghost = document.createElement('div');
    ghost.className = 'cart-fly';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.left = startX + 'px';
    ghost.style.top = startY + 'px';
    const { fallback, imageSet } = prototypePhotos[photo].background;
    ghost.style.setProperty('--photo-fallback', fallback);
    ghost.style.setProperty('--photo-image-set', imageSet);
    ghost.style.setProperty('--fly-dx', (endX - startX) + 'px');
    ghost.style.setProperty('--fly-dy', (endY - startY) + 'px');
    ghost.addEventListener('animationend', () => {
      ghost.remove();
      if (badge) {
        badge.classList.remove('is-pop');
        void badge.offsetWidth;
        badge.classList.add('is-pop');
      }
    });
    host.appendChild(ghost);
  };

  addCartBtn.addEventListener('click', () => {
    const options = selectedOptions();
    const optionKey = options.map(o => o.id).sort().join(',');
    flyToCart(addCartBtn, current.photo);
    window.Cart.add({
      key: `${current.id || current.name}|${optionKey}`,
      name: current.name,
      desc: current.desc || current.longDesc,
      options,
      price: current.price + deltaOf(),
      photo: current.photo,
    }, sheetState.qty);
    addCartBtn.textContent = `Added ${sheetState.qty} to cart`;
    clearTimeout(addTimer);
    addTimer = setTimeout(() => { addCartBtn.textContent = 'Add to cart'; }, 1400);
  });

})();


/* Original inline script 5; block scope preserves independent script bindings. */
(()=>{

  // Fit the 390px design to the screen: phones get their full width; wider screens keep a 390px column.
  (() => {
    const app = document.querySelector('.app');
    // CSS zoom (not transform scale) so the browser lays everything out at real pixel size:
    // scaled rounded corners and glass edges otherwise get resampled and look jagged.
    const fit = () => {
      const z = window.innerWidth <= 500 ? window.innerWidth / 390 : 1;
      app.dataset.scale = z;
      app.style.zoom = z;
      app.style.height = `${window.innerHeight / z}px`;
      app.style.left = `${window.innerWidth / (2 * z) - 195}px`;   // centred on screen
    };
    fit();
    window.addEventListener('resize', fit);
  })();

  // Add to contacts: downloads a vCard. Phone and email are not in the design, so the card has the name and address only.
  const contactsBtn = document.querySelector('.contacts-btn');
  contactsBtn.addEventListener('click', () => {
    contactsBtn.classList.add('is-added');   // person with a tick from now on; the icon does not animate again
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Northside Coffee',
      'ADR;TYPE=WORK:;;1148 Queen St W;;;;',
      'END:VCARD'
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'northside-coffee.vcf' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  // Bottom navigation motion (reads the reference video frame by frame):
  // the active bubble sinks, the bar's notch slides under it while the top edge bulges,
  // then the bubble rises on the new tab with a small overshoot.
  (() => {
    const SVG_W = 430;          // bar artwork width (Figma units)
    const PX_W = 390;           // rendered width on the screen
    const BUBBLE_CX = 71.6667;  // bubble centre inside its own 143.333 x 100 artwork
    const TAB_CX = [71.6667, 215, 358.3333];           // notch centres per tab (Figma units)
    const DURATION = 900;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const bar = document.getElementById('tabbar-shape');
    const bubbles = [...document.querySelectorAll('.tab-bubble')];
    const tabs = [...document.querySelectorAll('.tab')];
    const icons = tabs.map(t => t.querySelector('.tab-icon'));
    const navBadge = document.getElementById('cart-badge');
    const REST_BADGE = { x: 341, y: 55 };   // the cart icon's top-right corner, while another tab is open

    let active = 0;     // tab the user last chose; its page is the one sliding in
    let drawn = null;   // what the bar looks like on screen right now
    let barAnim = null;

    const clamp01 = v => Math.min(1, Math.max(0, v));
    const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const easeOutBack = t => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    // Same command structure as the three Figma bar variants; only the notch position and depth change.
    const barPath = (cx, depth) => {
      const l = cx - 58, r = cx + 58;
      return `M22 0H${l}C${cx - 28} 0 ${cx - 38} ${depth} ${cx} ${depth}C${cx + 38} ${depth} ${cx + 28} 0 ${r} 0H408C420 0 430 10 430 22V70H0V22C0 10 10 0 22 0Z`;
    };

    const draw = ({ cx, depth, bubbleCx, scale, lift, shown, opacities }) => {
      bar.setAttribute('d', barPath(cx, depth));
      const px = bubbleCx * PX_W / SVG_W - BUBBLE_CX;
      bubbles.forEach((b, i) => {
        b.style.transform = `translate(${px}px, ${lift}px) scale(${scale})`;
        b.style.opacity = i === shown ? 1 : 0;
      });
      // While the cart bubble is on screen, the count sits on its top-right edge (bubble centre 71.67, 43, with its lift
      // and scale). Otherwise it sits on the cart icon's corner and fades with that icon (opacities[2]).
      const onCart = shown === 2;
      const bx = 71.6667 + px + 17.63 * scale;
      const by = 43 + lift - 17.7 * scale;
      navBadge.style.left = `${onCart ? bx : REST_BADGE.x}px`;
      navBadge.style.top = `${onCart ? by : REST_BADGE.y}px`;
      navBadge.style.transform = `translate(-50%, -50%) scale(${onCart ? scale : 1})`;
      navBadge.style.opacity = onCart ? 1 : opacities[2];
      navBadge.classList.toggle('on-cart', onCart);
      icons.forEach((icon, i) => { icon.style.opacity = opacities[i]; });
    };

    const restState = index => ({
      cx: TAB_CX[index], depth: 44, bubbleCx: TAB_CX[index], scale: 1, lift: 0,
      shown: index, opacities: [0, 1, 2].map(i => (i === index ? 0 : 1)),
    });

    // Pages in tab order: Home (profile), Catalog, Cart
    const pages = [document.getElementById('page-home'), document.getElementById('page-catalog'), document.getElementById('page-cart')];
    // Pages: each one is its own scroll area, so it keeps its place while hidden.
    // pos is where the pages are, in page units: 0 = Home, 1 = Catalog, 2 = Cart.
    const W = 390;
    let pos = 0;
    let k = 1;              // page travel per page unit: PEEK for taps, 1 for swipes
    let slideAnim = null;

    const setTabState = index => tabs.forEach((t, i) => {
      if (i === index) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });

    // moving: during a tap or swipe, the neighbour stays visible at the edge
    const renderPages = moving => {
      pages.forEach((page, i) => {
        const d = i - pos;
        const ad = Math.abs(d);
        page.style.transform = d ? `translateX(${d * W * k}px)` : '';
        page.style.opacity = 1;
        page.style.visibility = ad < 1 || (moving && ad <= 1) ? 'visible' : 'hidden';
        page.style.pointerEvents = i === active ? 'auto' : 'none';
        page.style.zIndex = ad < 0.5 ? 2 : 1;
      });
    };

    const slideTo = (target, mode, span) => {
      if (slideAnim) cancelAnimationFrame(slideAnim);
      k = 1;   // taps and swipes move the pages the same way
      const from = pos;
      const t0 = performance.now();
      const dur = reduceMotion.matches ? 1 : Math.max(200, span);
      const step = t => {
        const p = clamp01((t - t0) / dur);
        pos = from + (target - from) * easeInOut(p);
        const running = p < 1;
        slideAnim = running ? requestAnimationFrame(step) : null;
        renderPages(running);
      };
      slideAnim = requestAnimationFrame(step);
    };

    const setActive = index => {
      active = index;
      if (slideAnim) cancelAnimationFrame(slideAnim);
      slideAnim = null;
      pos = index;
      k = 1;
      setTabState(index);
      renderPages(false);
      drawn = restState(index);
      draw(drawn);
    };

    // A tap, or a swipe that let go past the middle. The bar and the pages move together.
    // Tapping again mid-animation is fine: both turn around from where they are now.
    const animateTo = (target, mode = 'tap', span = DURATION) => {
      if (target === active) return;
      active = target;
      setTabState(target);
      slideTo(target, mode, span);

      const from = drawn;                 // start from wherever the bar is right now
      const cxTo = TAB_CX[target];
      const t0 = performance.now();
      const duration = reduceMotion.matches ? 1 : DURATION;
      if (barAnim) cancelAnimationFrame(barAnim);

      const frame = t => {
        const p = clamp01((t - t0) / duration);

        // notch slides from where it is to the new tab, with a slight bulge in the middle
        const m = easeInOut(clamp01((p - 0.12) / 0.6));
        const cx = from.cx + (cxTo - from.cx) * m;
        const depth = 44 + 6 * Math.sin(Math.PI * clamp01((p - 0.08) / 0.76));

        // bubble: sink (0 to 0.2), travel with the notch, rise with overshoot (0.7 to 1)
        let scale, lift;
        if (p < 0.7) {
          const s = easeOut(clamp01(p / 0.2));
          scale = from.scale + (0.7 - from.scale) * s;
          lift = from.lift + (16 - from.lift) * s;
        } else {
          const r = easeOutBack(clamp01((p - 0.7) / 0.3));
          scale = 0.7 + 0.3 * r;
          lift = 16 * (1 - r);
        }

        // icons: the target's icon stays hidden (the bubble carries it); any icon that was hidden
        // fades back in once the bubble has left its spot, so two icons never show at once
        const opacities = [0, 1, 2].map(i => {
          if (i === target) return 0;
          const o = from.opacities[i];
          return o + (1 - o) * clamp01((p - 0.45) / 0.15);
        });

        drawn = {
          cx, depth, bubbleCx: cx, scale, lift,
          shown: p < 0.45 ? from.shown : target,
          opacities,
        };
        draw(drawn);
        barAnim = p < 1 ? requestAnimationFrame(frame) : null;
      };
      barAnim = requestAnimationFrame(frame);
    };

    tabs.forEach((tab, i) => tab.addEventListener('click', () => animateTo(i)));

    // Swipe: drag sideways on a page to peek at its neighbour. Let go past the middle to change page,
    // or before it to snap back. Carousels and the item window keep their own horizontal gestures.
    const stage = document.querySelector('.stage');
    const app = document.querySelector('.app');
    const SWIPE_SKIP = '.carousel, .scroll-row, .chips, .photo-track, dialog';
    let drag = null;
    let suppressClick = false;

    stage.addEventListener('pointerdown', e => {
      suppressClick = false;
      if (e.button !== 0 || e.target.closest(SWIPE_SKIP)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos: pos, active: false };
    });

    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { drag = null; return; }  // a vertical scroll
        if (Math.abs(dx) < 8) return;
        drag.active = true;
        drag.pos = pos;
        stage.setPointerCapture(e.pointerId);
        if (slideAnim) { cancelAnimationFrame(slideAnim); slideAnim = null; }
        k = 1;
      }
      const scale = Number(app.dataset.scale) || 1;
      pos = Math.min(2, Math.max(0, drag.pos - dx / scale / W));
      renderPages(true);
    });

    const endDrag = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasActive = drag.active;
      drag = null;
      if (!wasActive) return;
      suppressClick = true;
      const moved = pos - active;
      let target = active;
      if (moved > 0.3 && active < 2) target = active + 1;
      else if (moved < -0.3 && active > 0) target = active - 1;
      const span = DURATION * Math.max(0.2, Math.abs(target - pos));
      if (target === active) slideTo(active, 'swipe', span);
      else animateTo(target, 'swipe', span);
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // a swipe that ends on a card or button should not also open it
    stage.addEventListener('click', e => {
      if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
    }, true);

    setActive(0);
  })();

})();


/* Original inline script 6; block scope preserves independent script bindings. */
(()=>{

  /* =========================================================
     CART — one page. Choosing how to receive the order changes
     only the details section, plus the summary lines that depend on it.
     Figma: 838:994 (on-site), 844:1144 (delivery), 835:498 (pickup)
     ========================================================= */
  (() => {
    // the footer is one component: every [data-footer] slot gets a copy of the template
    const footerTpl = document.getElementById('footer-tpl');
    document.querySelectorAll('[data-footer]').forEach(slot => slot.appendChild(footerTpl.content.cloneNode(true)));
    // the footer reveal: one observer for every copy. It replays each time a footer scrolls into view; reduced motion shows it at once.
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const footerIo = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute('data-in', e.isIntersecting)), { threshold: 0 });
      document.querySelectorAll('.footer').forEach(f => {
        f.setAttribute('data-fwr-js', '');
        footerIo.observe(f);   // the whole footer reveals together, when any part of it is on screen
      });
    }
    const brandbarTpl = document.getElementById('brandbar-tpl');
    document.querySelectorAll('[data-brandbar]').forEach(slot => slot.appendChild(brandbarTpl.content.cloneNode(true)));

    // the cart starts empty; items come only from the item window's Add to cart
    const ITEMS = [];
    const SEGMENTS = [
      { label: 'On-site', icon: 'knife' },
      { label: 'Delivery', icon: 'moped' },
      { label: 'Pickup', icon: 'bag' },
    ];
    const TAX = 1.14;   // amounts as in the Figma frames
    const FEE = 1.14;
    const money = n => `${n.toFixed(2)} ${CURRENCY}`;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // NumberFlow figures: the list and the summary are built once, then only their numbers change
    const NF_MONEY = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    const r2 = n => Math.round(n * 100) / 100;
    const lineOf = it => r2(it.price * it.qty);
    const totalOf = m => r2(ITEMS.reduce((s, it) => s + lineOf(it), 0) + TAX + (m === 2 ? 0 : FEE));
    const flowMoney = v => `<flow-number data-money value="${r2(v)}"></flow-number> ${CURRENCY}`;
    const mountFlows = root => root.querySelectorAll('flow-number[data-money]').forEach(f => { f.format = NF_MONEY; });
    const setFlow = (root, v) => { const f = root && root.querySelector('flow-number'); if (f) f.setAttribute('value', String(v)); };

    const itemsHTML = () => ITEMS.length ? ITEMS.map((it, i) => {
      const { fallback, imageSet } = prototypePhotos[it.photo].background;
      return `
      <article class="cart-item" data-index="${i}">
        <div class="cart-photo" style='--photo-fallback: ${fallback}; --photo-image-set: ${imageSet}'></div>
        <div class="cart-item-info">
          <div class="cart-item-top">
            <div class="cart-line">
              <p class="cart-name">${it.name}</p>
              <p class="cart-price">${flowMoney(lineOf(it))}</p>
            </div>
            <p class="cart-desc">${it.desc}</p>
            ${it.options?.length ? `<p class="cart-desc">${it.options.map(o => `${o.group}: ${o.label}${o.price ? ` (+${o.price} EGP)` : ''}`).join(' · ')}</p>` : ''}
          </div>
          <div class="cart-item-bottom">
            <div class="cart-qty">
              <button class="cart-qty-btn" type="button" data-step="-1" aria-label="Decrease quantity"${it.qty <= 1 ? ' disabled' : ''}><i class="ico ico-minus"></i></button>
              <span class="cart-qty-num"><flow-number value="${it.qty}"></flow-number></span>
              <button class="cart-qty-btn" type="button" data-step="1" aria-label="Increase quantity"><i class="ico ico-plus"></i></button>
            </div>
            <div class="cart-actions">
              <button class="cart-act" type="button"><svg class="ico ico-edit" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>Edit</button>
              <button class="cart-act" type="button" data-remove><i class="ico ico-delete"></i>Remove</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('') : `
      <section class="cart-card cart-empty">
        <p class="cart-card-title">Your cart is empty</p>
        <p class="cart-desc">Add something from the menu and it will show up here.</p>
        <p class="cart-desc">Northside is a neighbourhood cafe and bakery on Queen Street West. We serve coffee from local roasters and bake pastries in-house.</p>
        <button class="cart-confirm cart-browse" type="button" data-browse>Browse the menu</button>
      </section>`;

    // inner content of the receive-order card
    const receiveHTML = mode => `
        <p class="cart-card-title">How would you like to receive your order?</p>
        <div class="cart-seg-row">
          ${SEGMENTS.map((s, i) => `<button class="cart-seg${i === mode ? ' active' : ''}" type="button" data-mode="${i}" aria-pressed="${i === mode}"><span class="slot"><i class="ico ico-${s.icon}"></i></span>${s.label}</button>`).join('')}
        </div>`;

    // the details section: on-site, delivery and pickup details cards
    let tableNumber = '';
    const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const detailsHTML = mode => {
      if (mode === 0) return `
      <section class="cart-card">
        <div class="cart-head"><span class="slot"><i class="ico ico-knife"></i></span><p class="cart-card-title">Table</p></div>
        <div class="cart-detail">
          <i class="ico ico-location"></i>
          <div class="cart-detail-text"><p class="cart-label">Table number</p><input class="cart-value table-number-input" id="table-number" type="text" value="${escapeHTML(tableNumber)}" placeholder="e.g. 12" inputmode="numeric" pattern="[0-9]{1,4}" maxlength="4" autocomplete="off" aria-label="Table number"><p class="wifi-error pay-note" id="table-number-error" role="alert" hidden>Enter your table number</p></div>
        </div>
      </section>`;
      if (mode === 1) return `
      <section class="cart-card">
        <div class="cart-head"><span class="slot"><i class="ico ico-moped"></i></span><p class="cart-card-title">Delivery details</p></div>
        <div class="cart-detail">
          <i class="ico ico-location"></i>
          <div class="cart-detail-text"><p class="cart-label">Delivery address</p><p class="cart-value">12 main st, cairo</p></div>
        </div>
        <div class="cart-detail">
          <i class="ico ico-building"></i>
          <div class="cart-detail-text"><p class="cart-label">Building / Floor / Apartment</p><p class="cart-value">Apt 12</p></div>
        </div>
        <div class="cart-detail">
          <i class="ico ico-note"></i>
          <div class="cart-detail-text"><p class="cart-label">Delivery instructions (optional)</p><p class="cart-value">e.x leave at home</p></div>
        </div>
      </section>`;
      return `
      <section class="cart-card">
        <div class="cart-head"><span class="slot"><i class="ico ico-location"></i></span><p class="cart-card-title">Pickup details</p></div>
        <div class="cart-box cart-box-soft">
          <div class="cart-box-left">
            <i class="ico ico-calendar"></i>
            <div class="cart-detail-text"><p class="cart-label">Pick update &amp; time</p><p class="cart-value">Sat, 22 Nov . 4:00 Pm</p></div>
          </div>
          <i class="ico ico-chevron"></i>
        </div>
        <div class="cart-box">
          <div class="cart-box-left">
            <i class="ico ico-user"></i>
            <div class="cart-detail-text"><p class="cart-label">Your name</p><p class="cart-value">Abdelrahman</p></div>
          </div>
        </div>
      </section>`;
    };

    const noteHTML = `
        <div class="cart-head"><span class="slot"><i class="ico ico-comment"></i></span><p class="cart-card-title">Special instructions <span class="cart-small">(optional)</span></p></div>
        <div class="cart-note">Add a note for your order...</div>`;

    // the summary's rows; its fee row and button text are set by paintOrder (pickup has no fee row)
    const summaryHTML = () => `
        <p class="cart-card-title">Order Summary</p>
        <div class="cart-sum-lines">
          <div class="cart-sum-group">
            ${ITEMS.map((it, i) => `<div class="cart-sum-row" data-sum="${i}"><span>${it.name} <small>x<flow-number value="${it.qty}"></flow-number></small></span><span class="cart-sum-price">${flowMoney(lineOf(it))}</span></div>`).join('')}
          </div>
          <div class="cart-sum-row"><span>Taxes <small>(14%)</small></span><span class="cart-sum-price">${money(TAX)}</span></div>
          <div class="cart-sum-row" data-fee><span data-fee-label></span><span class="cart-sum-price">${money(FEE)}</span></div>
          <div class="cart-sum-total"><span>Total</span><span>${flowMoney(0)}</span></div>
        </div>
        <button class="cart-confirm" type="button"></button>`;

    const receiveEl = document.getElementById('cart-receive');
    const detailsEl = document.getElementById('cart-details');
    const summaryEl = document.getElementById('cart-summary');
    let mode = 0;

    detailsEl.addEventListener('input', e => {
      if (e.target.id !== 'table-number') return;
      tableNumber = e.target.value;
      const error = detailsEl.querySelector('#table-number-error');
      if (/^\d{1,4}$/.test(tableNumber)) {
        error.hidden = true;
        e.target.removeAttribute('aria-invalid');
      }
    });

    document.getElementById('cart-note').innerHTML = noteHTML;
    receiveEl.innerHTML = receiveHTML(mode);
    detailsEl.innerHTML = detailsHTML(mode);

    // The one place that paints the order. The list and the summary are rebuilt only when items are added or removed;
    // otherwise their NumberFlow numbers are updated in place, so the numbers roll instead of being redrawn.
    const itemsEl = document.getElementById('cart-items');
    const noteEl = document.getElementById('cart-note');
    const badgeEl = document.getElementById('cart-badge');
    const cartPage = document.querySelector('.cart-page');
    let builtFor = null;   // the item names the list was built for
    let orderShown = false;   // whether the order sections (receive, details, note, summary) are showing
    let placeSegPill = () => {};   // set once the segmented pill exists (below)
    const paintOrder = () => {
      const names = ITEMS.map(it => it.key).join('|');
      if (names !== builtFor) {
        itemsEl.innerHTML = itemsHTML();
        mountFlows(itemsEl);
        summaryEl.innerHTML = summaryHTML();
        mountFlows(summaryEl);
        builtFor = names;
      }
      // an empty cart shows only its empty state: the order sections belong to items that exist
      const hasItems = ITEMS.length > 0;
      [receiveEl, detailsEl, noteEl, summaryEl].forEach(el => { el.hidden = !hasItems; });
      cartPage.classList.toggle('cart-is-empty', !hasItems);
      if (hasItems !== orderShown) { orderShown = hasItems; placeSegPill(); }   // the pill was measured while hidden
      const count = ITEMS.reduce((s, it) => s + it.qty, 0);
      setFlow(badgeEl, count);
      badgeEl.hidden = count === 0;
      ITEMS.forEach((it, i) => {
        const row = itemsEl.querySelector(`.cart-item[data-index="${i}"]`);
        setFlow(row.querySelector('.cart-price'), lineOf(it));
        setFlow(row.querySelector('.cart-qty-num'), it.qty);
        row.querySelector('[data-step="-1"]').disabled = it.qty <= 1;
        const srow = summaryEl.querySelector(`[data-sum="${i}"]`);
        setFlow(srow.querySelector('small'), it.qty);
        setFlow(srow.querySelector('.cart-sum-price'), lineOf(it));
      });
      const fee = summaryEl.querySelector('[data-fee]');
      fee.hidden = mode === 2;
      fee.querySelector('[data-fee-label]').textContent = mode === 1 ? 'Delivery Fees' : 'Service fees';
      setFlow(summaryEl.querySelector('.cart-sum-total'), totalOf(mode));
      summaryEl.querySelector('.cart-confirm').textContent = mode === 0 ? 'Confirm' : 'Confirm on whatsapp';
    };
    // Add to cart (item window): the same product with the same options adds to its quantity
    const addItem = ({ key, name, desc, options = [], price, photo }, n) => {
      const found = ITEMS.find(it => it.key === key);
      if (found) found.qty = Math.min(9, found.qty + n);
      else ITEMS.push({ key, name, desc, options, price, photo, qty: n });
      paintOrder();
    };
    window.Cart = { add: addItem };

    paintOrder();

    // ---- Confirm (test): tapping Confirm shows the order as a receipt that rises out of a slot at the bottom.
    // Nothing is sent or saved. Edit CF below to change the shop details and texts.
    const CF = {
      shopName: 'Northside Coffee',
      shopArea: 'Queen Street West, Cairo',
      waPhone: '201004060919',            // international format: country code + number, no + or spaces
      redirectSeconds: 5,                 // delivery and pickup: the countdown shown on the receipt (starts after the print), then WhatsApp opens
      details: {                          // "Details" line per order type: 0 = on-site, 1 = delivery, 2 = pickup
        0: 'Served at your table',
        1: '12 main st, cairo, Apt 12',
        2: 'Pickup, Sat 22 Nov, 4:00 PM',
      },
      stamps: { pending: 'Pending', confirmed: 'Confirmed', sent: 'Sent' },
      doneLabel: 'Done',
      onsite: {
        title: 'Show this to your waiter',
        text: 'This receipt lists everything you ordered. Show it to the waiter or any staff member so they know what to bring.',
        thanks: 'Request sent. Staff will be with you soon.',
      },
      whatsapp: {
        title: 'What happens next',
        steps: [
          'You are taken to WhatsApp with your order ready.',
          'Press Send in the chat.',
          'The shop confirms the order in the chat.',
        ],
        countdownBefore: 'Opening WhatsApp in',
        countdownAfter: 'seconds. Press Cancel if you are still not sure.',
        cancelledHint: 'Automatic redirect cancelled. Press Open WhatsApp when you are ready.',
        thanks: 'Thank you, your order is pending until the shop confirms it.',
        cancelLabel: 'Cancel',
        openLabel: 'Open WhatsApp',
        // the WhatsApp message text (Arabic)
        greeting: 'مرحباً، عايز أأكد طلبي من Northside Coffee.',
        labels: { orderNo: 'رقم الطلب', type: 'نوع الطلب', details: 'التفاصيل', items: 'الأصناف', total: 'الإجمالي', steps: 'الخطوات' },
        message: [
          'ابعت الرسالة دي كما هي.',
          'استنى تأكيد الطلب من المحل في الشات.',
        ],
      },
    };
    const cfEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let cfKey = null;
    let cfTimer = null;
    let cfHost = null;
    const cfWhen = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    const closeConfirmReceipt = () => {
      clearInterval(cfTimer);
      cfTimer = null;
      if (cfHost) { cfHost.remove(); cfHost = null; }
      if (cfKey) { document.removeEventListener('keydown', cfKey); cfKey = null; }
    };
    const showConfirmReceipt = () => {
      if (mode === 0) {
        const input = detailsEl.querySelector('#table-number');
        if (!/^\d{1,4}$/.test(input.value)) {
          const error = detailsEl.querySelector('#table-number-error');
          error.hidden = false;
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          return;
        }
        tableNumber = input.value;
      }
      closeConfirmReceipt();
      const now = new Date();
      const when = cfWhen.format(now);
      const orderNo = 'NS-' + String(now.getTime()).slice(-5);
      const detail = CF.details[mode];
      const viaWA = mode !== 0;            // delivery or pickup: pending, then WhatsApp
      const lines = ITEMS.map(it => lineOf(it));   // each line computed once
      const total = totalOf(mode);
      const subtotal = r2(lines.reduce((s, v) => s + v, 0));
      const items = ITEMS.map((it, i) => `
          <div class="cf-item">
            <div><p class="cf-name">${cfEsc(it.name)}</p><p class="cf-sub">${it.qty} × ${it.price.toFixed(2)} ${CURRENCY}</p>${it.options?.length ? `<p class="cf-sub">${it.options.map(o => `${cfEsc(o.label)}${o.price ? ` (+${o.price} EGP)` : ''}`).join(' · ')}</p>` : ''}</div>
            <p class="cf-amt">${lines[i].toFixed(2)} ${CURRENCY}</p>
          </div>`).join('');
      const feeRow = mode === 2 ? '' : `<div><dt>${mode === 1 ? 'Delivery fees' : 'Service fees'}</dt><dd>${money(FEE)}</dd></div>`;
      // The customer still presses Send in WhatsApp; nothing is sent from here.
      // In the product the Sent stamp shows after the pager request returns 202; this prototype sends nothing.
      const L = CF.whatsapp.labels;
      const waLines = ITEMS.map((it, i) => `- ${it.name} × ${it.qty}${it.options?.length ? `\n  ${it.options.map(o => `${o.group}: ${o.label}${o.price ? ` (+${o.price} EGP)` : ''}`).join(', ')}` : ''} = ${lines[i].toFixed(2)} ${CURRENCY}`).join('\n');
      const waText = [
        CF.whatsapp.greeting,
        '',
        `${L.orderNo}: #${orderNo}`,
        `${L.type}: ${SEGMENTS[mode].label}`,
        `${L.details}: ${detail}`,
        '',
        `${L.items}:`,
        waLines,
        '',
        `${L.total}: ${total.toFixed(2)} ${CURRENCY}`,
        '',
        `${L.steps}:`,
        ...CF.whatsapp.message.map((m, i) => `${i + 1}) ${m}`),
      ].join('\n');
      const waUrl = `https://wa.me/${CF.waPhone}?text=${encodeURIComponent(waText)}`;
      const host = document.createElement('div');
      host.className = 'cf-overlay';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.setAttribute('aria-label', 'Order receipt');
      host.innerHTML = `
        ${viaWA ? `<div class="cf-banner" role="status" aria-live="polite"><p data-cf-hint>${cfEsc(CF.whatsapp.countdownBefore)} <flow-number class="cf-count" data-cf-count trend="-1" value="${CF.redirectSeconds}"></flow-number> ${cfEsc(CF.whatsapp.countdownAfter)}</p></div>` : ''}
        <div class="cf-window">
          <article class="cf-paper">
            <header>
              <p class="cf-merchant">${cfEsc(CF.shopName)}</p>
              <p class="cf-meta">${cfEsc(CF.shopArea)}</p>
              <p class="cf-meta">${when} · #${orderNo}</p>
            </header>
            <hr class="cf-rule">
            <div class="cf-items">${items}</div>
            <hr class="cf-rule">
            <dl class="cf-sums">
              <div><dt>Subtotal</dt><dd>${money(subtotal)}</dd></div>
              <div><dt>Taxes (14%)</dt><dd>${money(TAX)}</dd></div>
              ${feeRow}
            </dl>
            <hr class="cf-rule">
            <div class="cf-stamp-row"><span class="cf-stamp">${viaWA ? cfEsc(CF.stamps.pending) : cfEsc(mode === 0 ? CF.stamps.sent : CF.stamps.confirmed)}</span></div>
            <div class="cf-total">
              <span>Total</span>
              <strong>${money(total)}</strong>
            </div>
            <hr class="cf-rule">
            <dl class="cf-sums">
              ${mode === 0 ? `<div><dt>Table</dt><dd>${cfEsc(tableNumber)}</dd></div>` : ''}
              <div><dt>Order type</dt><dd>${SEGMENTS[mode].label}</dd></div>
              <div><dt>Details</dt><dd>${cfEsc(detail)}</dd></div>
            </dl>
            ${viaWA ? `
            <section class="cf-steps">
              <p class="cf-steps-title">${cfEsc(CF.whatsapp.title)}</p>
              <ol>${CF.whatsapp.steps.map(s => `<li>${cfEsc(s)}</li>`).join('')}</ol>
            </section>` : `
            <section class="cf-steps">
              <p class="cf-steps-title">${cfEsc(CF.onsite.title)}</p>
              <p class="cf-hint">${cfEsc(CF.onsite.text)}</p>
            </section>`}
            <p class="cf-thanks">${viaWA ? cfEsc(CF.whatsapp.thanks) : cfEsc(CF.onsite.thanks)}</p>
          </article>
          <div class="cf-slot" aria-hidden="true"></div>
        </div>
        ${viaWA
          ? `<div class="cf-actions"><button class="cf-ghost" type="button" data-cf-cancel>${cfEsc(CF.whatsapp.cancelLabel)}</button><a class="cf-done" href="${waUrl}">${cfEsc(CF.whatsapp.openLabel)}</a></div>`
          : `<button class="cf-done" type="button">${cfEsc(CF.doneLabel)}</button>`}`;
      cfHost = host;
      document.querySelector('.app').appendChild(host);
      cfKey = e => { if (e.key === 'Escape') closeConfirmReceipt(); };
      document.addEventListener('keydown', cfKey);
      // a tap anywhere outside the receipt closes it (the overlay itself, not the receipt or its buttons)
      host.addEventListener('click', e => { if (e.target === host) closeConfirmReceipt(); });
      if (viaWA) {
        const cancel = host.querySelector('[data-cf-cancel]');
        const hint = host.querySelector('[data-cf-hint]');
        let stopped = false;   // set by Cancel or Open WhatsApp: the countdown must not start (or continue) after that
        // Cancel stops the automatic redirect only: the receipt stays and Open WhatsApp still works
        cancel.addEventListener('click', () => {
          stopped = true;
          clearInterval(cfTimer);
          cfTimer = null;
          cancel.hidden = true;
          hint.textContent = CF.whatsapp.cancelledHint;
        });
        host.querySelector('.cf-done').addEventListener('click', () => { stopped = true; clearInterval(cfTimer); cfTimer = null; });
        // countdown: starts only once the receipt has finished printing (the stamp drop ends at about 2.1 s),
        // one tick a second; at zero this tab opens WhatsApp (same tab, so it is not blocked as a pop-up)
        const count = host.querySelector('[data-cf-count]');
        let left = CF.redirectSeconds;
        let started = false;
        const startCountdown = () => {
          if (started || stopped || cfHost !== host) return;
          started = true;
          cfTimer = setInterval(() => {
            left -= 1;
            if (left <= 0) { clearInterval(cfTimer); cfTimer = null; location.href = waUrl; return; }
            count.setAttribute('value', String(left));
          }, 1000);
        };
        host.querySelector('.cf-stamp').addEventListener('animationend', startCountdown, { once: true });
        setTimeout(startCountdown, 2500);   // fallback if the animation never fires (reduced motion)
      } else {
        host.querySelector('.cf-done').addEventListener('click', closeConfirmReceipt);
      }
    };
    summaryEl.addEventListener('click', e => { if (e.target.closest('.cart-confirm')) showConfirmReceipt(); });

    // Vaporize on remove: the row fades, blurs and collapses while plum dust drifts off it; then it is taken out.
    // Particles sit on the body, so they keep going after the row is rebuilt. Reduced motion removes at once.
    const vaporizeRow = (row, done) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
      let finished = false;
      const finish = () => { if (!finished) { finished = true; done(); } };
      row.classList.add('is-vanishing');
      const box = row.getBoundingClientRect();
      for (let p = 0; p < 10; p++) {
        const dust = document.createElement('span');
        dust.className = 'cart-dust';
        dust.setAttribute('aria-hidden', 'true');
        const fx = ((p * 37) % 97) / 97, fy = ((p * 71) % 53) / 53;
        dust.style.left = (box.left + fx * box.width) + 'px';
        dust.style.top = (box.top + fy * box.height) + 'px';
                dust.style.animationDelay = (p * 24) + 'ms';
        dust.style.setProperty('--dx', ((fx - 0.5) * 24) + 'px');
        dust.style.setProperty('--dy', (-(16 + (p % 21))) + 'px');
        dust.addEventListener('animationend', () => dust.remove());
        document.body.appendChild(dust);
      }
      row.addEventListener('transitionend', function onEnd(ev) {
        if (ev.target !== row || ev.propertyName !== 'height') return;
        row.removeEventListener('transitionend', onEnd);
        finish();
      });
      setTimeout(finish, 800);   // fallback if the transition never fires
    };

    // Last item gone: the order sections (receive, details, note, summary) dissolve the same way, then the empty state fades in.
    const vaporizeSections = () => {
      const els = [receiveEl, detailsEl, noteEl, summaryEl].filter(el => !el.hidden);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || els.length === 0) return;
      els.forEach((el, s) => {
        el.classList.add('is-vanishing-block');
        const box = el.getBoundingClientRect();
        for (let p = 0; p < 8; p++) {
          const dust = document.createElement('span');
          dust.className = 'cart-dust';
          dust.setAttribute('aria-hidden', 'true');
          const fx = ((p * 37 + s * 11) % 97) / 97, fy = ((p * 71 + s * 13) % 53) / 53;
          dust.style.left = (box.left + fx * box.width) + 'px';
          dust.style.top = (box.top + fy * box.height) + 'px';
                    dust.style.animationDelay = (s * 90 + p * 28) + 'ms';
          dust.style.setProperty('--dx', ((fx - 0.5) * 28) + 'px');
          dust.style.setProperty('--dy', (-(20 + (p % 23))) + 'px');
          dust.addEventListener('animationend', () => dust.remove());
          document.body.appendChild(dust);
        }
      });
      // paintOrder (run with the last row) hides them; the class is cleared after, so a restored cart shows them normally
      setTimeout(() => els.forEach(el => el.classList.remove('is-vanishing-block')), 600);
    };

    itemsEl.addEventListener('click', e => {
      if (e.target.closest('[data-browse]')) { document.querySelector('.tab[data-index="1"]').click(); return; }
      const row = e.target.closest('.cart-item');
      if (!row) return;
      const item = ITEMS[Number(row.dataset.index)];
      const step = e.target.closest('[data-step]');
      if (step && !step.disabled) {
        item.qty = Math.max(1, item.qty + Number(step.dataset.step));
        paintOrder();
      } else if (e.target.closest('[data-remove]')) {
        if (row.classList.contains('is-vanishing')) return;   // already going
        const lastOne = ITEMS.length === 1;
        if (lastOne) vaporizeSections();   // the order sections dissolve together with the last row
        vaporizeRow(row, () => {
          ITEMS.splice(ITEMS.indexOf(item), 1);
          paintOrder();
        });
      }
    });

    // the sliding pill behind the active segment (shared SelectPill component, see <head>)
    const segRow = receiveEl.querySelector('.cart-seg-row');
    const segs = [...segRow.querySelectorAll('.cart-seg')];
    const segPill = SelectPill.create(segRow, segs, { inkClass: 'cart-seg-ink', radius: 8, active: mode });
    placeSegPill = segPill.place;
    window.addEventListener('load', segPill.place);
    if (document.fonts) document.fonts.ready.then(segPill.place);

    // Only the details section animates: it grows or shrinks from its current height to the new one,
    // with the same ease as the navbar pages. Everything else on the page stays put.
    const animateDetails = nextHTML => {
      const from = detailsEl.offsetHeight;
      detailsEl.innerHTML = nextHTML;
      if (reduceMotion.matches) return;
      const to = detailsEl.scrollHeight;
      if (to === from) return;
      detailsEl.style.transition = 'none';
      detailsEl.style.height = `${from}px`;
      void detailsEl.offsetHeight;   // commit the starting height before the change
      detailsEl.style.transition = 'height 900ms cubic-bezier(0.65, 0, 0.35, 1)';
      detailsEl.style.height = `${to}px`;
      detailsEl.addEventListener('transitionend', () => {
        detailsEl.style.transition = '';
        detailsEl.style.height = '';
      }, { once: true });
    };

    const setMode = next => {
      if (next === mode) return;
      mode = next;
      segs.forEach((seg, i) => seg.setAttribute('aria-pressed', i === next));
      segPill.move(next);
      paintOrder();
      animateDetails(detailsHTML(mode));
    };

    receiveEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-mode]');
      if (btn) setMode(Number(btn.dataset.mode));
    });
  })();

})();


/* Original inline script 7; block scope preserves independent script bindings. */
(()=>{

  /* Scroll thumb: a thin bar on the right that shows only while a page is being scrolled, then fades out.
     It sits on top of the page, so showing it never changes the layout. */
  (() => {
    const stage = document.querySelector('.stage');
    const thumb = document.createElement('div');
    thumb.className = 'scroll-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    stage.appendChild(thumb);
    let hideTimer = null;

    const showThumb = page => {
      const H = page.clientHeight;
      const max = page.scrollHeight - H;
      if (max <= 0) { thumb.classList.remove('is-visible'); return; }
      const h = Math.max(40, H * H / page.scrollHeight);
      thumb.style.height = `${h}px`;
      thumb.style.transform = `translateY(${(page.scrollTop / max) * (H - h)}px)`;
      thumb.classList.add('is-visible');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => thumb.classList.remove('is-visible'), 900);
    };

    document.querySelectorAll('.page').forEach(page =>
      page.addEventListener('scroll', () => showThumb(page), { passive: true }));
  })();

})();


/* Original inline script 8; block scope preserves independent script bindings. */
(()=>{

/* Morphing dialog (morphing-dialog component). A trigger (a product card, the Wi-Fi button, the Vodafone Cash button)
   and its window share parts (data-part): the window's box is the surface, and its photo and title map onto the card's.
   The motion is CSS. JS measures once per open or close and writes four numbers per part (--tx, --ty, --sx, --sy).
   Measures are read in screen pixels and written in the dialog's own pixels, because the 390px canvas is CSS-zoomed on
   narrow screens. A close pressed during the open waits until the open has landed. */
(() => {
  const root = document.documentElement
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  const dialogFor = (t) => document.getElementById(t.getAttribute("aria-controls"))
  const triggerFor = (d) => d._trigger || document.querySelector(`[aria-controls="${d.id}"]`)
  const zoomOf = () => parseFloat(document.querySelector(".app")?.dataset.scale) || 1
  const msOf = (name) => {
    const v = getComputedStyle(root).getPropertyValue(name).trim()
    return v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000
  }
  const surfaceOf = (d) => d.querySelector('[data-part="surface"]')
  const setPart = (el, x, y, sx, sy) => {
    el.style.setProperty("--tx", `${x}px`)
    el.style.setProperty("--ty", `${y}px`)
    el.style.setProperty("--sx", String(sx))
    el.style.setProperty("--sy", String(sy))
  }

  // Places every part for the card (the start of an open, the end of a close). The surface maps its box onto the card.
  // A child part sits inside the surface, so its values also undo the surface's own move; without that it starts in the wrong place.
  const place = (d, t, z) => {
    const s = surfaceOf(d)
    const SL = s.getBoundingClientRect()          // the window's box, at rest
    const CS = t.getBoundingClientRect()          // the card
    const sx = CS.width / SL.width
    const sy = CS.height / SL.height
    setPart(s, (CS.left - SL.left) / z, (CS.top - SL.top) / z, sx, sy)
    for (const el of d.querySelectorAll("[data-part]")) {
      if (el === s) continue
      const from = t.querySelector(`[data-part="${el.dataset.part}"]`)
      if (!from) { setPart(el, 0, 0, 1, 1); continue }
      const EL = el.getBoundingClientRect()
      const CC = from.getBoundingClientRect()
      setPart(el,
        ((CC.left - CS.left) / sx + SL.left - EL.left) / z,
        ((CC.top - CS.top) / sy + SL.top - EL.top) / z,
        CC.width / (sx * EL.width),
        CC.height / (sy * EL.height))
    }
  }

  // done runs when the surface lands (its transform transition ends), or after the duration if nothing moved.
  const flight = (d, ms, done) => {
    const s = surfaceOf(d)
    let landed = false
    const land = () => {
      if (landed) return
      landed = true
      clearTimeout(timer)
      s.removeEventListener("transitionend", onEnd)
      done()
    }
    const onEnd = (e) => { if (e.target === s && e.propertyName === "transform") land() }
    const timer = setTimeout(land, ms + 80)
    s.addEventListener("transitionend", onEnd)
  }

  // Fades the trigger card's opacity. Inline styles; the close event clears them.
  const fadeCard = (t, to, ms, delay) => {
    t.style.transition = "none"
    t.style.opacity = to ? "0" : "1"
    void t.offsetWidth
    t.style.transition = `opacity ${ms}ms ease-out ${delay}ms`
    t.style.opacity = String(to)
  }

  // The photo flies as a copy of the whole card (photo, blur layer, name, price, +) whose box (left, top, width, height)
  // changes, not a scaled box: the photo keeps its object-fit cover crop every frame, and the blur layer and text fade
  // in on the way, so a close lands as the finished card in one piece (no photo first, then the blur on top).
  // Rects are screen pixels; the copy is placed in the dialog's own pixels (divide by the zoom).
  const flyPhoto = (d, t, opening, ms) => {
    const real = d.querySelector('[data-part="image"]')
    const img = t.querySelector('img[data-part="image"]')
    if (!real || !img) return
    const z = zoomOf()
    const D = d.getBoundingClientRect()
    const box = (r, radius) => ({
      left: `${(r.left - D.left) / z}px`, top: `${(r.top - D.top) / z}px`,
      width: `${r.width / z}px`, height: `${r.height / z}px`, borderRadius: radius,
    })
    const atCard = box(t.getBoundingClientRect(), "14px")
    const atWindow = box(real.getBoundingClientRect(), "12px")   // the window photo's box and radius
    const fly = t.cloneNode(true)
    fly.removeAttribute("style")
    for (const el of [fly, ...fly.querySelectorAll("*")]) {
      for (const a of ["data-part", "data-md-trigger", "aria-controls", "id", "tabindex", "role", "aria-label"]) el.removeAttribute(a)
    }
    fly.classList.add("md-photo-fly")
    fly.setAttribute("aria-hidden", "true")
    fly.inert = true
    const tint = document.createElement("div")                 // the window photo's tint
    tint.className = "md-photo-tint"
    const flyPicture = fly.querySelector("picture")
    const isProductPhoto = img.classList.contains("product-photo")
    if (isProductPhoto) flyPicture.after(tint)
    d.appendChild(fly)
    d._fly = fly
    real.style.visibility = "hidden"
    const ease = getComputedStyle(root).getPropertyValue("--md-ease").trim() || "ease-out"
    fly.animate(opening ? [atCard, atWindow] : [atWindow, atCard], { duration: ms, easing: ease, fill: "both" })
    // the card's layers over the photo (blur, name, price, +): they fade out early in an open and fade in during the
    // last part of a close, while the copy shrinks, so they arrive together with the photo
    const layers = opening ? [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }]
                           : [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }]
    const tinted = opening ? [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }]
                           : [{ opacity: 1 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }]
    for (const el of fly.children) {
      if (el === flyPicture && isProductPhoto) continue
      const layer = el === flyPicture ? flyPicture.querySelector("img") : el
      layer.animate(el === tint ? tinted : layers, { duration: ms, fill: "both" })
    }
  }
  const dropPhoto = (d) => {
    d._fly?.remove()
    d._fly = null
    const real = d.querySelector('[data-part="image"]')
    if (real) real.style.visibility = ""
  }

  const reset = (d) => {
    dropPhoto(d)
    d.classList.remove("md-snap", "md-flying", "md-opening", "md-closing")
    d._closeQueued = false
  }

  function open(d, t) {
    if (d.open) return
    d._trigger = t
    d.showModal()
    surfaceOf(d).scrollTop = 0
    if (reduced()) return
    place(d, t, zoomOf())                         // measured at rest, before any transform
    flyPhoto(d, t, true, msOf("--md-open"))       // also measured at rest
    d.classList.add("md-snap", "md-flying")       // the card's place, drawn with no transition
    void d.offsetWidth
    d.classList.remove("md-snap", "md-flying")    // the parts now fly to their own places
    d.classList.add("md-opening")
    // the card fades out while the window fades in over it, so the card turns into the window
    fadeCard(t, 0, msOf("--md-open") * 0.45, 0)
    flight(d, msOf("--md-open"), () => {
      d.classList.remove("md-opening")
      dropPhoto(d)
      t.style.visibility = "hidden"
      if (d._closeQueued) { d._closeQueued = false; beginClose(d) }
    })
  }

  function beginClose(d) {
    if (!d.open || d.classList.contains("md-closing")) return
    if (d.classList.contains("md-opening")) { d._closeQueued = true; return }
    const t = triggerFor(d)
    if (!t || reduced()) { d.close(); return }
    place(d, t, zoomOf())                         // at rest, so these are the true boxes
    flyPhoto(d, t, false, msOf("--md-close"))
    d.classList.add("md-closing", "md-flying")    // the parts fly back onto the card
    // the real card fades in under the window while the window shrinks onto it and fades out
    t.style.visibility = ""
    fadeCard(t, 1, msOf("--md-close") * 0.45, 0)
    flight(d, msOf("--md-close"), () => d.close())
  }

  // Once a window is closed: clear the flight and bring the card back.
  document.addEventListener("close", (e) => {
    const d = e.target
    if (!(d instanceof HTMLDialogElement)) return
    reset(d)
    const t = triggerFor(d)
    if (t) { t.style.visibility = ""; t.style.opacity = ""; t.style.transition = "" }
  }, true)

  let pressed = null
  document.addEventListener("pointerdown", (e) => { pressed = e.target })
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest?.("[data-md-trigger]")
    if (trigger) {
      const d = dialogFor(trigger)
      if (d && !d.open) open(d, trigger)
      return
    }
    const closer = e.target.closest?.("[data-md-close]")
    if (closer) { beginClose(closer.closest("dialog")); return }
    // Backdrop: a press and release on the dialog itself, outside the surface.
    if (e.target instanceof HTMLDialogElement && e.target === pressed) beginClose(e.target)
  })
  // Escape: run the morph close instead of the native one.
  document.addEventListener("cancel", (e) => {
    if (e.target instanceof HTMLDialogElement) { e.preventDefault(); beginClose(e.target) }
  }, true)
})()

})();


/* Original inline script 9; block scope preserves independent script bindings. */
(()=>{

/* Payment and Wi-Fi windows (the same morphing dialog as the item window).
   Vodafone Cash builds the USSD code from the amount. Wi-Fi asks for the details the business chooses,
   then the window flips to the QR code and the network details. */
(() => {
  const copyText = async (text, btn) => {
    try { await navigator.clipboard.writeText(text); }
    catch (_) {
      const t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.append(t); t.select(); document.execCommand("copy"); t.remove();
    }
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = "Copied";
    clearTimeout(btn._timer);
    btn._timer = setTimeout(() => { btn.textContent = btn.dataset.label; }, 1600);
  };

  // ---------- Vodafone Cash ----------
  const VF_NUMBER = "01004060919"; // placeholder: the business's Vodafone Cash number
  const vfAmount = document.getElementById("vf-amount");
  const vfCode = document.getElementById("vf-code");
  const vfDial = document.getElementById("vf-dial");
  const vfCopy = document.getElementById("vf-copy");

  const vfUpdate = () => {
    const digits = vfAmount.value.replace(/\D/g, "").slice(0, 5);
    vfAmount.value = digits;
    const amount = parseInt(digits, 10);
    const ok = amount >= 1;
    vfCode.textContent = ok ? `*9*7*${VF_NUMBER}*${amount}#` : `*9*7*${VF_NUMBER}*…#`;
    vfCode.classList.toggle("is-empty", !ok);
    vfDial.disabled = !ok;
    vfCopy.disabled = !ok;
  };
  vfAmount.addEventListener("input", vfUpdate);
  vfDial.addEventListener("click", () => { window.location.href = "tel:" + encodeURIComponent(vfCode.textContent); });
  vfCopy.addEventListener("click", () => copyText(vfCode.textContent, vfCopy));
  vfUpdate();


  // ---------- Wi-Fi ----------
  // The business decides which fields it asks for: change this list only.
  const WIFI_FIELDS = [
    { id: "wf-name", key: "name", label: "Name", type: "text", placeholder: "Your name", required: true,
      check: (v) => v.trim().length >= 2 },
    { id: "wf-phone", key: "phone", label: "Phone number", type: "tel", placeholder: "01XXXXXXXXX", required: true,
      check: (v) => v.replace(/\D/g, "").length >= 10 },
    { id: "wf-insta", key: "instagram", label: "Instagram link (optional)", type: "url", placeholder: "instagram.com/yourname", required: false },
  ];
  // placeholder network: replace with the business's real name and password
  const WIFI = { ssid: "Northside-Guest", pass: "northside-guest-2026" };

  const wifiDlg = document.getElementById("wifi-sheet");
  const wifiSheet = wifiDlg.querySelector(".wifi-sheet");
  const wifiFields = document.getElementById("wifi-fields");
  const wifiForm = document.getElementById("wifi-form");
  const wifiGet = document.getElementById("wifi-get");
  const wifiQr = document.getElementById("wifi-qr");
  const wifiQa = document.getElementById("wifi-qa");

  WIFI_FIELDS.forEach((f) => {
    const label = document.createElement("label");
    label.className = "pay-field";
    label.innerHTML = `<span class="group-label">${f.label}</span>`
      + `<input class="pay-input" id="${f.id}" name="${f.key}" type="${f.type}" placeholder="${f.placeholder}" autocomplete="off"${f.required ? " required" : ""}>`;
    wifiFields.append(label);
  });
  const fieldInput = (f) => document.getElementById(f.id);
  const wifiValid = () => WIFI_FIELDS.every((f) => !f.required || f.check(fieldInput(f).value));
  wifiForm.addEventListener("input", () => { wifiGet.disabled = !wifiValid(); });

  // The QR library (MIT, qrcode-generator) loads only when the Wi-Fi window is used
  let qrLib = null;
  const loadQr = () => qrLib || (qrLib = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "assets/vendor/qrcode-generator.js";
    s.onload = () => resolve();
    s.onerror = () => { qrLib = null; reject(new Error("QR library did not load")); };
    document.head.append(s);
  }));
  const escapeWifi = (s) => s.replace(/[\\;,:"]/g, "\\$&");
  const buildQr = async () => {
    if (wifiQr.childElementCount) return;
    await loadQr();
    const qr = qrcode(0, "M");
    qr.addData(`WIFI:T:WPA;S:${escapeWifi(WIFI.ssid)};P:${escapeWifi(WIFI.pass)};;`);
    qr.make();
    wifiQr.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8 });
  };

  wifiQa.addEventListener("click", (e) => { e.preventDefault(); loadQr().catch(() => {}); });
  wifiForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!wifiValid()) return;
    document.getElementById("wifi-ssid").textContent = WIFI.ssid;
    document.getElementById("wifi-pass").textContent = WIFI.pass;
    buildQr().catch(() => {});
    wifiSheet.classList.add("is-flipped");
  });
  // closing the window shows the form again
  wifiDlg.addEventListener("close", () => wifiSheet.classList.remove("is-flipped"));
  document.getElementById("wifi-copy-name").addEventListener("click", (e) => copyText(WIFI.ssid, e.currentTarget));
  document.getElementById("wifi-copy-pass").addEventListener("click", (e) => copyText(WIFI.pass, e.currentTarget));
})();

})();


/* Original inline script 10; block scope preserves independent script bindings. */
(()=>{

/* FAQ (faq component, CSS-only motion): one answer open at a time; tap the open question to close it.
   Arrow keys, Home and End move between the questions. */
(() => {
  const faq = document.getElementById("faq")
  const items = [...faq.querySelectorAll(".faq-item")]
  const questions = items.map((item) => item.querySelector(".faq-q"))
  const AVATAR = '<svg viewBox="0 0 263 252" fill="currentColor" aria-hidden="true">'
    + '<path d="M155.726 142.646C146.149 139.871 142.461 128.258 148.681 120.466L187.804 71.4521C197.894 58.8118 216.188 56.4448 229.162 66.1009L255.614 85.7874C261.744 90.3494 264.325 98.2844 262.053 105.58L251.408 139.759C246.55 155.357 230.105 164.2 214.415 159.653L155.726 142.646Z"/>'
    + '<path d="M143.404 115.886C137.806 124.137 125.622 124.056 120.132 115.732L85.6075 63.3779C76.7038 49.876 80.1057 31.7465 93.2985 22.3909L120.196 3.31712C126.428 -1.1029 134.773 -1.10601 141.009 3.30938L170.226 23.9958C183.559 33.4357 186.888 51.808 177.715 65.3256L143.404 115.886Z"/>'
    + '<path d="M115.051 118.12C121.167 125.995 117.326 137.557 107.713 140.206L47.2524 156.862C31.6599 161.158 15.4689 152.32 10.648 136.882L0.819439 105.408C-1.45817 98.1138 1.11742 90.1769 7.2438 85.6103L35.9463 64.2156C49.0442 54.4526 67.546 56.964 77.5674 69.8653L115.051 118.12Z"/>'
    + '<path d="M109.654 146.532C119.096 143.328 128.766 150.741 128.123 160.691L124.084 223.274C123.043 239.413 109.394 251.822 93.2286 251.327L60.2704 250.318C52.6329 250.085 45.9754 245.054 43.6643 237.771L32.8367 203.649C27.8957 188.078 36.3217 171.416 51.7915 166.166L109.654 146.532Z"/>'
    + '<path d="M133.079 159.806C132.95 149.836 142.988 142.93 152.253 146.616L210.525 169.796C225.553 175.774 233.137 192.589 227.67 207.811L216.526 238.844C213.944 246.035 207.102 250.813 199.461 250.76L163.663 250.513C147.327 250.401 134.085 237.238 133.872 220.903L133.079 159.806Z"/>'
    + '</svg>'
  faq.querySelectorAll(".faq-avatar").forEach((s) => { s.innerHTML = AVATAR })

  const setOpen = (item, open) => {
    item.querySelector(".faq-q").setAttribute("aria-expanded", String(open))
    const track = item.querySelector(".faq-track")
    if (open) track.setAttribute("data-open", ""); else track.removeAttribute("data-open")
    item.querySelector(".faq-clip").inert = !open   // closed answers cannot take focus
  }
  // The section is as tall as its content. The closed height is measured once; an open answer adds its row's
  // height, which is read directly (the row is laid out even while its clip is closed). Everything below moves by the same amount.
  const band = document.getElementById("faq-band")
  const payment = document.getElementById("payment-band")
  const footer = document.getElementById("footer-host")
  const root = document.documentElement
  const bandTop = parseFloat(band.style.top)
  const paymentGap = 32   // the space between the FAQ and the payment band (was 44; trimmed by a notch)
  const footerGap = parseFloat(footer.style.top) - parseFloat(payment.style.top)
  const openItem = () => items.find((item) => item.querySelector(".faq-q").getAttribute("aria-expanded") === "true")
  const answerHeight = (item) => (item ? item.querySelector(".faq-row").offsetHeight : 0)
  // one open height for every question (the tallest answer), so switching questions never resizes the section
  const openHeight = () => Math.max(...items.map((item) => answerHeight(item)))
  let closedHeight = 0

  const place = () => {
    const open = !!openItem()
    const extra = open ? openHeight() : 0
    band.style.height = `${closedHeight + extra}px`
    root.style.setProperty("--faq-shift", `${extra}px`)
    root.toggleAttribute("data-faq-open", open)
  }

  const layout = () => {
    root.classList.remove("faq-ready")   // no transition while measuring
    band.style.height = "auto"
    closedHeight = band.offsetHeight - answerHeight(openItem())   // the measured open answer, not the shared height
    payment.style.top = `${bandTop + closedHeight + paymentGap}px`
    footer.style.top = `${bandTop + closedHeight + paymentGap + footerGap}px`
    root.style.setProperty("--footer-h", `${footer.offsetHeight}px`)   // the canvas grows to the footer's real height
    place()
    requestAnimationFrame(() => root.classList.add("faq-ready"))
  }

  items.forEach((item) => setOpen(item, false))
  layout()
  window.addEventListener("resize", layout)

  items.forEach((item) => {
    item.querySelector(".faq-q").addEventListener("click", () => {
      const wasOpen = item.querySelector(".faq-q").getAttribute("aria-expanded") === "true"
      items.forEach((other) => setOpen(other, other === item && !wasOpen))
      place()
    })
  })

  const STEPS = { ArrowDown: (i) => i + 1, ArrowUp: (i) => i - 1, Home: () => 0, End: () => questions.length - 1 }
  faq.addEventListener("keydown", (e) => {
    const step = STEPS[e.key]
    const index = questions.indexOf(e.target)
    if (!step || index < 0) return
    e.preventDefault()
    const next = step(index)
    questions[(next + questions.length) % questions.length].focus()
  })
})()

})();


/* Original inline script 11; block scope preserves independent script bindings. */
(()=>{

/* Services: "Book now" opens WhatsApp with the service in the message. Add the shop's number to wa.me/ to send it there. */
document.querySelectorAll('[data-book]').forEach(a => {
  a.href = `https://wa.me/?text=${encodeURIComponent(`Hi Northside Coffee, I'd like to book: ${a.dataset.book}`)}`;
});

})();


/* Original inline script 12; block scope preserves independent script bindings. */
(()=>{

  // Decode eager images before the preloader reveals them. Lazy images decode when needed.
  window.addEventListener('load', () => {
    document.querySelectorAll('img:not([loading="lazy"])').forEach((img) => { if (img.decode) img.decode().catch(() => {}); });
  });

})();


/* Original inline script 13; block scope preserves independent script bindings. */
(()=>{

  /* Today's update tape: makes the loop endless at any width with the least work.
     Measures the real message once, clones it to fill the bar, rebuilds only on resize (debounced),
     and pauses the loop while the bar is off screen. */
  (() => {
    const tapes = [...document.querySelectorAll('.tape')];

    // Hidden copies: not read out, and nothing in them can take focus.
    const hiddenCopy = (node) => {
      const copy = node.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      return copy;
    };

    const build = (tape) => {
      const track = tape.querySelector('.tape__track');
      const real = track.firstElementChild;
      // offsetWidth, not getBoundingClientRect: the page is scaled to the screen, and the loop maths is in unscaled units.
      const groupWidth = real.offsetWidth;
      // Groups needed to cover the bar in one half of the track.
      const perHalf = Math.max(1, Math.ceil(tape.clientWidth / groupWidth));

      const frag = document.createDocumentFragment();
      for (let i = 1; i < perHalf; i++) frag.append(hiddenCopy(real)); // rest of first half
      for (let i = 0; i < perHalf; i++) frag.append(hiddenCopy(real)); // identical second half
      track.replaceChildren(real, frag);                              // one DOM write
    };

    const buildAll = () => tapes.forEach(build);
    buildAll();
    // The message font loads after the first measure; measure again once it is in.
    if (document.fonts) document.fonts.ready.then(buildAll);

    // Pause the tape while it is off screen. One observer.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        }
      });
      tapes.forEach((t) => io.observe(t));
    }

    // A tap holds the tape for 1.5 s, then it resumes. A touch's hover state sticks, so it is not used for this.
    const TAP_HOLD_MS = 800;
    tapes.forEach((tape) => {
      let resume = 0;
      tape.addEventListener('pointerdown', () => {
        tape.classList.add('is-tapped');
        clearTimeout(resume);
        resume = setTimeout(() => tape.classList.remove('is-tapped'), TAP_HOLD_MS);
      }, { passive: true });
    });

    // Rebuild after resizes, debounced.
    let timer;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(buildAll, 150);
    }, { passive: true });
  })();

})();


/* Original inline script 14; block scope preserves independent script bindings. */
(()=>{

  /* Every carousel swipes with a spring and moves one item per gesture. Dots follow the item on Services, the offers
     and the photo sheet. Auto-advance (one item at a time, forward then back) runs on the offers and the photo sheet only:
     every 3 s, paused by a hold, drag or wheel, resuming 4 s after release. It stops while off screen or the page is hidden,
     and is off for reduced motion. */
  (() => {
    const AUTO_MS = 3000, RESUME_MS = 4000;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DOTS = { services: "services-dots", offers: "offers-dots", "home-offers": "home-offers-dots", "photo-track": "photo-dots" };
    const AUTO = new Set(["home-offers", "offers", "photo-track"]);   // the profile offers, the catalog offers and the photo sheet move on their own
    const autoplayStates = new Map();
    const autoplayIO = reduced ? null : new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const state = autoplayStates.get(entry.target);
        if (!state) continue;
        state.inView = entry.isIntersecting;
        if (state.inView) state.carousel.measure();
        state.sync();
      }
    });
    if (!reduced) document.addEventListener("visibilitychange", () => {
      for (const state of autoplayStates.values()) state.sync();
    });

    const setDots = (dots) => (i) => {
      const kids = dots.children;
      for (let k = 0; k < kids.length; k++) kids[k].classList.toggle("is-active", k === i);
    };

    const autoPlay = (carousel, el, hooks) => {
      if (reduced) return;
      let timer = 0, resume = 0, held = false, dir = 1;
      const tick = () => {
        const n = carousel.count();
        if (n < 2) return;
        let next = carousel.index() + dir;
        if (next >= n || next < 0) { dir = -dir; next = carousel.index() + dir; }
        carousel.go(next, true);
      };
      const sync = () => {
        clearInterval(timer);
        timer = (state.inView && !held && !document.hidden) ? setInterval(tick, AUTO_MS) : 0;
      };
      const state = { carousel, inView: false, sync };
      autoplayStates.set(el, state);
      hooks.grab = () => { held = true; clearTimeout(resume); sync(); };
      hooks.free = () => { clearTimeout(resume); resume = setTimeout(() => { held = false; sync(); }, RESUME_MS); };
      autoplayIO.observe(el);
    };

    document.querySelectorAll(".carousel, .scroll-row, .photo-track").forEach((el) => {
      const isPhoto = el.id === "photo-track";
      if (el.children.length < 2 && !isPhoto) return;
      const hooks = {};
      const dots = DOTS[el.id] ? document.getElementById(DOTS[el.id]) : null;
      if (dots && !isPhoto) {
        dots.replaceChildren(...Array.from(el.children, (_, i) => {
          const d = document.createElement("span");
          d.className = "dot" + (i === 0 ? " is-active" : "");
          return d;
        }));
      }
      if (dots) hooks.onChange = setDots(dots);
      const car = makeCarousel(el, hooks);
      if (isPhoto) window.sheetCarousel = car;   // the item window resets it when it opens
      if (AUTO.has(el.id)) autoPlay(car, el, hooks);
    });
  })();

})();


/* Original inline script 15; block scope preserves independent script bindings. */
(()=>{

  /* Tap wobble for every button: one listener for the whole page. The class is removed when the wobble ends.
     Chips and nav tabs are not included. Reduced motion skips it. */
  (() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("click", (e) => {
      if (reduced.matches) return;
      const b = e.target.closest?.("button:not(.tab):not(.chip):not(.see-more):not(.cart-act):not(.cart-seg), a.flip-cta");
      if (!b || b.disabled) return;
      b.classList.remove("is-jelly");
      void b.offsetWidth;              // restart the wobble on a quick second tap
      b.classList.add("is-jelly");
    });
    document.addEventListener("animationend", (e) => {
      if (e.target.classList && e.target.classList.contains("is-jelly")) e.target.classList.remove("is-jelly");
    });
  })();

})();
