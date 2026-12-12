import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

// Smoke test of the sample app (SampleApp.vue), not the ?provider= demos.
// With the dev server running:
//   BASE=http://localhost:5195/ PROVIDERS=maplibre,leaflet PAGES=map,circle node scripts/smoke-app.mjs <outdir>
// For each provider: opens its first page, tags the shared map's DOM, walks the
// other pages through the sidebar (client-side navigation), checks each page
// drew, and that the tagged map is still the same element (not recreated).
// Then switches the language and the provider through the header.

const BASE = (process.env.BASE ?? 'http://localhost:5174/').replace(/\/$/, '');
const OUT = process.argv[2] ?? '.';
const PROVIDERS = (process.env.PROVIDERS ?? 'maplibre,leaflet,openlayers,arcgis,mapbox,tomtom,longdo,here,cesium').split(',');
const PAGES = (process.env.PAGES ?? 'map,marker,circle,info-bubble-simple').split(',');
const LAYER_ID = { maplibre: 'maplibre-2d', arcgis: 'arcgis-2d', 'google-maps': 'google-2d', 'google-maps-3d': 'google-3d' };
// The sidebar shows each page's English label: read them from the sample
// registry (copied verbatim from the React example), so every page can be driven.
const registry = readFileSync(new URL('../src/samples/sampleRegistry.ts', import.meta.url), 'utf8');
const PAGE_LABEL = Object.fromEntries(
  [...registry.matchAll(/\{ id: '([^']+)', label: \{ en: '([^']+)'/g)].map(([, id, label]) => [id, label]),
);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
let errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
const results = [];
const step = async (name, fn) => {
  try { const note = await fn(); results.push(['OK  ', name, note ?? '']); console.log('OK  ', name, note ?? ''); }
  catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); console.log('FAIL', name, '-', e.message.split('\n')[0]); }
};
const flushErrors = (label) => {
  if (errors.length) console.log(`     console errors (${label}):`, [...new Set(errors)].slice(0, 6).join(' || '));
  errors = [];
};

const layerSel = (provider) => `.singleton-map-layer.active[data-singleton-map="${LAYER_ID[provider] ?? provider}"]`;

/** Largest canvas/img in the active layer, in px². */
const surface = (provider) => page.evaluate(sel => {
  const layer = document.querySelector(sel);
  if (!layer) return -1;
  const els = [...layer.querySelectorAll('canvas, img')];
  return Math.max(0, ...els.map(e => { const r = e.getBoundingClientRect(); return r.width * r.height; }));
}, layerSel(provider));

async function waitDrawn(provider) {
  await page.waitForSelector(layerSel(provider), { timeout: 30000 });
  await page.waitForFunction(sel => {
    const layer = document.querySelector(sel);
    return layer && [...layer.querySelectorAll('canvas, img')].some(e => { const r = e.getBoundingClientRect(); return r.width * r.height > 200 * 200; });
  }, layerSel(provider), { timeout: 30000 });
}

async function pageCheck(pageId) {
  if (pageId === 'info-bubble-simple') {
    await page.waitForFunction(() => [...document.querySelectorAll('.mc-info-bubble')].some(b => b.textContent.includes('San Francisco')), null, { timeout: 15000 });
    return 'bubble shown';
  }
  if (pageId === 'circle') {
    await page.waitForFunction(() => /\d+ m/.test(document.querySelector('.circle-radius-label')?.textContent ?? ''), null, { timeout: 15000 });
    await page.waitForSelector('.control-panel', { timeout: 5000 });
    return `label "${(await page.locator('.circle-radius-label').innerText()).trim()}"`;
  }
  return '';
}

async function dismissIntro() {
  const close = page.locator('.sample-intro-close');
  if (await close.count()) await close.click();
}

async function navigateTo(pageId) {
  await page.locator('.desktop-sidebar .sidebar-item', { hasText: PAGE_LABEL[pageId] }).first().click();
  await page.waitForURL(new RegExp(`/${pageId}/`), { timeout: 10000 });
}

