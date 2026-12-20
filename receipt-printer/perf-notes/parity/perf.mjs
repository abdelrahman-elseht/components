// Owns repeated, isolated performance measurements; serving and browser launch belong to run.mjs.
const networkProfiles = {
  fast3g: { latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 },
  slow3g: { latency: 400, downloadThroughput: 62500, uploadThroughput: 62500 },
  none: { latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
};

const median = values => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

function medianRows(rows) {
  const keys = [...new Set(rows.flatMap(row => Object.keys(row || {})))];
  return Object.fromEntries(keys.map(key => {
    const values = rows.map(row => row?.[key]);
    if (values.every(value => typeof value === 'number')) return [key, median(values)];
    if (values.every(value => value && typeof value === 'object' && !Array.isArray(value))) return [key, medianRows(values)];
    return [key, values.find(value => value !== undefined) ?? null];
  }));
}

async function clickFirst(page, selectors) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    if (await locator.count() && await locator.isVisible().catch(() => false)) {
      const box = await locator.boundingBox();
      if (box) {
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        return true;
      }
    }
  }
  return false;
}

async function step(page, label, action) {
  await page.evaluate(name => {
    window.__perfStep = { name, started: null, longTasks: [] };
    window.__perfPointerListener = event => {
      if (window.__perfStep?.name !== name || window.__perfStep.started != null) return;
      window.__perfStep.started = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => { window.__perfStep.ended = performance.now(); }));
    };
    document.addEventListener('pointerdown', window.__perfPointerListener, { once: true });
    if (!window.__perfLongTaskObserver) {
      window.__perfLongTaskObserver = new PerformanceObserver(list => {
        const current = window.__perfStep;
        if (current) current.longTasks.push(...list.getEntries().map(entry => entry.duration));
      });
      try { window.__perfLongTaskObserver.observe({ type: 'longtask', buffered: true }); } catch {}
    }
  }, label);
  await action();
  await page.evaluate(async () => { await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
  return page.evaluate(() => ({ pointerToTwoRafMs: window.__perfStep?.started == null ? null : (window.__perfStep.ended || performance.now()) - window.__perfStep.started,
    longTaskMs: (window.__perfStep?.longTasks || []).reduce((sum, duration) => sum + duration, 0),
    longTaskCount: window.__perfStep?.longTasks.length || 0,
  }));
}

async function runOne({ browser, baseUrl, pagePath, cpu, network, motion, viewport }) {
  const context = await browser.newContext({ viewport, reducedMotion: motion === 'reduce' ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const errors = { console: [], requests: [] };
  page.on('console', message => { if (message.type() === 'error') errors.console.push(message.text()); });
  page.on('pageerror', error => errors.console.push(error.message));
  page.on('requestfailed', request => errors.requests.push(`${request.url()}: ${request.failure()?.errorText || 'failed'}`));
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...networkProfiles[network], connectionType: network === 'none' ? 'none' : 'cellular3g' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu || 1 });
  await cdp.send('Performance.enable');
  const resourceBytes = [];
  cdp.on('Network.loadingFinished', event => resourceBytes.push(event.encodedDataLength || 0));

  const loadStart = Date.now();
  let load;
  try {
    await page.goto(new URL(pagePath, baseUrl).href, { waitUntil: 'load', timeout: 180000 });
    load = await page.evaluate(async () => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const readyStart = performance.now();
      const tabbar = document.querySelector('.tabbar');
      let tapReadyMs = null;
      if (tabbar) {
        const rect = tabbar.getBoundingClientRect();
        const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
        while (performance.now() - readyStart < 30000) {
          if (document.elementFromPoint(x, y)?.closest('.tabbar')) { tapReadyMs = performance.now() - readyStart; break; }
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      }
      return { fcpMs: fcp?.startTime ?? null, loadMs: nav?.loadEventEnd || performance.now(), tapReadyMs };
    });
    load.transferBytes = resourceBytes.reduce((sum, value) => sum + value, 0);
    load.longTaskMs = await page.evaluate(() => performance.getEntriesByType('longtask').reduce((sum, entry) => sum + entry.duration, 0));
    load.elapsedMs = Date.now() - loadStart;
  } catch (error) {
    if (error.name === 'TimeoutError' || /timeout/i.test(error.message)) load = { timedOut: true };
    else throw error;
  }

  const interactions = {};
  const runStep = async (name, action) => { interactions[name] = await step(page, name, action); };
  await runStep('open catalog tab', () => clickFirst(page, ['.tabbar [data-tab="catalog"]', '.tabbar button:nth-child(2)', '.tabbar button:has-text("Catalog")']));
  await runStep('open first product item window', async () => clickFirst(page, ['.product-item', '.catalog-item', '.product-card', '[data-product]']));
  await runStep('add to cart', async () => clickFirst(page, ['.sheet button:has-text("Add")', '[data-action="add-to-cart"]', 'button:has-text("Add to cart")']));
  await runStep('close sheet', async () => clickFirst(page, ['.sheet .close', '.sheet [aria-label="Close"]', 'button:has-text("Close")']));
  await runStep('open cart tab', async () => clickFirst(page, ['.tabbar [data-tab="cart"]', '.tabbar button:has-text("Cart")', '.tabbar button:nth-child(3)']));
  await runStep('qty plus', async () => clickFirst(page, ['.cart-line button:has-text("+")', '.cart-item button:has-text("+")', '[data-action="increase-quantity"]']));
  await runStep('delete line', async () => clickFirst(page, ['.cart-line button:has-text("×")', '.cart-line [aria-label*="Delete"]', '.cart-item button:has-text("Remove")', '[data-action="delete-line"]']));
  await runStep('open FAQ first item', async () => clickFirst(page, ['.faq-q', '.faq-question', 'details summary']));
  await clickFirst(page, ['.tabbar [data-tab="home"]', '.tabbar button:has-text("Home")', '.tabbar button:first-child']);

  await page.evaluate(() => { window.__perfScrollIntervals = []; window.__perfScrollLast = null; window.__perfScrollOn = true;
    const frame = now => { if (!window.__perfScrollOn) return; if (window.__perfScrollLast != null) window.__perfScrollIntervals.push(now - window.__perfScrollLast); window.__perfScrollLast = now; requestAnimationFrame(frame); };
    requestAnimationFrame(frame); });
  const maxY = await page.evaluate(() => Math.max(0, document.documentElement.scrollHeight - innerHeight));
  for (let y = 0; y <= maxY; y += 240) { await page.mouse.wheel(0, Math.min(240, maxY - y || 240)); await page.waitForTimeout(80); }
  await page.waitForTimeout(100);
  const scroll = await page.evaluate(() => { window.__perfScrollOn = false; const values = window.__perfScrollIntervals; const sorted = [...values].sort((a,b)=>a-b); const percentile = p => sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))] : null;
    return { p50Ms: percentile(.5), p95Ms: percentile(.95), droppedFrames: values.filter(value => value > 1.5 * 16.7).length, frameCount: values.length }; });
  await page.evaluate(() => scrollTo(0, 0));

  const measureWindow = async hidden => {
    if (hidden) await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
    const before = await cdp.send('Performance.getMetrics');
    await page.evaluate(() => { window.__perfRafCount = 0; window.__perfRafOn = true; const tick = () => { if (!window.__perfRafOn) return; window.__perfRafCount++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await page.waitForTimeout(10000);
    const rafCallbacks = await page.evaluate(() => { window.__perfRafOn = false; return window.__perfRafCount; });
    const after = await cdp.send('Performance.getMetrics');
    const old = Object.fromEntries(before.metrics.map(metric => [metric.name, metric.value]));
    const delta = Object.fromEntries(after.metrics.filter(metric => ['TaskDuration','ScriptDuration','LayoutCount','RecalcStyleCount'].includes(metric.name)).map(metric => [metric.name, metric.value - (old[metric.name] || 0)]));
    return { ...delta, rafCallbacksPerSecond: rafCallbacks / 10 };
  };
  const idle = await measureWindow(false);
  const backgroundPage = await context.newPage();
  await backgroundPage.goto('about:blank');
  await backgroundPage.bringToFront();
  const hidden = await measureWindow(true);
  await backgroundPage.close();
  await context.close();
  return { load, interactions, scroll, idle, hidden, errors };
}

export async function measurePerf({ browser, baseUrl, pagePath, cpu, network, motion, runs = 3, warmupRuns = 1, viewport = { width: 390, height: 844 } }) {
  const samples = [];
  for (let index = 0; index < warmupRuns + runs; index++) {
    const result = await runOne({ browser, baseUrl, pagePath, cpu, network, motion, viewport });
    if (index >= warmupRuns) samples.push(result);
  }
  const errors = { console: [...new Set(samples.flatMap(sample => sample.errors.console))], requests: [...new Set(samples.flatMap(sample => sample.errors.requests))] };
  const labels = [...new Set(samples.flatMap(sample => Object.keys(sample.interactions)))];
  const interactions = Object.fromEntries(labels.map(label => [label, medianRows(samples.map(sample => sample.interactions[label]).filter(Boolean))]));
  return {
    load: medianRows(samples.map(sample => sample.load)),
    interactions,
    scroll: medianRows(samples.map(sample => sample.scroll)),
    idle: medianRows(samples.map(sample => sample.idle)),
    hidden: medianRows(samples.map(sample => sample.hidden)),
    errors,
  };
}
