// qr-encode.js: a small QR Code encoder (ISO/IEC 18004) with no dependencies.
// Error correction level M or H, no quiet zone. Numeric, alphanumeric or byte
// mode is picked for the whole text. The matrix is the same as
// uqr's encode(text, { ecc, border: 0 }); checks/parity-check.mjs compares
// the two on many inputs. Level H is used so the centre logo can cover modules.

// Per version 1..40 (index 0 unused).
const TABLES = {
  M: {
    ecPerBlock: Uint8Array.of(0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28),
    blocks: Uint8Array.of(0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49),
    formatBits: 0,
  },
  H: {
    ecPerBlock: Uint8Array.of(0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30),
    blocks: Uint8Array.of(0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81),
    formatBits: 2,
  },
};

const ALNUM_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
const NUMERIC_RE = /^[0-9]*$/;
const ALNUM_RE = /^[A-Z0-9 $%*+./:-]*$/;
const GF_POLY = 285; // 0x11D without its top bit

const MODE_NUMERIC = 0;
const MODE_ALNUM = 1;
const MODE_BYTE = 2;
const MODE_INDICATOR = [1, 2, 4];
// Character-count field widths: versions 1-9, 10-26, 27-40.
const COUNT_BITS = [
  [10, 12, 14],
  [9, 11, 13],
  [8, 16, 16],
];

/** Raw data modules of a version: all modules minus function patterns. */
function rawModules(version) {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    result -= (25 * align - 10) * align - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function dataCodewords(version, table) {
  return Math.floor(rawModules(version) / 8) - table.ecPerBlock[version] * table.blocks[version];
}

function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * GF_POLY);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 2);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor);
  }
  return result;
}

/** Splits the data into blocks, adds Reed-Solomon codes and interleaves them. */
function eccAndInterleave(data, version, table) {
  const numBlocks = table.blocks[version];
  const eccLen = table.ecPerBlock[version];
  const raw = Math.floor(rawModules(version) / 8);
  const numShort = numBlocks - (raw % numBlocks);
  const shortLen = Math.floor(raw / numBlocks);
  const divisor = rsDivisor(eccLen);
  const blocks = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortLen - eccLen + (i < numShort ? 0 : 1));
    k += dat.length;
    const ecc = rsRemainder(dat, divisor);
    if (i < numShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const out = [];
  for (let i = 0; i < blocks[0].length; i++) {
    for (let j = 0; j < numBlocks; j++) {
      if (i !== shortLen - eccLen || j >= numShort) out.push(blocks[j][i]);
    }
  }
  return out;
}

function alignmentPositions(version, n) {
  if (version === 1) return [];
  const align = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (align * 2 - 2)) * 2;
  const result = [6];
  for (let pos = n - 7; result.length < align; pos -= step) result.splice(1, 0, pos);
  return result;
}

function maskInvert(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return ((((x + y) % 2) + ((x * y) % 3)) % 2) === 0;
  }
}

/** Finder-like run history, used by the penalty score. */
function addHistory(len, hist, n) {
  if (hist[0] === 0) len += n;
  for (let k = 6; k > 0; k--) hist[k] = hist[k - 1];
  hist[0] = len;
}

function countPatterns(h) {
  const n = h[1];
  const core = n > 0 && h[2] === n && h[3] === n * 3 && h[4] === n && h[5] === n;
  return (core && h[0] >= n * 4 && h[6] >= n ? 1 : 0) + (core && h[6] >= n * 4 && h[0] >= n ? 1 : 0);
}

/**
 * Encodes text as a QR Code.
 * @param {string} text
 * @param {"M" | "H"} [level="M"]
 * @returns {{ version: number, size: number, mask: number, modules: Uint8Array }}
 *   modules is size*size, row-major, 1 = dark.
 */
