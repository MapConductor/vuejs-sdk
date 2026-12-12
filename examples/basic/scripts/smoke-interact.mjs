

import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => console.log('pageerror', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
await page.goto('http://localhost:5174/');
const log = () => page.locator('[data-testid=log]').innerText();
await page.waitForFunction(() => /map loaded/.test(document.querySelector('[data-testid=log]')?.innerText ?? ''), null, { timeout: 20000 });
await page.waitForTimeout(2500);
const bubble = async () => page.locator('.mc-info-bubble').boundingBox();
const b0 = await bubble();
// drag the green "D" marker
await page.mouse.move(574, 343); await page.mouse.down();
await page.mouse.move(640, 300, { steps: 8 });
await page.waitForTimeout(100);
const bMid = await bubble();
await page.mouse.move(700, 250, { steps: 8 }); await page.mouse.up();
await page.waitForTimeout(600);
const b1 = await bubble();
console.log('bubble start', b0.x.toFixed(0), b0.y.toFixed(0), 'mid-drag', bMid.x.toFixed(0), bMid.y.toFixed(0), 'end', b1.x.toFixed(0), b1.y.toFixed(0));
await page.mouse.click(771, 378); await page.waitForTimeout(400);
await page.mouse.click(820, 432); await page.waitForTimeout(400);
console.log('--- log ---\n' + await log());
await browser.close();
