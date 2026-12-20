// UI smoke test for a profile-page build folder (default confirm-bottom-up-v4/final-next), driven the way a customer
// uses it: tap, wait for the animation, check what is on screen. Each check exists because the page once broke that way.
// Run: node smoke.mjs [buildDir] [outDir]   (outDir default E:/nextap-tmp/evidence/smoke/<time>)
// Serves the folder itself on a free port; needs no other server. Writes report.json and screenshots to outDir.
// Exit 0 = every check passed. Static rules live in lint.mjs.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(process.argv[2] || join(here, '../../confirm-bottom-up-v4/final-next'));
const out = resolve(process.argv[3] || `E:/nextap-tmp/evidence/smoke/${new Date().toISOString().replace(/[:.]/g, '-')}`);
const { chromium } = createRequire('F:/projects/NextapCloudflareRebuild/package.json')('playwright');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.avif': 'image/avif', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = createServer(async (req, res) => {
  const p = resolve(dir, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!(p + sep).startsWith(dir + sep) && p !== dir) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(p.endsWith(sep) || p === dir ? join(p, 'index.html') : p);
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`;
await mkdir(out, { recursive: true });

const checks = [];
const check = (id, ok, detail) => { checks.push({ id, ok: !!ok, detail }); console.log(`${ok ? 'pass' : 'FAIL'}  ${id}${detail ? '  ' + JSON.stringify(detail) : ''}`); };
const browser = await chromium.launch();

async function newPage({ cssDelayMs = 0, cpu = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: false });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  if (cssDelayMs) await page.route('**/app.css', async route => { await new Promise(r => setTimeout(r, cssDelayMs)); await route.continue(); });
  if (cpu > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
  return { ctx, page, errors, failed };
}
const preloaderGone = page => page.waitForFunction(() => { const p = document.getElementById('preloader'); return !p || getComputedStyle(p).visibility === 'hidden'; }, null, { timeout: 30000 });
// The active tab shows a raised bubble with its icon (a CSS background on .tab-bubble); the other tabs show their icon.
const tabBar = page => page.evaluate(() => {
  const tabs = [...document.querySelectorAll('.tabbar .tab')];
  const active = tabs.findIndex(t => t.getAttribute('aria-current') === 'page');
  return tabs.map((t, i) => {
    const tr = t.getBoundingClientRect(), cx = tr.left + tr.width / 2;
    if (i === active) {
      const b = document.querySelector(`.tab-bubble[data-index="${i}"]`), r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      const ok = +cs.opacity > 0.9 && /url\(/.test(cs.backgroundImage) && Math.abs(r.left + r.width / 2 - cx) < 8 && r.bottom > 0 && r.top < innerHeight;
      return { label: t.getAttribute('aria-label'), active: true, ok, opacity: cs.opacity, dx: Math.round(r.left + r.width / 2 - cx) };
    }
    const icon = t.querySelector('.tab-icon'), r = icon.getBoundingClientRect(), cs = getComputedStyle(icon);
    const ok = r.width > 8 && +cs.opacity > 0.9 && cs.visibility !== 'hidden' && (/url\(/.test(cs.backgroundImage) || icon.querySelector('svg,use,path,img'));
    return { label: t.getAttribute('aria-label'), active: false, ok: !!ok, opacity: cs.opacity };
  });
});
const tabsOk = tabs => tabs.length === 3 && tabs.every(t => t.ok);

// 1. Slow stylesheet: the page must never show unstyled, and app.js must lay out the tab bar with CSS present.
{
  const { ctx, page, errors, failed } = await newPage({ cssDelayMs: 6000 });
  await page.goto(url, { waitUntil: 'commit' });
  const leaks = [];
  for (let t = 0; t < 7000; t += 250) {
    const s = await page.evaluate(() => {
      const cssOn = getComputedStyle(document.documentElement).getPropertyValue('--app-css').trim() === 'visible';
      const vis = [...document.body.children].filter(e => e.id !== 'preloader' && e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility === 'visible').map(e => e.tagName + (e.className ? '.' + String(e.className).split(' ')[0] : ''));
      return { cssOn, vis };
    }).catch(() => null);
    if (s && !s.cssOn && s.vis.length) leaks.push({ t, visible: s.vis.slice(0, 4) });
    await page.waitForTimeout(250);
  }
  check('slow-css: no unstyled content shown', leaks.length === 0, leaks.slice(0, 3));
  await preloaderGone(page);
  await page.waitForTimeout(800);
  const tabs = await tabBar(page);
  check('slow-css: tab bar drawn (active bubble + other icons)', tabsOk(tabs), tabs);
  await page.screenshot({ path: join(out, 'slow-css-home.png') });
  check('slow-css: 0 console errors, 0 failed requests', !errors.length && !failed.length, { errors: errors.slice(0, 3), failed: failed.slice(0, 3) });
  await ctx.close();
}

// 2. Customer flow on a 4x slower CPU: item window, option, add to cart, cart card, receipt Cancel.
{
  const { ctx, page, errors, failed } = await newPage({ cpu: 4 });
  await page.goto(url);
  await preloaderGone(page);
  await page.waitForTimeout(500);
  const tabs = await tabBar(page);
  check('tab bar on Home: active bubble + other icons drawn', tabsOk(tabs), tabs);

  await page.click('.tabbar .tab[data-index="1"]');
  await page.waitForTimeout(900);
  const photo = page.locator('main[aria-label$="catalog"] .product-photo').first();
  await photo.scrollIntoViewIfNeeded();
  await photo.click();
  const dlg = page.locator('dialog.sheet-dialog[open]');
  await dlg.waitFor({ timeout: 5000 });
  await page.waitForTimeout(1500);
  const win = await page.evaluate(() => {
    const s = document.querySelector('.sheet-dialog .sheet').getBoundingClientRect();
    const tab = document.querySelector('.tabbar').getBoundingClientRect();
    const x = document.querySelector('.sheet > .sheet-close').getBoundingClientRect();
    return { top: Math.round(s.top), bottom: Math.round(s.bottom), tabTop: Math.round(tab.top), xTop: Math.round(x.top - s.top), xRight: Math.round(s.right - x.right) };
  });
  check('item window: tall, above the tab bar, X in the top-end corner', win.bottom <= win.tabTop && win.bottom - win.top >= 600 && win.xTop >= 4 && win.xTop <= 20 && win.xRight >= 4 && win.xRight <= 20, win);
  await page.screenshot({ path: join(out, 'item-window.png') });

  const row = page.locator('.sheet .sel-row[role="radio"][aria-checked="false"]:not([aria-disabled="true"])').first();
  const key = await row.getAttribute('data-key');
  await row.click();
  const sameRow = page.locator(`.sheet .sel-row[data-key="${key}"]`);
  const kept = await sameRow.evaluate(el => el.isConnected && el.getAttribute('aria-checked'));
  await page.waitForTimeout(1200);
  const dash = await sameRow.evaluate(el => { const p = el.querySelector('.sel-ctl svg'); return p ? getComputedStyle(p).strokeDashoffset : 'none'; });
  check('option tap: row checked in place and scribble drawn', kept === 'true' && /^0(px)?$/.test(dash), { kept, dash });

  const digits = await page.evaluate(() => {
    const f = document.querySelector('.sheet-total-value flow-number'); if (!f) return null;
    const parts = [...f.shadowRoot.querySelector('.w').children];
    return { reels: f.shadowRoot.querySelectorAll('.slot').length, gaps: parts.slice(1).map((s, i) => Math.round(s.getBoundingClientRect().left - parts[i].getBoundingClientRect().right)) };
  });
  check('price: rolling digits, no gaps or overlaps', digits && digits.reels > 0 && digits.gaps.every(g => Math.abs(g) <= 1.5), digits);

  await page.click('.sheet-foot button:has-text("Add to cart")');
  const flight = await page.evaluate(() => { const g = document.querySelector('.cart-fly'); return g ? g.style.backgroundImage || getComputedStyle(g).backgroundImage : null; });
  check('add to cart: flying photo uses the loaded window photo', !!flight && /url\(/.test(flight), { flight: flight && flight.slice(0, 80) });
  await page.waitForTimeout(1500);
  const badge = await page.locator('#cart-badge flow-number').getAttribute('value');
  check('add to cart: badge shows 1', badge === '1', { badge });

  await page.click('.sheet > .sheet-close');
  await page.waitForTimeout(1200);
  await page.click('.tabbar .tab[data-index="2"]');
  await page.waitForTimeout(1200);
  const card = await page.evaluate(() => {
    const c = document.querySelector('.cart-item'); if (!c) return null;
    const r = c.getBoundingClientRect();
    const btns = [...c.querySelectorAll('button')].map(b => b.getBoundingClientRect());
    const d = c.querySelector('.cart-desc');
    const img = getComputedStyle(c.querySelector('.cart-photo')).backgroundImage;
    return { h: Math.round(r.height), buttonsInside: btns.every(b => b.top >= r.top - 1 && b.bottom <= r.bottom + 1), oneLine: d ? d.scrollHeight <= d.clientHeight + 2 : true, photo: /url\(/.test(img) };
  });
  check('cart card: fixed height, buttons visible, one-line options, photo set', card && card.h === 101 && card.buttonsInside && card.oneLine && card.photo, card);
  await page.screenshot({ path: join(out, 'cart.png') });
  check('tab bar on Cart: active bubble + other icons drawn', tabsOk(await tabBar(page)), await tabBar(page));
  await page.evaluate(() => { const c = document.getElementById('page-cart'); c.scrollTop = c.scrollHeight; });
  await page.waitForTimeout(600);
  check('tab bar on Cart, scrolled to the footer: still drawn', tabsOk(await tabBar(page)), await tabBar(page));
  await page.screenshot({ path: join(out, 'cart-footer.png') });
  await page.evaluate(() => { document.getElementById('page-cart').scrollTop = 0; });

  const pickup = page.locator('.cart-seg[data-mode="2"]');
  await pickup.click();
  await page.waitForTimeout(700);
  await page.locator('.cart-confirm').scrollIntoViewIfNeeded();
  await page.click('.cart-confirm');
  await page.locator('.cf-overlay').waitFor({ timeout: 5000 });
  await page.waitForTimeout(2500);
  const receipt = await page.evaluate(() => {
    const paper = document.querySelector('.cf-overlay .cf-paper, .cf-overlay [class*="paper"]');
    const btn = document.querySelector('.cf-overlay .cf-actions');
    const rows = paper ? [...paper.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()) : [];
    const last = rows.length ? Math.max(...rows.map(e => e.getBoundingClientRect().bottom)) : 0;
    return { lastRowBottom: Math.round(last), buttonsTop: btn ? Math.round(btn.getBoundingClientRect().top) : null };
  });
  await page.screenshot({ path: join(out, 'receipt.png') });
  check('receipt: nothing hidden behind its buttons', receipt.buttonsTop !== null && receipt.lastRowBottom <= receipt.buttonsTop + 1, receipt);
  const itemsBefore = await page.locator('.cart-item').count();
  await page.click('.cf-overlay [data-cf-cancel]');
  await page.waitForTimeout(800);
  const after = { overlay: await page.locator('.cf-overlay').count(), items: await page.locator('.cart-item').count(), url: page.url() };
  check('receipt Cancel: closes and keeps the cart', after.overlay === 0 && after.items === itemsBefore && after.url === url, { itemsBefore, ...after });
  check('flow: 0 console errors, 0 failed requests', !errors.length && !failed.length, { errors: errors.slice(0, 3), failed: failed.slice(0, 3) });
  await ctx.close();
}

await browser.close();
server.close();
const passed = checks.filter(c => c.ok).length;
await writeFile(join(out, 'report.json'), JSON.stringify({ dir, passed, total: checks.length, checks }, null, 2));
console.log(`\n${passed}/${checks.length} checks pass. Evidence: ${out}`);
process.exit(passed === checks.length ? 0 : 1);
