import { preview } from 'astro';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const server = await preview({ server: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const errors = [];
const url = 'http://127.0.0.1:' + server.port + '/webProgramBench-site/';
try {
  const siteImages = new Set();
  const page = await browser.newPage({ viewport: { width: 1440, height: 825 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
    if (r.url().endsWith('.jpg')) siteImages.add(r.url());
  });
  await page.clock.install();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 500)));
  const menu = page.getByLabel('Choose a test');
  const count = await menu.locator('option').count();
  assert.equal(siteImages.size, 40);
  const order = [await menu.inputValue()];
  for (let second = 0; second < 20 * count * 2 && order.length < 2 * count; second++) {
    await page.clock.fastForward(1000);
    const next = await menu.inputValue();
    if (next !== order.at(-1)) order.push(next);
  }
  assert.equal(order.length, 2 * count);
  assert.equal(new Set(order.slice(0, count)).size, count);
  assert.equal(new Set(order.slice(count)).size, count);
  assert.notEqual(order[count - 1], order[count]);
  console.log(order);
  const canvas = page.locator('#walkthrough');
  const pixels = () => canvas.evaluate((c) => c.toDataURL());
  await page.getByLabel('Pause animation').click();
  const paused = await pixels();
  await page.clock.fastForward(15000);
  assert.ok(paused === (await pixels()));
  await page.getByLabel('Next test').click();
  assert.ok(paused !== (await pixels()));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'networkidle' });
  assert.ok(await page.getByLabel('Play animation').isVisible());
  for (const name of order.slice(0, count)) {
    await menu.selectOption(name);
    const result = await pixels();
    await page.clock.fastForward(15000);
    assert.ok(result === (await pixels()));
    assert.ok((await canvas.getAttribute('aria-label')).includes('persistence checks'));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.stop();
}
