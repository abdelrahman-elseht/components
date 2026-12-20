// animated-qr-code.js: the AnimatedQrCode canvas animation, with no framework and no animation library.
// Same look and timing as the React component in ../original/qr-code.tsx.
import { encodeQr } from "./qr-encode.js";

/* ---------- timing and shape constants (same values as the React version) ---------- */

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
const DROP = 1.6;
const SCAN_TRAIL = 28;
const PUFFS = 90;
const PUFF_LIFE = 560;
const SMOKE_EMIT = SPREAD * 0.9;
const SMOKE_BAND = 0.75;
const PUFF_START = 1.4;
const PUFF_END = 3.6;
const PUFF_ALPHA = 0.22;
const SMOKE_DRIFT = 1;
const SMOKE_RES = 0.5;
const TAU = Math.PI * 2;
const QUARTER = Math.PI / 2;
const OMEGA = 7;
const SETTLE_END = 1 - (1 + OMEGA) * Math.exp(-OMEGA);
const DEFAULT_LABEL = "QR code for {value}";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
// Default origins as [x, y] fractions. Swarm is also the fallback for scan and smoke.
const DEFAULT_ORIGIN = {
  swarm: [0.5, 1],
  ripple: [0.5, 0.5],
};

/* ---------- maths ---------- */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Critically damped spring, scaled to land exactly at t = 1. */
const settle = (t) => (1 - (1 + OMEGA * t) * Math.exp(-OMEGA * t)) / SETTLE_END;
/** Speed of `settle` at t. */
const speedAt = (t) => OMEGA * t * Math.exp(1 - OMEGA * t);

function hash(n) {
  let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  t ^= t >>> 13;
  t = Math.imul(t, 0xc2b2ae35);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

// Smoke puffs use the same hash for every frame, so compute them once.
const PUFF_H1 = new Float64Array(PUFFS);
const PUFF_H2 = new Float64Array(PUFFS);
const PUFF_H3 = new Float64Array(PUFFS);
for (let i = 0; i < PUFFS; i++) {
  PUFF_H1[i] = hash(i * 3 + 1);
  PUFF_H2[i] = hash(i * 3 + 2);
  PUFF_H3[i] = hash(i * 3 + 3);
}

/* ---------- shared canvases (one per ink, one per size) ---------- */

const puffSprites = new Map();
/** A soft radial falloff tinted with the ink. Drawn scaled per puff. */
function puffSprite(ink) {
  const cached = puffSprites.get(ink);
  if (cached) return cached;
  const s = 96;
  const sprite = document.createElement("canvas");
  sprite.width = s;
  sprite.height = s;
  const g = sprite.getContext("2d");
  if (g) {
    const fall = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    fall.addColorStop(0, "rgba(0,0,0,1)");
    fall.addColorStop(0.45, "rgba(0,0,0,0.55)");
    fall.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fall;
    g.fillRect(0, 0, s, s);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = ink;
    g.fillRect(0, 0, s, s);
  }
  puffSprites.set(ink, sprite);
  return sprite;
}

const smokeLayers = new Map();
/** Half-resolution layer the smoke is drawn on, then scaled up in one draw. */
function smokeLayer(size) {
  if (!smokeLayers.has(size)) {
    const layer = document.createElement("canvas");
    layer.width = Math.ceil(size * SMOKE_RES);
    layer.height = layer.width;
    const lctx = layer.getContext("2d");
    lctx?.scale(SMOKE_RES, SMOKE_RES);
    smokeLayers.set(size, lctx);
  }
  return smokeLayers.get(size) ?? null;
}

/* ---------- layout ---------- */

function isEye(x, y, n) {
  return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
}

/**
 * Everything that depends on value, size and origin, computed once: piece
 * positions in flat typed arrays, the swarm control points, and the finder
 * eye paths (centred on the origin, so a transform places each one).
 */
function buildLayout(value, size, ox, oy) {
  const { size: n, modules } = encodeQr(value || " ");
  const cell = Math.max(2, Math.floor(size / (n + QUIET * 2)));
  const gap = Math.max(1, Math.round(cell * 0.12));
  const dot = cell - gap;
  const start = Math.round((size - n * cell) / 2);
  const eyeSide = cell * 7 - gap;
  const far = start + (n - 7) * cell;
  const radius = dot * 0.32;

  let dots = 0;
  for (let i = 0; i < n * n; i++) {
    if (modules[i] && !isEye((i % n), (i / n) | 0, n)) dots++;
  }
  const count = dots + 3;
  const L = {
    size,
    cell,
    dot,
    radius,
    n,
    count,
    half: eyeSide / 2,
    eyeSide,
    ox,
    oy,
    reach: 1,
    eye: new Uint8Array(count),
    x: new Float64Array(count),
    y: new Float64Array(count),
    side: new Float64Array(count),
    cx: new Float64Array(count),
    cy: new Float64Array(count),
    d: new Float64Array(count),
    r: new Float64Array(count),
    qx: new Float64Array(count),
    qy: new Float64Array(count),
    starts: new Map(),
    eyeRing: null,
    eyeCore: null,
  };

  let k = 0;
  const add = (isEyePiece, x, y, side, seed) => {
    L.eye[k] = isEyePiece ? 1 : 0;
    L.x[k] = x;
    L.y[k] = y;
    L.side[k] = side;
    const cx = x + side / 2;
    const cy = y + side / 2;
    L.cx[k] = cx;
    L.cy[k] = cy;
    L.d[k] = Math.hypot(cx - ox, cy - oy);
    L.r[k] = hash(seed);
    k++;
  };
  add(true, start, start, eyeSide, -1);
  add(true, far, start, eyeSide, -2);
  add(true, start, far, eyeSide, -3);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (modules[i] && !isEye(x, y, n)) add(false, start + x * cell, start + y * cell, dot, i);
    }
  }

  let reach = 1;
  for (let i = 0; i < count; i++) if (L.d[i] > reach) reach = L.d[i];
  L.reach = reach;
  for (let i = 0; i < count; i++) {
    L.d[i] /= reach;
    // Swarm control point: the bow is away from the centre line, per piece.
    const dx = L.cx[i] - ox;
    const dy = L.cy[i] - oy;
    const bend = (BEND + BEND_SPREAD * L.r[i]) * (dx < 0 ? 1 : -1);
    L.qx[i] = ox + dx / 2 + dy * bend;
    L.qy[i] = oy + dy / 2 - dx * bend;
  }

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

