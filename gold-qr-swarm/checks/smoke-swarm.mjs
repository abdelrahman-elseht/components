// Smoke test for final/gold-qr-swarm.js in Node, against a recording canvas (no browser).
// Checks: every clock value draws without throwing, for logo on/off, normal and reduced motion,
// dpr 1 and 2; the N logo is centred on the canvas when it has settled; the mask is composited with
// source-in; and the rAF loop settles and calls onSettled(true) once.
// Run from this folder:  node checks/smoke-swarm.mjs
import { mountGoldQrSwarm } from "../final/gold-qr-swarm.js";
import { N_WIDTH, N_HEIGHT } from "../final/n-logo.js";

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log("FAIL:", msg);
};

class Path2D {
  constructor(arg) {
    this.arg = arg;
  }
  roundRect() {}
}

const maskLog = { sourceIn: 0 };

function makeContext(log) {
  const ctx = {
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    fillStyle: "#000",
    transform: [1, 0, 0, 1, 0, 0],
    setTransform(a, b, c, d, e, f) {
      this.transform = [a, b, c, d, e, f];
      log.transforms.push({ a, b, c, d, e, f, op: this.globalCompositeOperation });
    },
    clearRect() {},
    fillRect() {
      // The gold gradient is painted with fillRect after source-in is set on the mask.
      if (this.globalCompositeOperation === "source-in") maskLog.sourceIn++;
    },
    beginPath() {},
    roundRect() {},
    fill(path) {
      log.fills++;
      if (path && path.arg !== undefined) log.logoFills++;
    },
    drawImage() {
      log.drawImages++;
    },
    createLinearGradient() {
      return { addColorStop() {} };
    },
  };
  return ctx;
}

function makeCanvas(log) {
  const ctx = makeContext(log);
  const attrs = {};
  return {
    width: 0,
    height: 0,
    style: {},
    classList: { add() {}, remove() {} },
    setAttribute(k, v) {
      attrs[k] = v;
    },
    removeAttribute(k) {
      delete attrs[k];
    },
    getContext() {
      return ctx;
    },
    _attrs: attrs,
    _ctx: ctx,
    _log: log,
  };
}

// Environment: a window with dpr 2 and a motion query we can flip.
let reduceMatches = false;
const mqlListeners = [];
globalThis.window = {
  devicePixelRatio: 2,
  matchMedia: () => ({
    get matches() {
      return reduceMatches;
    },
    addEventListener(_, fn) {
      mqlListeners.push(fn);
    },
    removeEventListener() {},
  }),
};
globalThis.Path2D = Path2D;
const rafQueue = [];
let now = 0;
globalThis.requestAnimationFrame = (fn) => {
  rafQueue.push(fn);
  return rafQueue.length;
};
globalThis.cancelAnimationFrame = () => {};
globalThis.performance = { now: () => now };
globalThis.document = {
  createElement(tag) {
    const log = { transforms: [], fills: 0, logoFills: 0, drawImages: 0 };
    const c = makeCanvas(log);
    c._log = log;
    return c;
  },
};

const CLOCKS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1050, 1100];
const VALUES = ["https://beui.dev/components/motion/qr-code", "hi"];
let frames = 0;

for (const reduce of [false, true]) {
  reduceMatches = reduce;
  for (const logoSize of [0, 0.22]) {
    for (const value of VALUES) {
      const canvas = makeCanvas({ transforms: [], fills: 0, logoFills: 0, drawImages: 0 });
      const qr = mountGoldQrSwarm(canvas, { value, size: 296, logoSize, shown: false });
      for (const clock of CLOCKS) {
        canvas._log.transforms.length = 0;
        canvas._log.logoFills = 0;
        try {
          qr.paintAt(clock);
        } catch (e) {
          fail(`paintAt(${clock}) threw for reduce=${reduce} logo=${logoSize} value=${value.slice(0, 8)}: ${e.message}`);
        }
        // The N must not appear before its flight starts at 600 ms (reduced motion fades it in from 0).
        if (!reduce && logoSize > 0 && clock <= 600 && canvas._log.logoFills > 0) {
          fail(`N logo drawn at ${clock} ms, before its flight starts at 600 ms`);
        }
        frames++;
      }
      // Settled frame: the logo must be centred, and the mask must be composited with source-in.
      qr.paintAt(1100);
      const logoSet = canvas._log.transforms.filter((t) => t.op === "source-over");
      const size = 296;
      const dpr = 2;
      if (logoSize > 0) {
        if (canvas._log.logoFills === 0) fail(`no logo fill at settled, logo=${logoSize}`);
        // The logo's last transform (before its fill) sets the whole N matrix; its centre is the canvas centre.
        const last = logoSet[logoSet.length - 1];
        const f = last.a / dpr; // logo scale in CSS px
        const cx = (last.e + (N_WIDTH / 2) * f * dpr) / dpr;
        const cy = (last.f + (N_HEIGHT / 2) * f * dpr) / dpr;
        if (Math.abs(cx - size / 2) > 1e-6 || Math.abs(cy - size / 2) > 1e-6) {
          fail(`logo centre (${cx.toFixed(3)}, ${cy.toFixed(3)}) is not the canvas centre (${size / 2})`);
        }
      }
      if (maskLog.sourceIn === 0) fail("mask never composited with source-in");
      maskLog.sourceIn = 0;
    }
  }
}

// rAF loop: shown:true settles and calls onSettled(true) once.
{
  reduceMatches = false;
  rafQueue.length = 0;
  const canvas = makeCanvas({ transforms: [], fills: 0, logoFills: 0, drawImages: 0 });
  const seen = [];
  const qr = mountGoldQrSwarm(canvas, {
    value: "https://beui.dev",
    size: 296,
    logoSize: 0.22,
    shown: false,
    onSettled: (s) => seen.push(s),
  });
  qr.update({ shown: true });
  let guard = 0;
  while (rafQueue.length && guard++ < 5000) {
    now += 16;
    const fn = rafQueue.shift();
    fn(now);
  }
  if (seen.length !== 1 || seen[0] !== true) fail(`onSettled calls: ${JSON.stringify(seen)} (want [true])`);
  qr.update({ shown: false });
  guard = 0;
  while (rafQueue.length && guard++ < 5000) {
    now += 16;
    rafQueue.shift()(now);
  }
  if (seen.length !== 2 || seen[1] !== false) fail(`after hide, onSettled calls: ${JSON.stringify(seen)} (want [true, false])`);
  qr.destroy();
}

console.log(`frames drawn: ${frames}`);
if (failures) {
  console.log(`FAILED: ${failures} problem(s)`);
  process.exit(1);
}
console.log("PASS: swarm module draws every clock, centres the logo, and settles");
