// gold-qr-swarm.js: the gold QR studio's code, built with the swarm animation only.
// Dots and finder eyes fly in on curved paths and take the studio's gold gradient.
// The N logo flies in last (starts at 600 ms, lands at 1100 ms), growing as it lands, in its own gold gradient. Dots under its box fade out as it lands.
// No framework, no animation library, no other dependencies.
import { encodeQr } from "./qr-encode.js";
import { N_WIDTH, N_HEIGHT, N_PATHS } from "./n-logo.js";

/* ---------- timing and shape (the swarm values of animated-qr-code) ---------- */

const QUIET = 2;
const SPREAD = 600;
const PIECE_IN = 500;
const TOTAL = SPREAD + PIECE_IN;
const EXIT_RATE = 1.6;
const TURN_MS = 90;
const REDUCED_MS = 200;
const JITTER = 70;
const BEND = 0.14;
const BEND_SPREAD = 0.12;
const STRETCH = 1.3;
const EYE_STRETCH = 0.2;
const TAU = Math.PI * 2;
const QUARTER = Math.PI / 2;
const OMEGA = 7;
const SETTLE_END = 1 - (1 + OMEGA) * Math.exp(-OMEGA);

// Dots in flight are drawn in this many alpha steps (one fill per step), not one fill per dot.
const ALPHA_STEPS = 8;
const DEFAULT_LOGO = 0.22; // logo width, as a share of the canvas
const DEFAULT_ORIGIN = [0.5, 1];
const DEFAULT_LABEL = "QR code for {value}";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
// The studio's gold: one diagonal gradient (rotation PI/4), used for every dot and eye.
const STUDIO_GRADIENT = {
  angle: Math.PI / 4,
  stops: [
    [0, "#B88A32"],
    [0.5, "#F6DEA0"],
    [1, "#C9A34E"],
  ],
};

/* ---------- maths ---------- */

const settle = (t) => (1 - (1 + OMEGA * t) * Math.exp(-OMEGA * t)) / SETTLE_END;
const speedAt = (t) => OMEGA * t * Math.exp(1 - OMEGA * t);

