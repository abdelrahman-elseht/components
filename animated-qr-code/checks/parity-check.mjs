// Static parity check (no browser, no timing):
//  1. qr-encode.js gives the same matrix as uqr 0.1.3 encode(text, { ecc: "M", border: 0 }).
//  2. The vanilla animation (final/animated-qr-code.js) draws the same geometry, alphas and
//     styles as a line-by-line port of the React draw() in original/qr-code.tsx, for every
//     variant, reduced motion on and off, and a grid of clock times.
// Run from this folder: node parity-check.mjs
import { encode } from "uqr";
import { encodeQr } from "../final/qr-encode.js";
import { mountAnimatedQrCode } from "../final/animated-qr-code.js";

let failures = 0;
const fail = (msg) => {
  failures++;
  if (failures <= 10) console.log("FAIL:", msg);
};

/* ---------- mock canvas (records device-space geometry) ---------- */

const PAPER = "#ffffff";
let sink = null; // the log that receives ops from the side being run
let DPR = 2;
let REDUCE = false;

const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
const styleKey = (s) => (typeof s === "string" ? s : `grad(${s.stops.join(",")})`);

/** A rounded rect in local space -> device sub-path entry. */
const devRR = (o, m) => ({
  pts: [at(m, o.x, o.y), at(m, o.x + o.w, o.y), at(m, o.x + o.w, o.y + o.h), at(m, o.x, o.y + o.h)],
  r: o.r * scaleOf(m),
});

class MockPath2D {
  constructor() {
    this.ops = [];
  }
  roundRect(x, y, w, h, r) {
    this.ops.push({ x, y, w, h, r });
  }
}