for (const provider of PROVIDERS) {
  const pathProvider = provider;
  await page.goto(`${BASE}/${pathProvider}/${PAGES[0]}/en`);
  await step(`${provider}: first page drawn (${PAGES[0]})`, async () => {
    await waitDrawn(provider);
    await page.waitForTimeout(2500);
    return `surface ${Math.round(await surface(provider))}px²`;
  });
  await dismissIntro();
  // Tag the map view's root element and every canvas: a recreated map loses them.
  const tagged = await page.evaluate(sel => {
    const layer = document.querySelector(sel);
    if (!layer) return 0;
    layer.firstElementChild?.setAttribute('data-smoke-tag', 'original');
    let n = 0;
    for (const c of layer.querySelectorAll('canvas')) { c.setAttribute('data-smoke-tag', 'original'); n++; }
    return n;
  }, layerSel(provider));
  await page.screenshot({ path: `${OUT}/${provider}-${PAGES[0]}.png` });
  flushErrors(`${provider} ${PAGES[0]}`);

  for (const pageId of PAGES.slice(1)) {
    await step(`${provider}: ${pageId}`, async () => {
      await navigateTo(pageId);
      await waitDrawn(provider);
      const note = await pageCheck(pageId);
      await page.waitForTimeout(2000);
      return note;
    });
    await dismissIntro();
    await page.screenshot({ path: `${OUT}/${provider}-${pageId}.png` });
    flushErrors(`${provider} ${pageId}`);
  }

  await step(`${provider}: map survived ${PAGES.length - 1} page changes`, async () => {
    const state = await page.evaluate(sel => {
      const layer = document.querySelector(sel);
      return {
        layers: document.querySelectorAll(sel.replace('.active', '')).length,
        root: layer?.firstElementChild?.getAttribute('data-smoke-tag') ?? null,
        canvases: layer ? layer.querySelectorAll('canvas[data-smoke-tag="original"]').length : 0,
      };
    }, layerSel(provider));
    if (state.layers !== 1 || state.root !== 'original') throw new Error(JSON.stringify(state));
    return `same view root, ${state.canvases}/${tagged} tagged canvases still there`;
  });
}

// Language switch keeps the page and translates it.
await step('language switch (ja)', async () => {
  await page.selectOption('[data-testid=language-select]', 'ja');
  await page.waitForURL(/\/ja$/, { timeout: 5000 });
  await page.waitForFunction(() => document.documentElement.lang === 'ja' && document.title.includes('Vue SDK'), null, { timeout: 5000 });
  const h = await page.locator('.sample-documentation h2').first().innerText();
  if (h !== 'コード例') throw new Error(`docs heading "${h}"`);
  return page.title();
});
await page.screenshot({ path: `${OUT}/language-ja.png` });

// Provider switch through the header keeps the page.
await step('provider switch (header select → leaflet)', async () => {
  await page.selectOption('[data-testid=provider-select]', 'leaflet');
  await page.waitForURL(/\/leaflet\//, { timeout: 5000 });
  await waitDrawn('leaflet');
  return page.url().replace(BASE, '');
});
await page.screenshot({ path: `${OUT}/provider-switch.png` });

// Several providers in one session (client-side only): every map stays mounted,
// hidden, and is the same instance when its provider comes back.
const CYCLE = (process.env.CYCLE ?? 'maplibre,openlayers,mapbox,maplibre').split(',');
await step(`provider cycle ${CYCLE.join(' → ')} keeps every map`, async () => {
  for (const [i, provider] of CYCLE.entries()) {
    await page.selectOption('[data-testid=provider-select]', provider);
    await page.waitForURL(new RegExp(`/${provider}/`), { timeout: 5000 });
    await waitDrawn(provider);
    if (i === 0) {
      await page.evaluate(sel => document.querySelector(sel).firstElementChild.setAttribute('data-smoke-cycle', 'first'), layerSel(provider));
    }
  }
  const state = await page.evaluate(() => [...document.querySelectorAll('.singleton-map-layer')].map(l =>
    `${l.getAttribute('data-singleton-map')}${l.classList.contains('active') ? '*' : ''}${l.firstElementChild?.getAttribute('data-smoke-cycle') ? '(same)' : ''}`));
  const first = LAYER_ID[CYCLE[0]] ?? CYCLE[0];
  if (CYCLE.at(-1) === CYCLE[0] && !state.includes(`${first}*(same)`)) throw new Error(state.join(','));
  return state.join(', ');
});
await page.screenshot({ path: `${OUT}/provider-cycle.png` });

// Hello Map has its own map (not a shared one).
await step('hello-map', async () => {
  await page.goto(`${BASE}/hello-map/en`);
  await page.waitForFunction(() => [...document.querySelectorAll('.hello-map-frame canvas')].some(c => c.getBoundingClientRect().width > 200), null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  return page.title();
});
await page.screenshot({ path: `${OUT}/hello-map.png` });
flushErrors('final');

console.log(`\n${results.filter(r => r[0] === 'OK  ').length}/${results.length} OK`);
await browser.close();