function hash(n) {
  let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  t ^= t >>> 13;
  t = Math.imul(t, 0xc2b2ae35);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

/** How far the N has landed, 0 to 1, from its own flight (it starts at SPREAD and lands at TOTAL). */
const logoLanding = (clock) => settle(Math.min(1, Math.max(0, (clock - SPREAD) / PIECE_IN)));

/** Matrices are [a, b, c, d, e, f] as in canvas setTransform. mul(m, n) applies n first, then m. */
function mul(m, n) {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

/** Sets the context transform to the device-pixel scale followed by matrix m. */
function place(ctx, dpr, m) {
  ctx.setTransform(dpr * m[0], dpr * m[1], dpr * m[2], dpr * m[3], dpr * m[4], dpr * m[5]);
}

let logoPaths = null;
/** The N outline as Path2D objects, built once on first use (keeps import safe outside a browser). */
function getLogoPaths() {
  if (!logoPaths) logoPaths = N_PATHS.map((p) => ({ path: new Path2D(p.d), gradient: p.gradient }));
  return logoPaths;
}

function isEye(x, y, n) {
  return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
}

/**
 * Everything that depends on value, size, origin and logo size, computed once.
 * Pieces are flat typed arrays: kind 0 = dot, 1 = finder eye, 2 = logo.
 */
function buildLayout(value, size, ox, oy, logoRatio) {
  const { size: n, modules } = encodeQr(value || " ", "H");
  const cell = Math.max(2, Math.floor(size / (n + QUIET * 2)));
  const gap = Math.max(1, Math.round(cell * 0.12));
  const dot = cell - gap;
  const start = Math.round((size - n * cell) / 2);
  const eyeSide = cell * 7 - gap;
  const far = start + (n - 7) * cell;
  const radius = dot * 0.32;

  // The logo keeps the N artwork's proportions and sits in the middle of the code.
  const hasLogo = logoRatio > 0;
  const logoW = hasLogo ? logoRatio * size : 0;
  const logoH = logoW * (N_HEIGHT / N_WIDTH);
  const lx = size / 2 - logoW / 2;
  const ly = size / 2 - logoH / 2;
  const underLogo = (px, py) => hasLogo && px < lx + logoW && px + dot > lx && py < ly + logoH && py + dot > ly;

  let dots = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (modules[y * n + x] && !isEye(x, y, n)) dots++;
    }
  }
  const count = dots + 3 + (hasLogo ? 1 : 0);
  const L = {
    size,
    cell,
    dot,
    radius,
    count,
    half: eyeSide / 2,
    ox,
    oy,
    reach: 1,
    kind: new Uint8Array(count),
    x: new Float64Array(count),
    y: new Float64Array(count),
    side: new Float64Array(count),
    r: new Float64Array(count),
    under: new Uint8Array(count),
    cx: new Float64Array(count),
    cy: new Float64Array(count),
    d: new Float64Array(count),
    qx: new Float64Array(count),
    qy: new Float64Array(count),
    starts: new Float64Array(count),
    logo: hasLogo ? { index: count - 1, width: logoW, scale: logoW / N_WIDTH } : null,
  };

  let k = 0;
  const add = (kind, x, y, w, h, seed) => {
    L.kind[k] = kind;
    L.x[k] = x;
    L.y[k] = y;
    L.side[k] = w;
    const cx = x + w / 2;
    const cy = y + h / 2;
    L.cx[k] = cx;
    L.cy[k] = cy;
    L.d[k] = Math.hypot(cx - ox, cy - oy);
    L.r[k] = hash(seed);
    k++;
  };
  add(1, start, start, eyeSide, eyeSide, -1);
  add(1, far, start, eyeSide, eyeSide, -2);
  add(1, start, far, eyeSide, eyeSide, -3);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const px = start + x * cell;
      const py = start + y * cell;
      if (modules[i] && !isEye(x, y, n)) {
        add(0, px, py, dot, dot, i);
        L.under[k - 1] = underLogo(px, py) ? 1 : 0;
      }
    }
  }
  if (hasLogo) add(2, lx, ly, logoW, logoH, -4);

  let reach = 1;
  for (let i = 0; i < count; i++) if (L.d[i] > reach) reach = L.d[i];
  L.reach = reach;
  for (let i = 0; i < count; i++) {
    L.d[i] /= reach;
    L.starts[i] = L.d[i] * (SPREAD - JITTER) + L.r[i] * JITTER;
    // Swarm control point: the bow is away from the centre line, per piece.
    const dx = L.cx[i] - ox;
    const dy = L.cy[i] - oy;
    const bend = (BEND + BEND_SPREAD * L.r[i]) * (dx < 0 ? 1 : -1);
    L.qx[i] = ox + dx / 2 + dy * bend;
    L.qy[i] = oy + dy / 2 - dx * bend;
  }

  // The N lands after the dots and eyes: it starts when the swarm is mostly out and lands at TOTAL.
  if (hasLogo) L.starts[count - 1] = SPREAD;

  // Finder eye paths, centred on the origin so one transform places each eye.
  const h = L.half;
  const rr = cell * 2;
  const ring = new Path2D();
  ring.roundRect(-h, -h, eyeSide, eyeSide, rr);
  ring.roundRect(-h + cell, -h + cell, eyeSide - cell * 2, eyeSide - cell * 2, rr - cell);
  const core = new Path2D();
  core.roundRect(-h + cell * 2, -h + cell * 2, eyeSide - cell * 4, eyeSide - cell * 4, Math.max(radius, rr - cell * 2));
  L.eyeRing = ring;
  L.eyeCore = core;
  return L;
}

/**
 * Mounts the gold QR on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @returns {{ update(patch: object): void, paintAt(clock: number): void, destroy(): void }}
 */
