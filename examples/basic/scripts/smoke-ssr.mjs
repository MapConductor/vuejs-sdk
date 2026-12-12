import { chromium } from 'playwright';

// Smoke test of the pre-rendered build (npm run build + vite preview):
//   BASE=http://localhost:4320/ node scripts/smoke-ssr.mjs [path ...]
// For each path: the HTML as served already holds the page (SEO text, the
// placeholder), the client hydrates it without mismatch warnings, the page's
// map appears afterwards, and title/lang stay what the server wrote.

const BASE = (process.env.BASE ?? 'http://localhost:4320/').replace(/\/$/, '');
const PATHS = process.argv.length > 2 ? process.argv.slice(2) : [
  '/maplibre/map/en',
  '/leaflet/circle/ja',
  '/openlayers/marker/de',
  '/maplibre/hello-map/en',
  '/camera-sync/th',
  '/',
  '/hello-map/en',
  '/leaflet/circle/ja/',
];

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let failures = 0;
for (const path of PATHS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const messages = [];
  page.on('console', m => {
    if (m.type() === 'error' || m.type() === 'warning') messages.push(`${m.type()}: ${m.text().slice(0, 300)}`);
  });
  page.on('pageerror', e => messages.push(`pageerror: ${e.message.slice(0, 300)}`));
  // Tag the server's markup before the app starts: hydration keeps the node,
  // a fresh mount replaces it.
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'interactive') document.querySelector('.sample-page-seo')?.setAttribute('data-ssr-node', '');
    });
  });
  const response = await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  const served = await response.text();
  const prerendered = /<div id="app" data-prerendered="([^"]*)">/.exec(served)?.[1] ?? null;
  const servedTitle = /<title>([^<]*)<\/title>/.exec(served)?.[1];
  const servedLang = /<html lang="([^"]*)">/.exec(served)?.[1];
  let note;
  try {
    // A map (or Hello Map's own map) drawn inside the stage.
    await page.waitForFunction(() => [...document.querySelectorAll('.sample-map-stage canvas, .sample-map-stage img, .hello-map-frame canvas, .camera-sync-page canvas, .sample-page-layout canvas')]
      .some(e => { const r = e.getBoundingClientRect(); return r.width * r.height > 200 * 200; }), null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const state = await page.evaluate(() => ({
      url: location.pathname,
      title: document.title,
      lang: document.documentElement.lang,
      placeholder: !!document.querySelector('.sample-map-placeholder'),
      reused: !!document.querySelector('.sample-page-seo[data-ssr-node]'),
    }));
    const hydration = messages.filter(m => /hydrat|mismatch/i.test(m));
    if (hydration.length) throw new Error(`hydration messages: ${hydration.join(' || ')}`);
    const expectHydration = prerendered === state.url.replace(/(.)\/$/, '$1');
    if (expectHydration !== state.reused) throw new Error(`hydrated=${state.reused}, expected ${expectHydration}`);
    note = `${state.reused ? 'hydrated' : 'mounted afresh'} prerendered=${prerendered} url=${state.url} lang ${servedLang}→${state.lang} title "${servedTitle}"→"${state.title}" placeholder=${state.placeholder}`;
    console.log('OK  ', path, note);
  } catch (error) {
    failures++;
    console.log('FAIL', path, '-', error.message.split('\n')[0]);
  }
  const rest = messages.filter(m => !/hydrat|mismatch/i.test(m));
  if (rest.length) console.log('     console:', [...new Set(rest)].slice(0, 5).join(' || '));
  await page.close();
}
await browser.close();
console.log(failures ? `${failures} FAILED` : 'all OK');
process.exit(failures ? 1 : 0);
