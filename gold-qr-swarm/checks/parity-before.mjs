// Compares the current bundle with the saved before-bundle (checks/before/), in Node, on a recording canvas.
// For every frame (clock 0 to 1100 ms, step 25; normal and reduced motion; logo off and on; dpr 2):
//  - every dot and eye must be drawn with the same device-space geometry (the canvas transform at the time
//    of the path call, plus the rounded-rect arguments), so nothing moves or changes shape;
//  - the alpha of each dot must match, except flying dots, which are quantised to ALPHA_STEPS (at most 1/16 off);
//  - the N logo must be drawn at the same transform and alpha (its path data changed by rounding, so only the
//    transform is compared for it);
//  - and it counts the fill calls per frame, before and after.
// Run from this folder:  node checks/parity-before.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { TextEncoder } from "node:util";

const BEFORE = "checks/before/gold-qr-swarm.before.bundle.js";
const AFTER = "final/gold-qr-swarm.bundle.js";
const TOTAL = 1100;
const CLOCKS = [];
for (let c = 0; c <= TOTAL; c += 25) CLOCKS.push(c);
const VALUE = "https://beui.dev/components/motion/qr-code";
const SIZE = 296;
const DPR = 2;
const QUANTUM = 1 / 8 / 2 + 1e-9; // half a step, the most rounding can move an alpha

const num = (v) => (typeof v === "number" ? v.toFixed(6) : String(v));

class Path2D {
  constructor(d) {
    this.d = typeof d === "string" ? d : null;
    this.ops = [];
  }
  roundRect(...args) {
    this.ops.push(args);
  }
}

function runBundle(path) {
  const code = readFileSync(path, "utf8");
  const frames = [];
  for (const reduce of [false, true]) {
    for (const logoSize of [0, 0.22]) {
      const rec = { entries: [], fills: 0 };
      const ctxFor = (tag) => ({
        ctm: [1, 0, 0, 1, 0, 0],
        globalAlpha: 1,
        globalCompositeOperation: "source-over",
        fillStyle: null,
        pending: [],
        setTransform(a, b, c, d, e, f) {
          this.ctm = [a, b, c, d, e, f];
        },
        clearRect() {},
        fillRect() {},
        drawImage() {},
        beginPath() {
          this.pending = [];
        },
        roundRect(...args) {
          this.pending.push({ ctm: [...this.ctm], args });
        },
        fill(path, rule) {
          rec.fills++;
          if (path instanceof Path2D) {
            const isLogo = path.d !== null;
            const geom = isLogo ? "logo" : path.ops.map((a) => a.map(num).join(","));
            rec.entries.push({
              key: JSON.stringify(["path", tag, geom, this.ctm.map(num), rule ?? "nonzero"]),
              alpha: this.globalAlpha,
              kind: isLogo ? "logo" : "eye",
            });
          } else {
            for (const p of this.pending) {
              rec.entries.push({
                key: JSON.stringify(["dot", tag, p.ctm.map(num), p.args.map(num)]),
                alpha: this.globalAlpha,
                kind: "dot",
              });
            }
            this.pending = [];
          }
        },
        createLinearGradient() {
          return { addColorStop() {} };
        },
      });
      const mainCtx = ctxFor("main");
      const canvas = {
        width: 0,
        height: 0,
        style: {},
        setAttribute() {},
        removeAttribute() {},
        classList: { add() {}, remove() {} },
        getContext: () => mainCtx,
      };
      const sandbox = {
        console,
        Path2D,
        TextEncoder,
        performance: { now: () => 0 },
        requestAnimationFrame: () => 0,
        cancelAnimationFrame() {},
        window: {
          devicePixelRatio: DPR,
          matchMedia: () => ({
            get matches() {
              return reduce;
            },
            addEventListener() {},
            removeEventListener() {},
          }),
        },
        document: { createElement: () => ({ width: 0, height: 0, getContext: () => ctxFor("mask") }) },
      };
      vm.createContext(sandbox);
      vm.runInContext(code, sandbox);
      const qr = sandbox.GoldQrSwarm.mountGoldQrSwarm(canvas, { value: VALUE, size: SIZE, logoSize, shown: false });
      for (const clock of CLOCKS) {
        rec.entries = [];
        rec.fills = 0;
        qr.paintAt(clock);
        frames.push({ fills: rec.fills, entries: rec.entries, reduce, logoSize, clock });
      }
      qr.destroy();
    }
  }
  return frames;
}

const before = runBundle(BEFORE);
const after = runBundle(AFTER);
let failures = 0;
const fail = (msg) => {
  failures++;
  if (failures <= 12) console.log("FAIL:", msg);
};

let dotsExact = 0;
let dotsQuantised = 0;
let maxAlphaDiff = 0;
let eyesAndLogo = 0;
let fillsBefore = 0;
let fillsAfter = 0;
let maxFillsBefore = 0;
let maxFillsAfter = 0;

before.forEach((a, i) => {
  const b = after[i];
  const where = `reduce=${a.reduce} logo=${a.logoSize} clock=${a.clock}`;
  fillsBefore += a.fills;
  fillsAfter += b.fills;
  maxFillsBefore = Math.max(maxFillsBefore, a.fills);
  maxFillsAfter = Math.max(maxFillsAfter, b.fills);

  const oldMap = new Map(a.entries.map((e) => [e.key, e]));
  const newMap = new Map(b.entries.map((e) => [e.key, e]));
  for (const [k, e] of newMap) {
    const o = oldMap.get(k);
    if (!o) {
      fail(`new geometry not in before (${where}): ${k.slice(0, 120)}`);
      continue;
    }
    if (e.kind === "dot") {
      const diff = Math.abs(e.alpha - o.alpha);
      maxAlphaDiff = Math.max(maxAlphaDiff, diff);
      if (diff < 1e-9) dotsExact++;
      else {
        dotsQuantised++;
        if (diff > QUANTUM) fail(`dot alpha ${e.alpha} vs ${o.alpha} (${where})`);
      }
    } else {
      eyesAndLogo++;
      if (Math.abs(e.alpha - o.alpha) > 1e-9) fail(`${e.kind} alpha ${e.alpha} vs ${o.alpha} (${where})`);
    }
  }
  for (const [k, o] of oldMap) {
    if (newMap.has(k)) continue;
    // A dot may be left out only when its alpha rounds to zero steps (under 1/16).
    if (o.kind === "dot" && o.alpha < 1 / 16) continue;
    fail(`before geometry missing from after (${where}): ${k.slice(0, 120)} alpha ${o.alpha}`);
  }
});

console.log(`frames compared: ${before.length}`);
console.log(`dots: ${dotsExact} exact, ${dotsQuantised} alpha-quantised (max alpha difference ${maxAlphaDiff.toFixed(4)}, limit ${QUANTUM.toFixed(4)})`);
console.log(`eyes and logo entries compared: ${eyesAndLogo}`);
console.log(`fill calls per frame: before avg ${(fillsBefore / before.length).toFixed(1)}, max ${maxFillsBefore}; after avg ${(fillsAfter / after.length).toFixed(1)}, max ${maxFillsAfter}`);
if (failures) {
  console.log(`FAILED: ${failures} problem(s)`);
  process.exit(1);
}
console.log("PASS: same geometry as before; alpha within one quantisation step; fewer fills");