export function mountGoldQrSwarm(canvas, options = {}) {
  const ctx = canvas.getContext("2d");
  // The pieces are drawn solid on this mask, then the gold gradient is painted through it.
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d");
  const mql = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(REDUCED_QUERY) : null;

  const st = {
    value: "",
    shown: false,
    size: 296,
    logoSize: DEFAULT_LOGO,
    showLogo: true,
    origin: undefined,
    gradient: STUDIO_GRADIENT,
    paper: "#ffffff",
    onSettled: undefined,
    label: DEFAULT_LABEL,
    className: "",
    dpr: 1,
    layout: null,
    clock: 0,
    rate: 0,
    frame: 0,
    reduce: mql ? mql.matches : false,
  };

  let layoutKey = "";

  /** The gradient runs across the whole code, at the studio's angle, in device pixels. */
  function paintGradient(W) {
    const { angle, stops } = st.gradient;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const reach = (W / 2) * (Math.abs(c) + Math.abs(s));
    const g = mctx.createLinearGradient(W / 2 - c * reach, W / 2 - s * reach, W / 2 + c * reach, W / 2 + s * reach);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    return g;
  }

  function fillEye(c) {
    c.fill(st.layout.eyeRing, "evenodd");
    c.fill(st.layout.eyeCore);
  }

  /** Dots and eyes, solid, onto the mask in device pixels. */
  let scratch = null;
  /** Per-frame arrays for the dots in flight, allocated once and reused. */
  function ensureScratch(n) {
    if (!scratch || scratch.x.length < n) {
      scratch = {
        x: new Float64Array(n),
        y: new Float64Array(n),
        c: new Float64Array(n),
        s: new Float64Array(n),
        l: new Float64Array(n),
        w: new Float64Array(n),
        r: new Float64Array(n),
        step: new Uint8Array(n),
      };
    }
    return scratch;
  }

  function drawMask(clock) {
    const L = st.layout;
    const { dot, radius, count, kind, x, y, cx, cy, ox, oy, half, starts, under } = L;
    // Dots under the N's box fly in with the swarm and fade out as the N lands.
    const hide = st.reduce ? 0 : logoLanding(clock);
    const dpr = st.dpr;
    const mCount = L.logo ? L.logo.index : count;
    const reduce = st.reduce;
    const landed = (i) => reduce || clock - starts[i] >= PIECE_IN;

    mctx.globalCompositeOperation = "source-over";
    mctx.globalAlpha = reduce ? clock / TOTAL : 1;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.fillStyle = "#000000";
    mctx.clearRect(0, 0, mask.width, mask.height);

    // Landed dots share one fill, on whole pixels: two fills, so the dots under the N can fade.
    const base = mctx.globalAlpha;
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.beginPath();
    for (let i = 0; i < mCount; i++) {
      if (kind[i] === 0 && !under[i] && landed(i)) mctx.roundRect(x[i], y[i], dot, dot, radius);
    }
    mctx.fill();
    mctx.beginPath();
    for (let i = 0; i < mCount; i++) {
      if (kind[i] === 0 && under[i] && landed(i)) mctx.roundRect(x[i], y[i], dot, dot, radius);
    }
    mctx.globalAlpha = base * (1 - hide);
    mctx.fill();
    mctx.globalAlpha = base;
    for (let i = 0; i < mCount; i++) {
      if (kind[i] === 1 && landed(i)) {
        place(mctx, dpr, [1, 0, 0, 1, cx[i], cy[i]]);
        fillEye(mctx);
      }
    }
    if (reduce) {
      mctx.globalAlpha = 1;
      return;
    }

    // Swarm: pieces in flight. Eyes take one fill each (there are three). Dots are added to one path per
    // alpha step: canvas path points are transformed when they are added, so each dot keeps its own
    // position and rotation, and a frame makes at most ALPHA_STEPS fills for all the dots.
    const S = ensureScratch(count);
    let n = 0;
    for (let i = 0; i < mCount; i++) {
      const t = (clock - starts[i]) / PIECE_IN;
      if (t <= 0 || t >= 1) continue;
      const k = settle(t);
      const u = 1 - k;
      const px = u * u * ox + 2 * u * k * L.qx[i] + k * k * cx[i];
      const py = u * u * oy + 2 * u * k * L.qy[i] + k * k * cy[i];
      const angle = Math.atan2(u * (L.qy[i] - oy) + k * (cy[i] - L.qy[i]), u * (L.qx[i] - ox) + k * (cx[i] - L.qx[i]));
      const rest = Math.round(angle / QUARTER) * QUARTER;
      const rot = rest + (angle - rest) * u * u;
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const v = speedAt(t) * L.d[i];
      const alpha = Math.min(1, t * 6) * (under[i] ? 1 - hide : 1);
      if (kind[i] === 1) {
        // Eyes are seven modules wide, so they stretch less than dots.
        const along = 1 + STRETCH * v * EYE_STRETCH;
        const across = 1 / along;
        mctx.globalAlpha = alpha;
        place(mctx, dpr, [c * along, s * along, -s * across, c * across, px, py]);
        fillEye(mctx);
      } else {
        const step = Math.round(alpha * ALPHA_STEPS);
        if (step === 0) continue;
        const along = 1 + STRETCH * v;
        const w = dot / along;
        S.x[n] = px;
        S.y[n] = py;
        S.c[n] = c;
        S.s[n] = s;
        S.l[n] = dot * along;
        S.w[n] = w;
        S.r[n] = Math.min(w / 2, radius + (w / 2 - radius) * Math.min(1, v * 2));
        S.step[n] = step;
        n++;
      }
    }
    for (let step = 1; step <= ALPHA_STEPS; step++) {
      let any = false;
      mctx.beginPath();
      for (let j = 0; j < n; j++) {
        if (S.step[j] !== step) continue;
        any = true;
        place(mctx, dpr, [S.c[j], S.s[j], -S.s[j], S.c[j], S.x[j], S.y[j]]);
        mctx.roundRect(-S.l[j] / 2, -S.w[j] / 2, S.l[j], S.w[j], S.r[j]);
      }
      if (any) {
        mctx.globalAlpha = step / ALPHA_STEPS;
        mctx.fill();
      }
    }
    mctx.globalAlpha = 1;
  }

  /** Paints the gradient through the mask (source-in), so only the pieces keep gold. */
  function applyGradient(W, H) {
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.globalAlpha = 1;
    mctx.globalCompositeOperation = "source-in";
    mctx.fillStyle = paintGradient(W);
    mctx.fillRect(0, 0, W, H);
    mctx.globalCompositeOperation = "source-over";
  }

  /** The N's gradients, made once per mount: a gradient is reused on every frame. */
  let logoFills = null;
  function getLogoFills() {
    if (!logoFills) {
      logoFills = getLogoPaths().map(({ path, gradient }) => {
        const g = ctx.createLinearGradient(gradient.x1, gradient.y1, gradient.x2, gradient.y2);
        for (const [offset, color] of gradient.stops) g.addColorStop(offset, color);
        return { path, fill: g };
      });
    }
    return logoFills;
  }

  /** The N logo, drawn on the canvas with its own gradient, flying in like an eye. */
  function drawLogo(clock) {
    const L = st.layout;
    const lg = L.logo;
    if (!lg) return;
    const i = lg.index;
    const dpr = st.dpr;
    // Local N units (0..N_WIDTH) to the canvas px, centred on the logo's centre.
    const f = lg.scale;
    const toLogo = [f, 0, 0, f, -(N_WIDTH / 2) * f, -(N_HEIGHT / 2) * f];

    let piece = [1, 0, 0, 1, L.cx[i], L.cy[i]];
    let alpha = 1;
    if (!st.reduce) {
      const t = (clock - L.starts[i]) / PIECE_IN;
      if (t <= 0) return;
      if (t < 1) {
        const k = settle(t);
        const u = 1 - k;
        const px = u * u * L.ox + 2 * u * k * L.qx[i] + k * k * L.cx[i];
        const py = u * u * L.oy + 2 * u * k * L.qy[i] + k * k * L.cy[i];
        // The N stays upright: it is moved along the curve and grows from 30% to full size. It is never rotated or stretched.
        const grow = 0.3 + 0.7 * k;
        piece = [grow, 0, 0, grow, px, py];
        alpha = Math.min(1, t * 6);
      }
    } else {
      alpha = clock / TOTAL;
    }

    const m = mul(piece, toLogo);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;
    place(ctx, dpr, m);
    for (const { path, fill } of getLogoFills()) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    ctx.globalAlpha = 1;
  }

  /** One frame: mask pieces, gradient through the mask, then the mask and the logo onto the canvas. */
  function paint(clock) {
    if (!ctx || !st.layout) return;
    const W = mask.width;
    const H = mask.height;
    drawMask(clock);
    applyGradient(W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(mask, 0, 0);
    if (st.showLogo) drawLogo(clock);
  }

  function resize() {
    st.dpr = Math.max(1, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    const px = Math.round(st.size * st.dpr);
    canvas.width = px;
    canvas.height = px;
    mask.width = px;
    mask.height = px;
    canvas.style.width = `${st.size}px`;
    canvas.setAttribute("width", String(st.size));
    canvas.setAttribute("height", String(st.size));
  }

  function ensureLayout() {
    const [fx, fy] = DEFAULT_ORIGIN;
    const ox = (st.origin?.x ?? fx) * st.size;
    const oy = (st.origin?.y ?? fy) * st.size;
    const logo = st.showLogo ? st.logoSize : 0;
    const key = `${st.value}\u0000${st.size}\u0000${ox}\u0000${oy}\u0000${logo}`;
    if (key !== layoutKey || !st.layout) {
      st.layout = buildLayout(st.value, st.size, ox, oy, logo);
      layoutKey = key;
    }
  }

  function syncAttributes() {
    canvas.setAttribute("role", "img");
    if (st.shown) {
      canvas.setAttribute("aria-label", st.label.replace(/\{value\}/g, st.value));
      canvas.removeAttribute("aria-hidden");
    } else {
      canvas.removeAttribute("aria-label");
      canvas.setAttribute("aria-hidden", "true");
    }
    canvas.style.backgroundColor = st.paper;
  }

  function animateTo(shown) {
    cancelAnimationFrame(st.frame);
    st.frame = 0;
    const target = shown ? TOTAL : 0;
    if (st.clock === target) return;
    if (st.clock === 0 || st.clock === TOTAL) st.rate = shown ? 1 : -EXIT_RATE;
    let last = performance.now();
    const goal = shown ? 1 : -EXIT_RATE;
    const tick = (now) => {
      const dt = Math.min(250, now - last);
      last = now;
      st.rate += (goal - st.rate) * (1 - Math.exp(-dt / TURN_MS));
      const scale = st.reduce ? TOTAL / REDUCED_MS : 1;
      const next = Math.min(TOTAL, Math.max(0, st.clock + dt * st.rate * scale));
      st.clock = next;
      paint(next);
      if (next === target) {
        st.frame = 0;
        st.onSettled?.(shown);
        return;
      }
      st.frame = requestAnimationFrame(tick);
    };
    st.frame = requestAnimationFrame(tick);
  }

  function apply(patch, first) {
    let visual = first;
    if (patch.value !== undefined && patch.value !== st.value) {
      st.value = patch.value;
      visual = true;
    }
    if (patch.size !== undefined && patch.size !== st.size) {
      st.size = patch.size;
      visual = true;
      resize();
    }
    if (patch.logoSize !== undefined && patch.logoSize !== st.logoSize) {
      st.logoSize = patch.logoSize;
      visual = true;
    }
    if (patch.showLogo !== undefined && !!patch.showLogo !== st.showLogo) {
      st.showLogo = !!patch.showLogo;
      visual = true;
    }
    if ("origin" in patch) {
      st.origin = patch.origin;
      visual = true;
    }
    if (patch.gradient !== undefined && patch.gradient !== st.gradient) {
      st.gradient = patch.gradient || STUDIO_GRADIENT;
      visual = true;
    }
    if (patch.paper !== undefined && patch.paper !== st.paper) st.paper = patch.paper;
    if ("onSettled" in patch) st.onSettled = patch.onSettled;
    if (patch.labels !== undefined) st.label = patch.labels?.label ?? DEFAULT_LABEL;
    if (patch.className !== undefined && patch.className !== st.className) {
      if (st.className) for (const c of st.className.split(/\s+/)) if (c) canvas.classList.remove(c);
      for (const c of (patch.className || "").split(/\s+/)) if (c) canvas.classList.add(c);
      st.className = patch.className || "";
    }

    syncAttributes();
    if (visual) {
      ensureLayout();
      paint(st.clock);
    }
    if (patch.shown !== undefined && !!patch.shown !== st.shown) {
      st.shown = !!patch.shown;
      syncAttributes();
      if (!first) animateTo(st.shown);
    }
  }

  // Start state: built at once, not animated.
  st.shown = !!options.shown;
  st.clock = st.shown ? TOTAL : 0;
  resize();
  apply({ ...options, shown: undefined }, true);
  st.shown = !!options.shown;
  syncAttributes();

  const onMotion = (event) => {
    st.reduce = event.matches;
    paint(st.clock);
  };
  if (mql) mql.addEventListener?.("change", onMotion);

  return {
    /** Changes any option. A changed `shown` plays the build or the teardown from the current clock. */
    update(patch = {}) {
      apply(patch, false);
    },
    /** Draws one frame at a clock time (0 to 1100 ms) and stops any running animation. */
    paintAt(clock) {
      cancelAnimationFrame(st.frame);
      st.frame = 0;
      st.clock = Math.min(TOTAL, Math.max(0, clock));
      ensureLayout();
      paint(st.clock);
    },
    destroy() {
      cancelAnimationFrame(st.frame);
      st.frame = 0;
      mql?.removeEventListener?.("change", onMotion);
    },
  };
}
