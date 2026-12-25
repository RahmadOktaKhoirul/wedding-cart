import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(root, 'dist/index.html');
assert.ok(existsSync(file), 'Jalankan npm run build terlebih dahulu.');
const chrome = process.env.BROWSER_PATH || (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser = await chromium.launch({ headless: true, ...(chrome ? { executablePath: chrome } : {}) });
let subServer;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/^https?:/.test(request.url())) externalRequests.push(request.url()); });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => window.GameApp);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('#invitation-overlay').isVisible(), true, 'Undangan pernikahan harus tampil saat dist dibuka');
  assert.equal(await page.evaluate(() => typeof window.PixelArt.drawInvitation), 'function');
  await page.locator('[data-action="invitation-skip"]').click();
  await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  assert.match(await page.locator('h1').textContent(), /Dari layar/);
  await page.locator('#stage-overlay [data-action="new"]').click();
  assert.equal(await page.evaluate(() => window.GameApp.phase), 'chat-first');
  await page.locator('#stage-overlay [data-action="first-reply"]').click();
  await page.waitForFunction(() => !window.GameApp.replyPending);
  assert.equal(await page.evaluate(() => window.GameApp.phase), 'chat-response');
  await page.locator('#stage-overlay [data-action="room-explore"]').click();
  assert.equal(await page.evaluate(() => window.GameApp.phase), 'room-explore');
  await page.locator('#stage-overlay [data-action="return-chat"]').click();
  assert.equal(await page.evaluate(() => window.GameApp.phase), 'chat-response');
  await page.evaluate(() => { window.GameApp.progress = window.GameLogic.createProgress(); window.GameApp.mode = 'playing'; window.GameApp.startChapter(2); });
  await page.locator('#stage-overlay [data-action="begin-bus"]').click();
  assert.equal(await page.evaluate(() => window.GameApp.bus.controlMode), 'lanes');
  assert.equal(await page.evaluate(() => window.GameApp.bus.getGate().visible), false);
  assert.equal(await page.evaluate(() => typeof window.PixelArt.drawDockGate), 'function');
  await page.evaluate(() => { window.GameApp.progress = window.GameLogic.createProgress(); window.GameApp.mode = 'playing'; window.GameApp.startChapter(3); });
  await page.locator('#stage-overlay [data-action="begin-ferry"]').click();
  assert.equal(await page.evaluate(() => window.GameApp.ferry.controlMode), 'ferry-runner');
  assert.equal(await page.evaluate(() => window.GameApp.ferry.getIsland().visible), false);
  assert.equal(await page.evaluate(() => typeof window.PixelArt.drawBoatRunner), 'function');
  assert.ok(await page.evaluate(() => document.fonts.check('600 20px "Pixelify Sans"')));
  assert.deepEqual(errors, []);
  assert.deepEqual(externalRequests, []);

  // broadcast.html ikut ter-build dan bisa dibuka langsung via file://
  const broadcastFile = resolve(root, 'dist/broadcast.html');
  assert.ok(existsSync(broadcastFile), 'broadcast.html ikut ter-build ke dist');
  const bcPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const bcErrors = [];
  bcPage.on('pageerror', error => bcErrors.push(error.message));
  await bcPage.goto(pathToFileURL(broadcastFile).href, { waitUntil: 'load' });
  await bcPage.waitForFunction(() => window.GameLogic && document.getElementById('bc-template'));
  assert.ok((await bcPage.locator('#bc-template').inputValue()).length > 100, 'Template broadcast termuat dari config');
  assert.deepEqual(bcErrors, []);
  await bcPage.close();

  // Uji deploy subpath (mirip GitHub Pages): dist disajikan di /preview/
  const distRoot = resolve(root, 'dist');
  subServer = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let rel = null;
    if (pathname === '/preview' || pathname === '/preview/') rel = '/index.html';
    else if (pathname.startsWith('/preview/')) rel = pathname.slice('/preview'.length);
    if (!rel) { res.writeHead(404); res.end('di luar subpath'); return; }
    const target = resolve(distRoot, `.${rel}`);
    if (!target.startsWith(distRoot) || !existsSync(target)) { res.writeHead(404); res.end('tidak ada'); return; }
    const type = target.endsWith('.html') ? 'text/html; charset=utf-8'
      : target.endsWith('.css') ? 'text/css'
      : target.endsWith('.js') ? 'text/javascript'
      : target.endsWith('.png') ? 'image/png'
      : target.endsWith('.svg') ? 'image/svg+xml'
      : target.endsWith('.ttf') ? 'font/ttf'
      : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(readFileSync(target));
  });
  await new Promise(done => subServer.listen(0, '127.0.0.1', done));
  const subBase = `http://127.0.0.1:${subServer.address().port}/preview/`;
  const subProblems = [];
  const subPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  subPage.on('response', response => { if (response.status() >= 400) subProblems.push(`${response.status()} ${response.url()}`); });
  subPage.on('request', request => { if (/^https?:/.test(request.url()) && !request.url().startsWith(subBase.split('/preview/')[0])) subProblems.push(`eksternal ${request.url()}`); });
  subPage.on('pageerror', error => subProblems.push(error.message));
  await subPage.goto(subBase, { waitUntil: 'load' });
  await subPage.waitForFunction(() => window.GameApp && window.GameApp.ctx);
  await subPage.waitForFunction(() => [...document.querySelectorAll('.gift-logo')].every(img => img.complete && img.naturalWidth > 0));
  await subPage.locator('[data-action="invitation-skip"]').click();
  await subPage.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  assert.match(await subPage.locator('h1').textContent(), /Dari layar/);
  const bcResponse = await subPage.goto(`${subBase}broadcast.html`, { waitUntil: 'load' });
  assert.equal(bcResponse.status(), 200);
  await subPage.waitForFunction(() => window.GameLogic && document.getElementById('bc-template'));
  assert.deepEqual(subProblems, [], `Masalah deploy subpath: ${subProblems.join(', ')}`);
  await subPage.close();
  subServer.close();
  subServer = null;

  console.log('BUILD SMOKE PASS: dist/index.html dibuka langsung, menu dan cerita berjalan, font lokal dimuat, tanpa internet dan tanpa error. Subpath /preview/ (deploy) lulus.');
} finally { await browser.close(); subServer?.close(); }
