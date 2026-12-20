// Static guard for a profile-page build folder (default confirm-bottom-up-v4/final-next). Each rule exists because an
// agent once broke the page that way; the comment on each rule says what happened. Run: node lint.mjs [buildDir]
// Exit 0 = all pass, 1 = a rule failed. Not a UI test: smoke.mjs covers behaviour in the browser.
// Baselines (raw-value counts, size budgets, protected file hashes) live in baseline.json next to this file.
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { brotliCompressSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const dir = resolve(process.argv[2] || join(root, 'confirm-bottom-up-v4/final-next'));
const base = JSON.parse(readFileSync(join(here, 'baseline.json'), 'utf8'));
const ESBUILD = 'F:/projects/NextapCloudflareRebuild/node_modules/esbuild/bin/esbuild';

const read = (f) => readFileSync(join(dir, f), 'utf8');
const html = read('index.html'), css = read('app.css'), js = read('app.js');
const srcCss = read('src/app.css'), srcJs = read('src/app.js');
const results = [];
const rule = (id, why, fn) => {
  let problems;
  try { problems = fn() || []; } catch (e) { problems = ['rule crashed: ' + e.message]; }
  results.push({ id, why, problems });
};

rule('no-inline-images', 'Images embedded as base64 doubled app.js (22 kB to 76 kB compressed) and could not be cached.', () =>
  [['src/app.js', srcJs], ['app.js', js], ['app.css', css], ['src/app.css', srcCss], ['index.html', html]]
    .flatMap(([f, s]) => [...s.matchAll(/data:image\/(?:avif|webp|png|jpe?g|gif);base64,[A-Za-z0-9+/=]{200,}/g)].map(m => `${f}: inline ${m[0].length}-char base64 image; save it under img/ and reference the file`)));

rule('size-budget', 'The page got heavy: every file has a Brotli budget. Raise it in baseline.json only with the owner\'s OK.', () =>
  Object.entries(base.brotliBudget).flatMap(([f, max]) => {
    const n = brotliCompressSync(readFileSync(join(dir, f))).length;
    return n > max ? [`${f}: ${n} B Brotli, budget ${max} B`] : [];
  }));

rule('build-matches-src', 'Agents edited the minified app.js directly, so src and the shipped file drifted. Edit src/, then run the build.', () => {
  const tmp = mkdtempSync(join(process.env.TEMP || 'E:/nextap-tmp', 'guard-'));
  try {
    const out = [];
    for (const f of ['app.js', 'app.css']) {
      execFileSync(process.execPath, [ESBUILD, join(dir, 'src', f), '--minify', `--outfile=${join(tmp, f)}`, '--log-level=error']);
      let built = readFileSync(join(tmp, f), 'utf8');
      if (f === 'app.css') built = built.replace(/url\((["']?)\.\.\//g, 'url($1');
      if (built !== (f === 'app.js' ? js : css)) out.push(`${f} differs from a fresh build of src/${f}; run E:/nextap-tmp/claude-fix/build.sh`);
    }
    return out;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

rule('asset-paths-resolve', 'esbuild kept ../ in url() paths and icons/fonts 404ed; renamed images broke references.', () => {
  const out = [];
  if (/url\((["']?)\.\.\//.test(css)) out.push('app.css: url(../...) path; strip the ../ after minifying');
  const refs = new Set();
  for (const m of css.matchAll(/url\((["']?)([^"')]+)\1\)/g)) refs.add(['app.css', m[2]]);
  for (const s of [html, js]) {
    for (const m of s.matchAll(/(?:src|href|srcset|imagesrcset)=["']([^"']+)["']/g)) m[1].split(',').forEach(p => refs.add(['index.html/app.js', p.trim().split(/\s+/)[0]]));
    for (const m of s.matchAll(/["'(]((?:img|assets)\/[\w./-]+\.(?:avif|webp|png|jpe?g|svg|woff2))/g)) refs.add(['index.html/app.js', m[1]]);
  }
  for (const [from, p] of refs) {
    if (!p || /^(data:|https?:|#|%23|mailto:|tel:|\$\{|javascript:)/.test(p) || p.includes('${')) continue;
    const clean = p.split(/[?#]/)[0];
    if (!clean || clean.endsWith('/')) continue;
    if (!existsSync(join(dir, clean))) out.push(`${from}: ${p} does not exist`);
  }
  return [...new Set(out)];
});

rule('css-blocks-page', 'app.css was made async, so the preloader ended on a slow network and showed an unstyled page, and app.js measured the tab bar without CSS.', () => {
  const out = [];
  const body = html.slice(html.indexOf('<body'));
  if (!/<link rel="stylesheet" href="app\.css">/.test(body.replace(/<noscript>[\s\S]*?<\/noscript>/g, ''))) out.push('index.html: <link rel="stylesheet" href="app.css"> missing from the body (after the preloader)');
  if (/href="app\.css"[^>]*onload=/.test(html) || /onload=[^>]*app\.css/.test(html)) out.push('index.html: app.css loaded with an onload swap (async); keep it a plain stylesheet');
  if (!html.includes(':where(body > :not(#preloader)) { visibility: var(--app-css, hidden); }')) out.push('index.html: the hide-until-CSS rule is missing');
  if (!/--app-css:\s*visible/.test(srcCss)) out.push('src/app.css: :root { --app-css: visible; } missing');
  if (!/<script src="app\.js" defer><\/script>/.test(html)) out.push('index.html: app.js must stay a deferred script');
  return out;
});

rule('three-font-families', 'Font sprawl: only Poppins (display), Open Sans (body), Tajawal (Arabic) plus the preloader monospace stack.', () => {
  const allowed = new Set(base.fontFamilies.map(f => f.toLowerCase()));
  const out = [];
  for (const [f, s] of [['src/app.css', srcCss], ['index.html', html], ['src/app.js', srcJs]]) {
    for (const m of s.matchAll(/font(?:-family)?\s*:[^;{}"`]*?((?:['"][^'"]+['"]\s*,?\s*)+)/g))
      for (const n of m[1].matchAll(/['"]([^'"]+)['"]/g)) if (!allowed.has(n[1].toLowerCase())) out.push(`${f}: font family "${n[1]}" is not allowed`);
  }
  return [...new Set(out)];
});

rule('image-budget', 'An 80 kB AVIF shipped: images are 16 kB max, at most 3 allowed up to 20 kB.', () => {
  const imgs = readdirSync(join(dir, 'img')).filter(f => /\.(avif|webp|png|jpe?g)$/.test(f)).map(f => [f, statSync(join(dir, 'img', f)).size]);
  const over16 = imgs.filter(([, n]) => n > 16384), over20 = imgs.filter(([, n]) => n > 20480);
  const out = over20.map(([f, n]) => `img/${f}: ${n} B, above the 20 kB hard cap`);
  if (over16.length > 3) out.push(`${over16.length} images above 16 kB (max 3): ${over16.map(([f, n]) => `${f}=${n}`).join(', ')}`);
  return out;
});

rule('svg-use-targets', 'A <use href="#id"> with no matching symbol renders nothing (blank icons).', () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const uses = [...(html + srcJs).matchAll(/<use[^>]*href="#([\w-]+)"/g)].map(m => m[1]);
  return [...new Set(uses.filter(u => !ids.has(u)))].map(u => `<use href="#${u}"> has no element with id="${u}"`);
});

rule('regression-patterns', 'Code shapes that broke features before (see baseline.json regressionPatterns for each reason).', () =>
  base.regressionPatterns.flatMap(p => {
    const s = p.file === 'src/app.css' ? srcCss : p.file === 'index.html' ? html : srcJs;
    return new RegExp(p.pattern, 'm').test(s) ? [`${p.file}: ${p.reason}`] : [];
  }));

rule('required-patterns', 'Fixes that were lost before; each must stay in the code (see baseline.json requiredPatterns).', () =>
  base.requiredPatterns.flatMap(p => {
    const s = p.file === 'src/app.css' ? srcCss : p.file === 'index.html' ? html : srcJs;
    return new RegExp(p.pattern, 'm').test(s) ? [] : [`${p.file}: missing. ${p.reason}`];
  }));

rule('tokens-not-raw-values', 'Spacing, sizes and colours come from tokens: the count of raw values may not grow.', () => {
  const noComments = srcCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const counts = {
    rawFontSizePx: (noComments.match(/font-size\s*:\s*\d+(?:\.\d+)?px/g) || []).length + (noComments.match(/\bfont\s*:\s*\d{3}\s+\d+(?:\.\d+)?px/g) || []).length,
    rawHexColour: (noComments.match(/(?<![\w-])#[0-9a-fA-F]{3,8}\b(?=[^{}]*\})/g) || []).length,
  };
  return Object.entries(counts).flatMap(([k, n]) => n > base.rawValueMax[k] ? [`src/app.css: ${k} = ${n}, baseline ${base.rawValueMax[k]}; use a var(--...) token`] : []);
});

rule('protected-files', 'The owner\'s ground-truth files must never change.', () =>
  Object.entries(base.protectedSha256).flatMap(([f, h]) => {
    const p = resolve(root, f);
    if (!existsSync(p)) return [`${f} is missing`];
    const now = createHash('sha256').update(readFileSync(p)).digest('hex');
    return now === h ? [] : [`${f} changed (sha256 ${now.slice(0, 12)})`];
  }));

let failed = 0;
for (const r of results) {
  if (r.problems.length) failed++;
  console.log(`${r.problems.length ? 'FAIL' : 'pass'}  ${r.id}`);
  for (const p of r.problems) console.log(`      - ${p}`);
  if (r.problems.length) console.log(`      why: ${r.why}`);
}
console.log(`\n${results.length - failed}/${results.length} rules pass (${dir})`);
process.exit(failed ? 1 : 0);