export function encodeQr(text, level = "M") {
  const table = TABLES[level];
  if (!table) throw new RangeError(`unsupported level ${level}`);

  // Choose the mode and encode the one segment.
  let mode;
  let count;
  let payload;
  if (NUMERIC_RE.test(text)) {
    mode = MODE_NUMERIC;
    count = text.length;
    payload = [];
    for (let i = 0; i < text.length; ) {
      const len = Math.min(text.length - i, 3);
      payload.push([parseInt(text.substring(i, i + len), 10), len * 3 + 1]);
      i += len;
    }
  } else if (ALNUM_RE.test(text)) {
    mode = MODE_ALNUM;
    count = text.length;
    payload = [];
    let i = 0;
    for (; i + 2 <= text.length; i += 2) {
      payload.push([ALNUM_CHARSET.indexOf(text[i]) * 45 + ALNUM_CHARSET.indexOf(text[i + 1]), 11]);
    }
    if (i < text.length) payload.push([ALNUM_CHARSET.indexOf(text[i]), 6]);
  } else {
    mode = MODE_BYTE;
    const utf8 = new TextEncoder().encode(text);
    count = utf8.length;
    payload = Array.from(utf8, (b) => [b, 8]);
  }
  const payloadBits = payload.reduce((sum, [, len]) => sum + len, 0);

  let version = 1;
  for (; ; version++) {
    const tier = version <= 9 ? 0 : version <= 26 ? 1 : 2;
    const ccBits = COUNT_BITS[mode][tier];
    const fits = count < 1 << ccBits;
    const used = 4 + ccBits + payloadBits;
    if (fits && used <= dataCodewords(version, table) * 8) break;
    if (version >= 40) throw new RangeError("Data too long");
  }

  const bits = [];
  const put = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  const tier = version <= 9 ? 0 : version <= 26 ? 1 : 2;
  put(MODE_INDICATOR[mode], 4);
  put(count, COUNT_BITS[mode][tier]);
  for (const [val, len] of payload) put(val, len);

  const capacity = dataCodewords(version, table) * 8;
  put(0, Math.min(4, capacity - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 236; bits.length < capacity; pad ^= 236 ^ 17) put(pad, 8);
  const codewords = new Array(bits.length / 8).fill(0);
  for (let i = 0; i < bits.length; i++) codewords[i >>> 3] |= bits[i] << (7 - (i & 7));

  // Function patterns.
  const n = version * 4 + 17;
  const modules = new Uint8Array(n * n);
  const fn = new Uint8Array(n * n);
  const set = (x, y, dark) => {
    modules[y * n + x] = dark ? 1 : 0;
    fn[y * n + x] = 1;
  };
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        const xx = cx + dx;
        const yy = cy + dy;
        if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, dist !== 2 && dist !== 4);
      }
    }
  };
  const alignment = (cx, cy) => {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  };
  const drawFormat = (mask) => {
    const data = (table.formatBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 1335);
    const fmt = ((data << 10) | rem) ^ 21522;
    const bit = (i) => (fmt >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, 1);
  };
  const drawVersion = () => {
    if (version < 7) return;
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 7973);
    const vbits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const color = (vbits >>> i) & 1;
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, color);
      set(b, a, color);
    }
  };

  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  finder(3, 3);
  finder(n - 4, 3);
  finder(3, n - 4);
  const positions = alignmentPositions(version, n);
  const last = positions.length - 1;
  for (let i = 0; i < positions.length; i++) {
    for (let j = 0; j < positions.length; j++) {
      if (!((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0))) {
        alignment(positions[i], positions[j]);
      }
    }
  }
  drawFormat(0);
  drawVersion();

  // Data: zigzag from the bottom right.
  const all = eccAndInterleave(codewords, version, table);
  let k = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? n - 1 - vert : vert;
        if (!fn[y * n + x] && k < all.length * 8) {
          modules[y * n + x] = (all[k >>> 3] >>> (7 - (k & 7))) & 1;
          k++;
        }
      }
    }
  }

  const applyMask = (mask) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (!fn[y * n + x] && maskInvert(mask, x, y)) modules[y * n + x] ^= 1;
      }
    }
  };

  const penalty = () => {
    let result = 0;
    const hist = new Int32Array(7);
    const terminate = (color, len) => {
      if (color) {
        addHistory(len, hist, n);
        len = 0;
      }
      addHistory(len + n, hist, n);
      return countPatterns(hist);
    };
    // Runs along rows (pass 0) and columns (pass 1).
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a < n; a++) {
        let runColor = 0;
        let runLen = 0;
        hist.fill(0);
        for (let b = 0; b < n; b++) {
          const m = pass === 0 ? modules[a * n + b] : modules[b * n + a];
          if (m === runColor) {
            runLen++;
            if (runLen === 5) result += 3;
            else if (runLen > 5) result++;
          } else {
            addHistory(runLen, hist, n);
            if (!runColor) result += countPatterns(hist) * 40;
            runColor = m;
            runLen = 1;
          }
        }
        result += terminate(runColor, runLen) * 40;
      }
    }
    for (let y = 0; y < n - 1; y++) {
      for (let x = 0; x < n - 1; x++) {
        const c = modules[y * n + x];
        if (c === modules[y * n + x + 1] && c === modules[(y + 1) * n + x] && c === modules[(y + 1) * n + x + 1]) {
          result += 3;
        }
      }
    }
    let dark = 0;
    for (let i = 0; i < n * n; i++) dark += modules[i];
    const total = n * n;
    result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
    return result;
  };

  // Try all 8 masks and keep the lowest penalty (the first one on a tie).
  let best = 0;
  let minPenalty = 1e9;
  for (let m = 0; m < 8; m++) {
    applyMask(m);
    drawFormat(m);
    const p = penalty();
    if (p < minPenalty) {
      best = m;
      minPenalty = p;
    }
    applyMask(m);
  }
  applyMask(best);
  drawFormat(best);

  return { version, size: n, mask: best, modules };
}
