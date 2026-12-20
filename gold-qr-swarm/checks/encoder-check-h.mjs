// Checks final/qr-encode.js at level H against uqr 0.1.3 (the same reference the animated-qr-code check uses).
// Run from this folder:  node checks/encoder-check-h.mjs
// Needs the node_modules of ../../animated-qr-code (uqr 0.1.3). Nothing is installed here.
import { encode } from "../../animated-qr-code/node_modules/uqr/dist/index.mjs";
import { encodeQr } from "../final/qr-encode.js";

let failures = 0;
let cases = 0;
let thrown = 0;
const fail = (msg) => {
  failures++;
  if (failures <= 10) console.log("FAIL:", msg);
};

function check(text) {
  cases++;
  let ref;
  try {
    ref = encode(text, { ecc: "H", border: 0 });
  } catch {
    ref = null;
  }
  let mine;
  try {
    mine = encodeQr(text, "H");
  } catch {
    mine = null;
  }
  const label = JSON.stringify(text.slice(0, 40)) + ` (${text.length} chars)`;
  if (!ref && !mine) {
    thrown++;
    return;
  }
  if (!ref || !mine) return fail(`one side threw for ${label}: uqr ${ref ? "ok" : "threw"}, mine ${mine ? "ok" : "threw"}`);
  if (mine.size !== ref.size) return fail(`size ${mine.size} vs ${ref.size} for ${label}`);
  if (mine.mask !== ref.maskPattern) return fail(`mask ${mine.mask} vs ${ref.maskPattern} for ${label}`);
  const n = ref.size;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if ((mine.modules[y * n + x] === 1) !== ref.data[y][x]) return fail(`module (${x},${y}) differs for ${label}`);
    }
  }
}

// Fixed cases: the logo default, URLs, the three modes, and Unicode.
for (const text of [
  "https://beui.dev/components/motion/qr-code",
  "https://example.com",
  "12345",
  "HELLO WORLD",
  "A",
  " ",
  "héllo wörld ✓",
  "https://beui.dev/components/motion/qr-code?ref=faq&x=1",
]) {
  check(text);
}

// Seeded random strings in all three modes and byte mode, across the lengths that fit level H.
let seed = 987654;
const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
const sets = [
  "0123456789",
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",
  "abcdefghijklmnopqrstuvwxyz0123456789-._~:/?#[]@!$&'()*+,;=",
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 é✓",
];
for (const set of sets) {
  for (let len = 1; len <= 900; len += 1 + Math.floor(rnd() * 13)) {
    let s = "";
    for (let i = 0; i < len; i++) s += [...set][Math.floor(rnd() * [...set].length)];
    check(s);
  }
}
// Long URL-like strings near the top of the level-H range.
for (let len = 300; len <= 800; len += 50) check("https://example.com/" + "a".repeat(len));

console.log(`cases: ${cases}, both refuse (too long): ${thrown}`);
if (failures) {
  console.log(`FAILED: ${failures} mismatch(es)`);
  process.exit(1);
}
console.log("PASS: level H encoder matches uqr 0.1.3 ecc H");
