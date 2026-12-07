import { mkdir } from 'node:fs/promises';
import { launchBrowser } from './browser-utils.mjs';
import { scrollToScene } from './nova-browser-utils.mjs';

const output = 'evidence/ccgt-review';
await mkdir(output, { recursive: true });
const browser = await launchBrowser();
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await context.addInitScript(() => Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 0 }));
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://localhost:5173/', { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => window.__novaIntro?.().phase === 'awaiting-slash', { timeout: 30000 });
  await page.mouse.click(720, 450);
  await page.waitForFunction(() => document.body.classList.contains('entered'), { timeout: 30000 });
  await page.waitForFunction(() => window.__novaPerf?.().vehicle?.id === 'koenigsegg-ccgt-gt1', { timeout: 30000 });

  // Isolate the model so the portfolio cards cannot cover bodywork or wheels.
  await page.evaluate(() => document.body.classList.add('hud-hidden'));
  await scrollToScene(page, 0);
  await page.screenshot({ path: `${output}/cockpit.png` });
  const cockpit = await page.evaluate(() => window.__novaPerf());
  const views = {};
  for (const [name, progress] of [['front', 0.17], ['side', 0.26], ['rear-quarter', 0.34], ['rear', 0.42]]) {
    await scrollToScene(page, progress);
    await page.screenshot({ path: `${output}/${name}.png` });
    views[name] = (await page.evaluate(() => window.__novaPerf())).vehicleMotion;
  }
  console.log(JSON.stringify({ errors, cockpit: cockpit.vehicleMotion, vehicle: cockpit.vehicle, views }, null, 2));
  await context.close();
} finally {
  await browser.close();
}
if (errors.length) process.exitCode = 1;
