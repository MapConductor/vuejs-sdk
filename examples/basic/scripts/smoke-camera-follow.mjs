// While the map is being dragged (before the mouse is released), the info
// bubble must keep its place relative to the marker it is anchored to.
import { chromium } from 'playwright';

// PROVIDER=<id> picks src/providers/<id>.vue (maplibre if unset); BASE overrides the server.
const URL_ = `${process.env.BASE ?? 'http://localhost:5174/'}?provider=${process.env.PROVIDER ?? 'maplibre'}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => console.log('pageerror', e.message));
await page.goto(URL_);
await page.waitForFunction(() => /map loaded/.test(document.querySelector('[data-testid=log]')?.innerText ?? ''), null, { timeout: 20000 });
await page.waitForTimeout(2500);
const box = () => page.locator('.mc-info-bubble').boundingBox();
const start = await box();
await page.mouse.move(900, 600);
await page.mouse.down();
let worst = 0;
for (let i = 1; i <= 10; i++) {
  const dx = -15 * i, dy = 8 * i;
  await page.mouse.move(900 + dx, 600 + dy);
  await page.waitForTimeout(80);
  const b = await box();
  const err = Math.hypot(b.x - start.x - dx, b.y - start.y - dy);
  worst = Math.max(worst, err);
  console.log(`mouse ${dx},${dy}  bubble ${(b.x - start.x).toFixed(1)},${(b.y - start.y).toFixed(1)}  off ${err.toFixed(1)}px`);
}
await page.mouse.up();
console.log(worst < 6 ? `OK  bubble followed during drag (worst ${worst.toFixed(1)}px)` : `FAIL worst ${worst.toFixed(1)}px`);
await browser.close();
