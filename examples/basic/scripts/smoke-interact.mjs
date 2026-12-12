

import { chromium } from 'playwright';

// PROVIDER=<id> picks src/providers/<id>.vue (maplibre if unset); BASE overrides the server.
const URL_ = `${process.env.BASE ?? 'http://localhost:5174/'}?provider=${process.env.PROVIDER ?? 'maplibre'}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => console.log('pageerror', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
await page.goto(URL_);
const log = () => page.locator('[data-testid=log]').innerText();
await page.waitForFunction(() => /map loaded/.test(document.querySelector('[data-testid=log]')?.innerText ?? ''), null, { timeout: 20000 });
await page.waitForTimeout(2500);
const bubble = async () => page.locator('.mc-info-bubble').boundingBox();
const b0 = await bubble();
// Drag the green "D" marker: its pin sits just below the bubble anchored to it.
const pinX = b0.x + b0.width / 2, pinY = b0.y + b0.height + 30;
await page.mouse.move(pinX, pinY); await page.mouse.down();
await page.mouse.move(pinX + 60, pinY - 40, { steps: 8 });
await page.waitForTimeout(100);
const bMid = await bubble();
await page.mouse.move(pinX + 120, pinY - 90, { steps: 8 }); await page.mouse.up();
await page.waitForTimeout(600);
const b1 = await bubble();
console.log('bubble start', b0.x.toFixed(0), b0.y.toFixed(0), 'mid-drag', bMid.x.toFixed(0), bMid.y.toFixed(0), 'end', b1.x.toFixed(0), b1.y.toFixed(0));
const text = await log();
console.log(/drag end/.test(text) ? 'OK  marker drag (onDragEnd)' : 'FAIL marker drag: no onDragEnd');
// Compare from mid-drag on: some engines snap the marker to the cursor on the
// first move (MapLibre puts the pin's tip under it), so the first step is not
// the mouse's.
const fx = b1.x - bMid.x, fy = b1.y - bMid.y;
console.log(Math.abs(fx - 60) < 6 && Math.abs(fy + 50) < 6 ? 'OK  bubble followed the dragged marker' : `FAIL bubble moved ${fx.toFixed(1)},${fy.toFixed(1)} for a 60,-50 drag`);
console.log('--- log ---\n' + await log());
await browser.close();