class MockCtx {
  constructor(canvas) {
    this.canvas = canvas;
    this.tag = canvas.tag;
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
    this.path = [];
    this.globalAlpha = 1;
    this.fillStyle = "#000000";
    this.strokeStyle = "#000000";
    this.lineWidth = 1;
  }
  rec(op) {
    if (this.tag !== "sprite" && sink) sink.push(op);
  }
  setTransform(a, b, c, d, e, f) {
    this.m = [a, b, c, d, e, f];
  }
  translate(x, y) {
    this.m = mul(this.m, [1, 0, 0, 1, x, y]);
  }
  rotate(t) {
    const c = Math.cos(t);
    const s = Math.sin(t);
    this.m = mul(this.m, [c, s, -s, c, 0, 0]);
  }
  scale(sx, sy) {
    this.m = mul(this.m, [sx, 0, 0, sy, 0, 0]);
  }
  save() {
    this.stack.push({ m: this.m, globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
  }
  restore() {
    const s = this.stack.pop();
    if (!s) return;
    Object.assign(this, s);
  }
  beginPath() {
    this.path = [];
  }
  roundRect(x, y, w, h, r) {
    this.path.push(devRR({ x, y, w, h, r }, this.m));
  }
  arc(x, y, r) {
    this.path.push({ arc: at(this.m, x, y), r: r * scaleOf(this.m) });
  }
  fill(a, b) {
    let rule = "nonzero";
    let subs;
    if (typeof a === "string") {
      rule = a;
      subs = this.path;
    } else if (a instanceof MockPath2D) {
      rule = typeof b === "string" ? b : "nonzero";
      subs = a.ops.map((o) => devRR(o, this.m));
    } else {
      subs = this.path;
    }
    this.rec({ op: "fill", rule, alpha: this.globalAlpha, style: styleKey(this.fillStyle), subs });
  }
  stroke() {
    this.rec({ op: "stroke", alpha: this.globalAlpha, style: styleKey(this.strokeStyle), lw: this.lineWidth * scaleOf(this.m), subs: this.path });
  }
  fillRect(x, y, w, h) {
    this.rec({ op: "rect", alpha: this.globalAlpha, style: styleKey(this.fillStyle), pts: devRR({ x, y, w, h, r: 0 }, this.m).pts, full: x === 0 && y === 0 && w > 0 && h > 0 && this.canvas.tag === "main" });
  }
  clearRect() {
    // Not recorded: the new version clears and paints the paper with CSS; the port paints it.
  }
  drawImage(src, dx, dy, dw, dh) {
    this.rec({ op: "image", target: this.tag, src: src.tag, alpha: this.globalAlpha, pts: devRR({ x: dx, y: dy, w: dw, h: dh, r: 0 }, this.m).pts });
  }
  createRadialGradient() {
    return { stops: [], addColorStop(o, c) { this.stops.push(`${o}:${c}`); } };
  }
  createLinearGradient() {
    return { stops: [], addColorStop(o, c) { this.stops.push(`${o}:${c}`); } };
  }
}

class MockCanvas {
  constructor(tag = "pending") {
    this.tag = tag;
    this.width = 0;
    this.height = 0;
    this.style = {};
    this.attrs = {};
    this.classes = new Set();
    this.classList = {
      add: (c) => this.classes.add(c),
      remove: (c) => this.classes.delete(c),
    };
    this.ctx = null;
  }
  getContext() {
    if (!this.ctx) {
      if (this.tag === "pending") this.tag = this.width === 96 ? "sprite" : "layer";
      this.ctx = new MockCtx(this);
    }
    return this.ctx;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
}

globalThis.Path2D = MockPath2D;
// The parity check only paints at fixed clock times, so no frame is ever requested.
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.document = { createElement: () => new MockCanvas("pending") };
globalThis.window = {
  get devicePixelRatio() {
    return DPR;
  },
  matchMedia: () => ({ get matches() { return REDUCE; }, addEventListener() {}, removeEventListener() {} }),
};

/* ---------- 1. encoder vs uqr ---------- */

function encoderCase(text) {
  const ref = encode(text, { ecc: "M", border: 0 });
  const mine = encodeQr(text);
  if (mine.size !== ref.size) return fail(`size ${mine.size} vs ${ref.size} for ${JSON.stringify(text.slice(0, 30))}`);
  if (mine.mask !== ref.maskPattern) return fail(`mask ${mine.mask} vs ${ref.maskPattern} for ${JSON.stringify(text.slice(0, 30))}`);
  for (let y = 0; y < ref.size; y++) {
    for (let x = 0; x < ref.size; x++) {
      if ((mine.modules[y * ref.size + x] === 1) !== ref.data[y][x]) {
        return fail(`module (${x},${y}) differs for ${JSON.stringify(text.slice(0, 30))}`);
      }
    }
  }
  return true;
}

let encoderCases = 0;
for (const text of ["https://example.com", "12345", "HELLO WORLD", "A", " ", "héllo wörld ✓", "https://beui.dev/components/motion/qr-code?ref=faq&x=1"]) {
  encoderCase(text);
  encoderCases++;
}
// Random strings across the three modes and the length range of versions 1..~20.
let seed = 12345;
const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
const sets = [
  "0123456789",
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",
  "abcdefghijklmnopqrstuvwxyz0123456789 ",
  "abcXYZ019 éüß✓𝄞/",
];
for (let n = 0; n < 400; n++) {
  const set = sets[n % sets.length];
  const len = 1 + Math.floor(rnd() * (n < 300 ? 120 : 500));
  let text = "";
  for (let i = 0; i < len; i++) text += [...set][Math.floor(rnd() * [...set].length)];
  encoderCase(text);
  encoderCases++;
}
console.log(`encoder: ${encoderCases} inputs compared with uqr`);

/* ---------- 2. animation draw vs port of the React draw() ---------- */

// Constants and helpers, as in original/qr-code.tsx.
const QUIET = 2, SPREAD = 600, PIECE_IN = 500, TOTAL = SPREAD + PIECE_IN, JITTER = 70;
const BEND = 0.14, BEND_SPREAD = 0.12, STRETCH = 1.3, EYE_STRETCH = 0.2, DROP = 1.6, SCAN_TRAIL = 28;
const PUFFS = 90, PUFF_LIFE = 560, SMOKE_EMIT = SPREAD * 0.9, SMOKE_BAND = 0.75, PUFF_START = 1.4, PUFF_END = 3.6;
const PUFF_ALPHA = 0.22, SMOKE_DRIFT = 1, SMOKE_RES = 0.5, TAU = Math.PI * 2, QUARTER = Math.PI / 2;
const OMEGA = 7, SETTLE_END = 1 - (1 + OMEGA) * Math.exp(-OMEGA), REDUCED_MS = 200;
const DEFAULT_ORIGIN = { swarm: { x: 0.5, y: 1 }, ripple: { x: 0.5, y: 0.5 } };
const settle = (t) => (1 - (1 + OMEGA * t) * Math.exp(-OMEGA * t)) / SETTLE_END;
const speedAt = (t) => OMEGA * t * Math.exp(1 - OMEGA * t);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function hash(n) {
  let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  t ^= t >>> 13;
  t = Math.imul(t, 0xc2b2ae35);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}
const puffSprites = new Map();
function puffSprite(ink) {
  const cached = puffSprites.get(ink);
  if (cached) return cached;
  const s = 96;
  const sprite = document.createElement("canvas");
  sprite.width = s;
  sprite.height = s;
  const g = sprite.getContext("2d");
  const fall = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  fall.addColorStop(0, "rgba(0,0,0,1)");
  g.fillStyle = fall;
  g.fillRect(0, 0, s, s);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = ink;
  g.fillRect(0, 0, s, s);
  puffSprites.set(ink, sprite);
  return sprite;
}
const smokeLayers = new Map();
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
function drawSmoke(ctx, layout, clock, ink) {
  const { size, cell, pieces } = layout;
  const lctx = smokeLayer(size);
  if (!lctx) return;
  const sprite = puffSprite(ink);
  lctx.clearRect(0, 0, size, size);
  for (const p of pieces) {
    const t = (clock - pieceStart(p, "smoke", size)) / PIECE_IN;
    if (t <= 0 || t >= 1) continue;
    const k = settle(t);
    const half = p.side / 2;
    const haze = (p.eye ? half * 1.3 : cell * 1.6) * (1.4 - k);
    lctx.globalAlpha = 0.35 * Math.min(1, t * 4) * (1 - k);
    lctx.drawImage(sprite, p.x + half - haze, p.y + half - haze + (1 - k) * cell * SMOKE_DRIFT, haze * 2, haze * 2);
  }
  for (let i = 0; i < PUFFS; i++) {
    const age = clock - (i / PUFFS) * SMOKE_EMIT;
    const u = age / PUFF_LIFE;
    if (u <= 0 || u >= 1) continue;
    const h1 = hash(i * 3 + 1), h2 = hash(i * 3 + 2), h3 = hash(i * 3 + 3);
    const rise = size * (0.55 + 0.6 * h2) * (1 - (1 - u) ** 2);
    const curl = Math.sin(h3 * TAU + u * 4) * cell * 2.4 * u;
    const x = size / 2 + (h1 - 0.5) * size * SMOKE_BAND + curl;
    const y = size + cell * 2 - rise;
    const r = cell * (PUFF_START + (PUFF_END - PUFF_START) * u);
    lctx.globalAlpha = PUFF_ALPHA * Math.min(1, u * 6) * (1 - u) ** 1.5;
    lctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(lctx.canvas, 0, 0, size, size);
}
function pieceStart(p, variant, size) {
  if (variant === "scan") return clamp01((p.y + p.side / 2) / size) * SPREAD;
  if (variant === "smoke") return (1 - clamp01((p.y + p.side / 2) / size)) * (SPREAD - JITTER) + p.r * JITTER;
  if (variant === "ripple") return p.d * SPREAD;
  return p.d * (SPREAD - JITTER) + p.r * JITTER;
}
function isEye(x, y, n) {
  return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
}
function buildLayoutPort(value, size, origin) {
  const { data, size: n } = encode(value || " ", { ecc: "M", border: 0 });
  const cell = Math.max(2, Math.floor(size / (n + QUIET * 2)));
  const gap = Math.max(1, Math.round(cell * 0.12));
  const dot = cell - gap;
  const start = Math.round((size - n * cell) / 2);
  const ox = origin.x * size;
  const oy = origin.y * size;
  const pieces = [];
  const add = (eye, x, y, side, seed) => {
    pieces.push({ eye, x, y, side, d: Math.hypot(x + side / 2 - ox, y + side / 2 - oy), r: hash(seed) });
  };
  const eyeSide = cell * 7 - gap;
  const far = start + (n - 7) * cell;
  add(true, start, start, eyeSide, -1);
  add(true, far, start, eyeSide, -2);
  add(true, start, far, eyeSide, -3);
  data.forEach((row, y) => row.forEach((dark, x) => {
    if (dark && !isEye(x, y, n)) add(false, start + x * cell, start + y * cell, dot, y * n + x);
  }));
  const reach = Math.max(1, ...pieces.map((p) => p.d));
  for (const p of pieces) p.d /= reach;
  return { cell, dot, radius: dot * 0.32, pieces, reach, ox, oy, size };
}
function drawEye(ctx, x, y, side, cell, radius) {
  const r = cell * 2;
  ctx.beginPath();
  ctx.roundRect(x, y, side, side, r);
  ctx.roundRect(x + cell, y + cell, side - cell * 2, side - cell * 2, r - cell);
  ctx.fill("evenodd");
  ctx.beginPath();
  ctx.roundRect(x + cell * 2, y + cell * 2, side - cell * 4, side - cell * 4, Math.max(radius, r - cell * 2));
  ctx.fill();
}
/** The draw() of original/qr-code.tsx, ported line by line. */
function drawPort(ctx, layout, clock, variant, reduce, ink, paper) {
  const { cell, dot, radius, pieces, reach, ox, oy, size } = layout;
  ctx.globalAlpha = 1;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = ink;
  if (reduce) {
    ctx.globalAlpha = clock / TOTAL;
    ctx.beginPath();
    for (const p of pieces) if (!p.eye) ctx.roundRect(p.x, p.y, dot, dot, radius);
    ctx.fill();
    for (const p of pieces) if (p.eye) drawEye(ctx, p.x, p.y, p.side, cell, radius);
    ctx.globalAlpha = 1;
    return;
  }
  ctx.beginPath();
  for (const p of pieces) {
    if (!p.eye && clock - pieceStart(p, variant, size) >= PIECE_IN) ctx.roundRect(p.x, p.y, dot, dot, radius);
  }
  ctx.fill();
  for (const p of pieces) {
    if (p.eye && clock - pieceStart(p, variant, size) >= PIECE_IN) drawEye(ctx, p.x, p.y, p.side, cell, radius);
  }
  const q = clock / SPREAD;
  if (q > 0 && q < 1 && (variant === "ripple" || variant === "scan")) {
    ctx.save();
    const fade = Math.sin(Math.PI * q);
    if (variant === "ripple") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.22 * fade;
      ctx.beginPath();
      ctx.arc(ox, oy, q * reach, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const y = q * size;
      const trail = ctx.createLinearGradient(0, y - SCAN_TRAIL, 0, y);
      trail.addColorStop(0, "transparent");
      trail.addColorStop(1, ink);
      ctx.globalAlpha = 0.08 * fade;
      ctx.fillStyle = trail;
      ctx.fillRect(0, y - SCAN_TRAIL, size, SCAN_TRAIL);
      ctx.globalAlpha = 0.3 * fade;
      ctx.fillStyle = ink;
      ctx.fillRect(0, y - 1, size, 1.5);
    }
    ctx.restore();
  }
  for (const p of pieces) {
    const t = (clock - pieceStart(p, variant, size)) / PIECE_IN;
    if (t <= 0 || t >= 1) continue;
    const k = settle(t);
    const half = p.side / 2;
    const cx = p.x + half;
    const cy = p.y + half;
    ctx.save();
    if (variant === "ripple") {
      ctx.globalAlpha = Math.min(1, t * 4);
      ctx.translate(cx, cy);
      if (p.eye) {
        ctx.scale(k, k);
        drawEye(ctx, -half, -half, p.side, cell, radius);
      } else {
        const s = dot * k;
        ctx.beginPath();
        ctx.roundRect(-s / 2, -s / 2, s, s, s / 2 + (radius - s / 2) * k);
        ctx.fill();
      }
    } else if (variant === "smoke") {
      ctx.globalAlpha = k ** 1.4;
      ctx.translate(0, (1 - k) * cell * SMOKE_DRIFT);
      if (p.eye) drawEye(ctx, p.x, p.y, p.side, cell, radius);
      else {
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, dot, dot, radius);
        ctx.fill();
      }
    } else if (variant === "scan") {
      ctx.globalAlpha = Math.min(1, t * 3);
      ctx.translate(0, -(1 - k) * cell * DROP);
      if (p.eye) drawEye(ctx, p.x, p.y, p.side, cell, radius);
      else {
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, dot, dot, radius);
        ctx.fill();
      }
    } else {
      const dx = cx - ox;
      const dy = cy - oy;
      const side = dx < 0 ? 1 : -1;
      const bend = (BEND + BEND_SPREAD * p.r) * side;
      const qx = ox + dx / 2 + dy * bend;
      const qy = oy + dy / 2 - dx * bend;
      const u = 1 - k;
      const x = u * u * ox + 2 * u * k * qx + k * k * cx;
      const y = u * u * oy + 2 * u * k * qy + k * k * cy;
      const angle = Math.atan2(u * (qy - oy) + k * (cy - qy), u * (qx - ox) + k * (cx - qx));
      const rest = Math.round(angle / QUARTER) * QUARTER;
      const v = speedAt(t) * p.d;
      const along = 1 + STRETCH * v * (p.eye ? EYE_STRETCH : 1);
      const across = 1 / along;
      ctx.globalAlpha = Math.min(1, t * 6);
      ctx.translate(x, y);
      ctx.rotate(rest + (angle - rest) * (1 - k) ** 2);
      if (p.eye) {
        ctx.scale(along, across);
        drawEye(ctx, -half, -half, p.side, cell, radius);
      } else {
        const l = dot * along;
        const w = dot * across;
        ctx.beginPath();
        ctx.roundRect(-l / 2, -w / 2, l, w, Math.min(w / 2, radius + (w / 2 - radius) * Math.min(1, v * 2)));
        ctx.fill();
      }
    }
    ctx.restore();
  }
  if (variant === "smoke") drawSmoke(ctx, layout, clock, ink);
  ctx.globalAlpha = 1;
}

/* ---------- comparison ---------- */

function same(a, b, path) {
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) ? null : `${path}: ${a} vs ${b}`;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return `${path}: length ${a.length} vs ${b.length}`;
    for (let i = 0; i < a.length; i++) {
      const d = same(a[i], b[i], `${path}[${i}]`);
      if (d) return d;
    }
    return null;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      const d = same(a[k], b[k], `${path}.${k}`);
      if (d) return d;
    }
    return null;
  }
  return a === b ? null : `${path}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
}

const keepOps = (log) => log.filter((op) => !(op.op === "rect" && op.full));

const VARIANTS = ["swarm", "ripple", "scan", "smoke"];
const CLOCKS = [0, 37, 150, 333, 450, 599, 600, 640, 777, 900, 1049, 1099, 1100];
const VALUES = ["https://example.com", "12345", "HELLO WORLD", "héllo wörld ✓", "https://beui.dev/components/motion/qr-code?x=1&y=2"];
const SIZES = [296, 180];

let drawCases = 0;
let drawOps = 0;
for (const reduce of [false, true]) {
  REDUCE = reduce;
  for (const size of SIZES) {
    for (const value of VALUES) {
      // The encoder must agree before the draw can.
      const port = buildLayoutPort(value, size, DEFAULT_ORIGIN.swarm);
      for (const variant of VARIANTS) {
        for (const clock of CLOCKS) {
          drawCases++;
          const origin = DEFAULT_ORIGIN[variant === "ripple" ? "ripple" : "swarm"];

          // Port side.
          const portCanvas = new MockCanvas("main");
          const portCtx = portCanvas.getContext();
          // The React component scales the context once, in its resize effect.
          portCtx.scale(DPR, DPR);
          const portLayout = buildLayoutPort(value, size, origin);
          const portLog = [];
          sink = portLog;
          drawPort(portCtx, portLayout, clock, variant, reduce, "#0a0a0a", PAPER);

          // New side: mount, drop the mount's own paint, then paint at this clock.
          const canvas = new MockCanvas("main");
          const newLog = [];
          sink = newLog;
          const qr = mountAnimatedQrCode(canvas, { value, shown: false, variant, size, ink: "#0a0a0a", paper: PAPER, origin: undefined });
          newLog.length = 0;
          qr.paintAt(clock);
          qr.destroy();
          sink = null;

          const a = keepOps(portLog);
          const b = keepOps(newLog);
          drawOps += a.length;
          const d = same(a, b, `${variant}/${reduce ? "reduce" : "normal"}/size${size}/clock${clock}/len${value.length}`);
          if (d) fail(d);
        }
      }
      void port;
    }
  }
}
REDUCE = false;
console.log(`draw: ${drawCases} frames compared, ${drawOps} port ops matched against the vanilla draw`);

if (failures) {
  console.log(`FAILED: ${failures} mismatch(es)`);
  process.exitCode = 1;
} else {
  console.log("PASS: encoder matches uqr; vanilla draw matches the React draw port");
}