/** Start time of every piece for one variant, cached on the layout. */
function startsFor(L, variant) {
  let starts = L.starts.get(variant);
  if (starts) return starts;
  starts = new Float64Array(L.count);
  const { size } = L;
  for (let i = 0; i < L.count; i++) {
    if (variant === "scan") {
      starts[i] = clamp01((L.y[i] + L.side[i] / 2) / size) * SPREAD;
    } else if (variant === "smoke") {
      starts[i] = (1 - clamp01((L.y[i] + L.side[i] / 2) / size)) * (SPREAD - JITTER) + L.r[i] * JITTER;
    } else if (variant === "ripple") {
      starts[i] = L.d[i] * SPREAD;
    } else {
      starts[i] = L.d[i] * (SPREAD - JITTER) + L.r[i] * JITTER;
    }
  }
  L.starts.set(variant, starts);
  return starts;
}

/* ---------- mount ---------- */

/**
 * Mounts the animated QR code on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @returns {{ update(patch: object): void, paintAt(clock: number): void, destroy(): void }}
 */
export function mountAnimatedQrCode(canvas, options = {}) {
  const ctx = canvas.getContext("2d");
  const mql = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(REDUCED_QUERY) : null;

  const st = {
    value: "",
    shown: false,
    variant: "swarm",
    size: 296,
    origin: undefined,
    ink: "#0a0a0a",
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
    sizedFor: -1,
  };

  let layoutKey = "";
  let shownDrawn = null;

  function paint(clock) {
    if (!ctx || !st.layout) return;
    const L = st.layout;
    const { size, cell, dot, radius, count, eye, x, y, cx, cy, reach, ox, oy, half, eyeRing, eyeCore } = L;
    const starts = startsFor(L, st.variant);
    const dpr = st.dpr;
    const ink = st.ink;
    const variant = st.variant;

    // Sets the transform to (device-pixel scale) x matrix + translation.
    const place = (a, b, c, d, e, f) => ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * e, dpr * f);
    // Draws a finder eye whose centre is at (ex, ey), with the current transform.
    const fillEye = () => {
      ctx.fill(eyeRing, "evenodd");
      ctx.fill(eyeCore);
    };

    place(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    // The paper colour comes from the canvas's CSS background, so the frame is cleared, not filled.
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = ink;

    if (st.reduce) {
      ctx.globalAlpha = clock / TOTAL;
      ctx.beginPath();
      for (let i = 0; i < count; i++) if (!eye[i]) ctx.roundRect(L.x[i], L.y[i], dot, dot, radius);
      ctx.fill();
      for (let i = 0; i < count; i++) {
        if (eye[i]) {
          place(1, 0, 0, 1, x[i] + half, y[i] + half);
          fillEye();
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    // Landed pieces: dots share one fill, eyes are one transform each.
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      if (!eye[i] && clock - starts[i] >= PIECE_IN) ctx.roundRect(x[i], y[i], dot, dot, radius);
    }
    ctx.fill();
    for (let i = 0; i < count; i++) {
      if (eye[i] && clock - starts[i] >= PIECE_IN) {
        place(1, 0, 0, 1, x[i] + half, y[i] + half);
        fillEye();
      }
    }

    // The wavefront each piece waits for, drawn faintly while it moves.
    const q = clock / SPREAD;
    if (q > 0 && q < 1 && (variant === "ripple" || variant === "scan")) {
      place(1, 0, 0, 1, 0, 0);
      const fade = Math.sin(Math.PI * q);
      if (variant === "ripple") {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.22 * fade;
        ctx.beginPath();
        ctx.arc(ox, oy, q * reach, 0, TAU);
        ctx.stroke();
      } else {
        const yl = q * size;
        const trail = ctx.createLinearGradient(0, yl - SCAN_TRAIL, 0, yl);
        trail.addColorStop(0, "transparent");
        trail.addColorStop(1, ink);
        ctx.globalAlpha = 0.08 * fade;
        ctx.fillStyle = trail;
        ctx.fillRect(0, yl - SCAN_TRAIL, size, SCAN_TRAIL);
        ctx.globalAlpha = 0.3 * fade;
        ctx.fillStyle = ink;
        ctx.fillRect(0, yl - 1, size, 1.5);
      }
      ctx.globalAlpha = 1;
    }

    // Pieces in flight. The per-piece transform is a single setTransform call.
    for (let i = 0; i < count; i++) {
      const t = (clock - starts[i]) / PIECE_IN;
      if (t <= 0 || t >= 1) continue;
      const k = settle(t);
      const isEyePiece = eye[i] === 1;

      if (variant === "ripple") {
        // Pops in place from a round seed.
        ctx.globalAlpha = Math.min(1, t * 4);
        if (isEyePiece) {
          place(k, 0, 0, k, cx[i], cy[i]);
          fillEye();
        } else {
          const s = dot * k;
          place(1, 0, 0, 1, cx[i], cy[i]);
          ctx.beginPath();
          ctx.roundRect(-s / 2, -s / 2, s, s, s / 2 + (radius - s / 2) * k);
          ctx.fill();
        }
      } else if (variant === "smoke") {
        // Firms up while it drifts up into place, under the smoke haze.
        const dy = (1 - k) * cell * SMOKE_DRIFT;
        ctx.globalAlpha = k ** 1.4;
        if (isEyePiece) {
          place(1, 0, 0, 1, cx[i], cy[i] + dy);
          fillEye();
        } else {
          place(1, 0, 0, 1, 0, dy);
          ctx.beginPath();
          ctx.roundRect(x[i], y[i], dot, dot, radius);
          ctx.fill();
        }
      } else if (variant === "scan") {
        // Drops a little way into place as the bar passes over it.
        const dy = -(1 - k) * cell * DROP;
        ctx.globalAlpha = Math.min(1, t * 3);
        if (isEyePiece) {
          place(1, 0, 0, 1, cx[i], cy[i] + dy);
          fillEye();
        } else {
          place(1, 0, 0, 1, 0, dy);
          ctx.beginPath();
          ctx.roundRect(x[i], y[i], dot, dot, radius);
          ctx.fill();
        }
      } else {
        // Swarm: a quadratic curve from the origin, rotated to its heading
        // and squashed/stretched by its speed.
        const u = 1 - k;
        const px = u * u * ox + 2 * u * k * L.qx[i] + k * k * cx[i];
        const py = u * u * oy + 2 * u * k * L.qy[i] + k * k * cy[i];
        const angle = Math.atan2(u * (L.qy[i] - oy) + k * (cy[i] - L.qy[i]), u * (L.qx[i] - ox) + k * (cx[i] - L.qx[i]));
        const rest = Math.round(angle / QUARTER) * QUARTER;
        const rot = rest + (angle - rest) * u * u;
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const v = speedAt(t) * L.d[i];
        const along = 1 + STRETCH * v * (isEyePiece ? EYE_STRETCH : 1);
        const across = 1 / along;
        ctx.globalAlpha = Math.min(1, t * 6);
        if (isEyePiece) {
          // Rotation times scale(along, across), then the origin.
          place(c * along, s * along, -s * across, c * across, px, py);
          fillEye();
        } else {
          const l = dot * along;
          const w = dot * across;
          place(c, s, -s, c, px, py);
          ctx.beginPath();
          ctx.roundRect(-l / 2, -w / 2, l, w, Math.min(w / 2, radius + (w / 2 - radius) * Math.min(1, v * 2)));
          ctx.fill();
        }
      }
    }

    // The plume drifts over the code, so the dots seem to come out of it.
    if (variant === "smoke") drawSmoke(clock, starts, L);
    ctx.globalAlpha = 1;
  }

  function drawSmoke(clock, starts, L) {
    const { size, cell, count, eye, x, y, side, cx, cy } = L;
    const lctx = smokeLayer(size);
    if (!lctx) return;
    const sprite = puffSprite(st.ink);
    lctx.clearRect(0, 0, size, size);

    // A soft haze where each condensing piece is gathering.
    for (let i = 0; i < count; i++) {
      const t = (clock - starts[i]) / PIECE_IN;
      if (t <= 0 || t >= 1) continue;
      const k = settle(t);
      const half = side[i] / 2;
      const haze = (eye[i] ? half * 1.3 : cell * 1.6) * (1.4 - k);
      lctx.globalAlpha = 0.35 * Math.min(1, t * 4) * (1 - k);
      lctx.drawImage(sprite, cx[i] - haze, cy[i] - haze + (1 - k) * cell * SMOKE_DRIFT, haze * 2, haze * 2);
    }

    for (let i = 0; i < PUFFS; i++) {
      const u = (clock - (i / PUFFS) * SMOKE_EMIT) / PUFF_LIFE;
      if (u <= 0 || u >= 1) continue;
      // Rises fast, then slows and spreads as it cools.
      const rise = size * (0.55 + 0.6 * PUFF_H2[i]) * (1 - (1 - u) ** 2);
      const curl = Math.sin(PUFF_H3[i] * TAU + u * 4) * cell * 2.4 * u;
      const px = size / 2 + (PUFF_H1[i] - 0.5) * size * SMOKE_BAND + curl;
      const py = size + cell * 2 - rise;
      const r = cell * (PUFF_START + (PUFF_END - PUFF_START) * u);
      lctx.globalAlpha = PUFF_ALPHA * Math.min(1, u * 6) * (1 - u) ** 1.5;
      lctx.drawImage(sprite, px - r, py - r, r * 2, r * 2);
    }

    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(lctx.canvas, 0, 0, size, size);
  }

  /** Canvas backing store at device resolution, and the CSS size. */
  function resize() {
    st.dpr = Math.max(1, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    canvas.width = Math.round(st.size * st.dpr);
    canvas.height = Math.round(st.size * st.dpr);
    canvas.style.width = `${st.size}px`;
    canvas.setAttribute("width", String(st.size));
    canvas.setAttribute("height", String(st.size));
    st.sizedFor = st.size;
  }

  function ensureLayout() {
    const fallback = DEFAULT_ORIGIN[st.variant === "ripple" ? "ripple" : "swarm"];
    const ox = st.origin?.x ?? fallback[0];
    const oy = st.origin?.y ?? fallback[1];
    const key = `${st.value}\u0000${st.size}\u0000${ox}\u0000${oy}`;
    if (key !== layoutKey || !st.layout) {
      st.layout = buildLayout(st.value, st.size, st.size * ox, st.size * oy);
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
    // From rest, start at full rate: each piece already eases out of rest.
    if (st.clock === 0 || st.clock === TOTAL) st.rate = shown ? 1 : -EXIT_RATE;
    let last = performance.now();
    const goal = shown ? 1 : -EXIT_RATE;
    const tick = (now) => {
      // Real time, so slow frames drop instead of slowing the build. The cap
      // only stops a long stall, like a background tab, from skipping to the end.
      const dt = Math.min(250, now - last);
      last = now;
      // A press mid-run eases the rate into the new direction, so every piece slows, stops and turns back.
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
    if (patch.variant !== undefined && patch.variant !== st.variant) {
      st.variant = patch.variant;
      visual = true;
    }
    if ("origin" in patch) {
      st.origin = patch.origin;
      visual = true;
    }
    if (patch.ink !== undefined && patch.ink !== st.ink) {
      st.ink = patch.ink;
      visual = true;
    }
    if (patch.paper !== undefined && patch.paper !== st.paper) {
      st.paper = patch.paper;
      visual = true;
    }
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
    if (patch.shown !== undefined) {
      const shown = !!patch.shown;
      if (shown !== shownDrawn) {
        shownDrawn = shown;
        st.shown = shown;
        syncAttributes();
        if (!first) animateTo(shown);
      }
    }
  }

  // Start state, before the first paint: built instantly, not animated.
  st.shown = !!options.shown;
  shownDrawn = st.shown;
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
    /** Draws the code at one clock time (0 to TOTAL ms) and stops any running animation. */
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
