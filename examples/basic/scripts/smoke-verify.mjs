

import { chromium } from 'playwright';

// PROVIDER=<id> picks src/providers/<id>.vue (maplibre if unset); BASE overrides the server.
const URL_ = `${process.env.BASE ?? 'http://localhost:5174/'}?provider=${process.env.PROVIDER ?? 'maplibre'}`;
const OUT = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [], requests = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
// Some providers put the key in the query string (Mappls' access_token, ...):
// keep it out of anything this script prints.
const redact = (url) => url.replace(/([?&](?:access_token|accessToken|api_?key|apikey|key|token|subscription-key)=)[^&]*/gi, '$1<redacted>');
page.on('requestfinished', async r => { const res = await r.response(); requests.push(`${res?.status()} ${redact(r.url())}`); });
const log = () => page.locator('[data-testid=log]').innerText();
const waitLog = (re, t = 20000) => page.waitForFunction(r => new RegExp(r).test((document.querySelector('[data-testid=log]')?.innerText ?? '')), re.source, { timeout: t });
const step = async (name, fn) => { try { await fn(); console.log('OK  ', name); } catch (e) { console.log('FAIL', name, '-', e.message.split('\n')[0]); } };

await page.goto(URL_);
await step('map loaded', () => waitLog(/map loaded/));
await page.waitForTimeout(3000);
await step('map surface has size', async () => {
  // Whatever the engine draws into: a canvas, or (Leaflet, OpenLayers' DOM
  // renderer) tiles as images. The largest one inside the map area counts.
  const size = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.map canvas, .map img')];
    return Math.max(0, ...els.map(e => { const r = e.getBoundingClientRect(); return r.width * r.height; }));
  });
  if (size < 100 * 100) throw new Error(`largest surface ${size}px²`);
});
const failed = requests.filter(r => !/^(2|3)\d\d /.test(r));
console.log('     requests:', requests.length, 'not 2xx/3xx:', failed.length, failed.slice(0, 3).join(' | '));
await step('bubble rendered with class', async () => {
  const b = page.locator('.mc-info-bubble.my-bubble');
  await b.waitFor({ timeout: 5000 });
  const box = await b.boundingBox();
  console.log('     bubble box', JSON.stringify(box));
});
await page.screenshot({ path: `${OUT}/1-initial.png` });

await step('bubble content follows app state', async () => {
  await page.click('[data-testid=bubble-count]'); await page.click('[data-testid=bubble-count]');
  await page.waitForTimeout(200);
  const t = await page.locator('[data-testid=bubble-text]').innerText();
  if (t !== '2') throw new Error(`text=${t}`);
});
await step('bubble toggle removes and restores', async () => {
  await page.click('[data-testid=bubble]'); await page.waitForTimeout(400);
  if (await page.locator('.mc-info-bubble').count() !== 0) throw new Error('still there');
  await page.click('[data-testid=bubble]'); await page.waitForTimeout(400);
  if (await page.locator('.mc-info-bubble').count() !== 1) throw new Error('not back');
});
await step('100 markers -> onAddEnd', async () => {
  await page.click('[data-testid=add-many]');
  await waitLog(/100 markers on the map/);
});
await page.screenshot({ path: `${OUT}/2-many.png` });

await step('camera move -> onCameraMoveEnd, bubble moves with map', async () => {
  const before = await page.locator('.mc-info-bubble').boundingBox();
  await page.mouse.move(900, 400); await page.mouse.down(); await page.mouse.move(800, 450, { steps: 10 }); await page.mouse.up();
  await waitLog(/camera z/);
  await page.waitForTimeout(300);
  const after = await page.locator('.mc-info-bubble').boundingBox();
  const dx = after.x - before.x, dy = after.y - before.y;
  console.log('     bubble moved', dx.toFixed(1), dy.toFixed(1));
  if (Math.abs(dx + 100) > 15 || Math.abs(dy - 50) > 15) throw new Error('bubble did not follow the drag');
});
await step('map click -> onMapClick', async () => { await page.mouse.click(1000, 650); await waitLog(/click \d/); });

await step('circle radius slider', async () => {
  await page.locator('[data-testid=radius]').fill('4000');
  await page.waitForTimeout(500);
});
await page.screenshot({ path: `${OUT}/3-radius.png` });

await step('raster layer -> GSI tiles requested', async () => {
  await page.click('[data-testid=raster]');
  await page.waitForTimeout(3000);
  const gsi = requests.filter(r => r.includes('cyberjapandata'));
  console.log('     gsi requests', gsi.length, 'non-200', gsi.filter(r => !r.startsWith('200')).length);
  if (gsi.length === 0) throw new Error('no gsi tiles');
  const attr = await page.locator('.mc-map-attribution').innerText();
  console.log('     attribution:', attr);
  if (!attr.includes('地理院')) throw new Error('attribution missing');
});
await page.screenshot({ path: `${OUT}/4-raster.png` });
await page.click('[data-testid=raster]');

await step('drop animation overlay appears', async () => {
  await page.click('[data-testid=drop]');
  await page.waitForSelector('img[style*="will-change"]', { timeout: 2000 });
  await page.screenshot({ path: `${OUT}/5-drop-mid.png` });
  await page.waitForTimeout(1500);
  const after = await page.locator('img[style*="will-change"]').count();
  if (after !== 0) throw new Error('animation did not finish');
});

await step('design change (live, no reload)', async () => {
  const options = await page.locator('[data-testid=design] option').allInnerTexts();
  if (options.length < 2) { console.log('     only one design; skipped'); return; }
  const before = await page.screenshot();
  const requestsBefore = requests.length;
  await page.selectOption('[data-testid=design]', { index: 1 });
  await page.waitForTimeout(3000);
  const after = await page.screenshot();
  console.log('     design', JSON.stringify(options[1]), 'new requests', requests.length - requestsBefore);
  if (before.equals(after)) throw new Error('the map looks the same after the design change');
  if (await page.locator('.mc-info-bubble').count() !== 1) throw new Error('bubble lost after design change');
});
await page.screenshot({ path: `${OUT}/6-design.png` });

await step('clear markers', async () => { await page.click('[data-testid=clear-many]'); await page.waitForTimeout(800); });
console.log('--- log ---\n' + await log());
console.log('--- console errors/warnings ---\n' + (errors.join('\n') || '(none)'));
await browser.close();
