

import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => console.log('pageerror', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
await page.goto(process.argv[2] ?? 'http://localhost:5174/');
await page.waitForFunction(() => /map loaded/.test(document.querySelector('[data-testid=log]')?.innerText ?? ''), null, { timeout: 20000 });
await page.waitForTimeout(2000);
const samples = await page.evaluate(async () => {
  document.querySelector('[data-testid=drop]').click();
  const out = []; const t0 = performance.now();
  while (performance.now() - t0 < 3000) {
    const img = document.querySelector('img[style*="will-change"]');
    out.push([Math.round(performance.now() - t0), img ? img.style.transform + ' op=' + img.style.opacity : '-']);
    await new Promise(r => setTimeout(r, 50));
  }
  return out.filter((s, i, a) => i === 0 || s[1] !== a[i - 1][1]);
});
console.log(samples.slice(0, 15).map(s => s.join(' ')).join('\n'));
if (process.argv[3]) await page.screenshot({ path: process.argv[3] });
await browser.close();
