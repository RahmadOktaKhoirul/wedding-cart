import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDir = resolve(root, 'docs/screenshots');
await mkdir(screenshotDir, { recursive: true });
const server = createStaticServer(root);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const systemChrome = process.env.BROWSER_PATH || (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser = await chromium.launch({ headless: true, ...(systemChrome ? { executablePath: systemChrome } : {}), args: ['--disable-dev-shm-usage', '--no-sandbox'] });
const errors = [];
let passed = 0;
const report = label => { passed++; console.log(`PASS ${label}`); };
const screenshot = async (page, name) => {
  await page.evaluate(() => window.scrollTo(0, 0));
  if (await page.locator('#scene-toast').isVisible()) await page.locator('#scene-toast').waitFor({ state: 'hidden', timeout: 4000 });
  await page.waitForTimeout(340);
  await page.screenshot({ path: resolve(screenshotDir, `${name}.png`), fullPage: true });
};
const state = page => page.evaluate(() => window.GameApp.getDebugState());
async function ready(page, url = base, options = {}) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('ERR_ABORTED')) errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.GameApp && window.GameApp.ctx);
  await page.evaluate(() => { window.GameApp.rsvpCloudMode = 'off'; });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  if (!options.keepInvitation) {
    const skip = page.locator('[data-action="invitation-skip"]');
    if (await skip.isVisible()) {
      await skip.click();
      await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
    }
  }
}
async function reloadFresh(page) {
  // Sebelum reload, tunggu foto galeri selesai dimuat agar tidak ada request terputus yang memicu error palsu.
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll('.gallery-photo')];
    images.forEach(image => { image.loading = 'eager'; });
    await Promise.all(images.map(image => image.complete ? Promise.resolve() : new Promise(resolve => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    })));
  }).catch(() => {});
  await page.reload();
  await page.waitForFunction(() => window.GameApp && window.GameApp.ctx);
  await page.evaluate(() => { window.GameApp.rsvpCloudMode = 'off'; });
  const skip = page.locator('[data-action="invitation-skip"]');
  if (await skip.isVisible()) {
    await skip.click();
    await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  }
  await page.waitForTimeout(150);
}
async function noOverflow(page) {
  const widths = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  assert.ok(widths.document <= widths.viewport + 1, `Horizontal overflow: ${JSON.stringify(widths)}`);
}
async function assertChatRooms(page) {
  await page.waitForTimeout(220);
  assert.deepEqual(await page.locator('.room-tag').allTextContents(), ['Kamar Rahmad', 'Kamar Renata']);
  const differences = await page.evaluate(() => {
    const original = document.createElement('canvas'); original.width = 640; original.height = 360;
    window.PixelArt.drawBackground(original.getContext('2d'), 'chat', { time: 0, reducedMotion: true });
    const actual = window.GameApp.canvas.getContext('2d');
    return [[86, 184, 64, 70], [496, 184, 64, 70]].map(region => {
      const a = actual.getImageData(...region).data;
      const b = original.getContext('2d').getImageData(...region).data;
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) changed++;
      return changed;
    });
  });
  assert.ok(differences[0] > 200, 'Rahmad harus terlihat di kamar kiri');
  assert.ok(differences[1] > 200, 'Renata harus terlihat di kamar kanan');
  const canvas = await page.locator('#game-canvas').boundingBox();
  const panel = await page.locator('.chat-panel').boundingBox();
  if ((await state(page)).phase === 'chat-first') {
    const lastMessage = await page.locator('.chat-message.renata .message-bubble').last().boundingBox();
    const actions = await page.locator('.chat-actions').boundingBox();
    assert.ok(lastMessage.y + lastMessage.height <= actions.y + 1, 'Pesan Renata harus terbaca utuh sebelum tombol balasan');
  }
  for (const x of [112, 528]) {
    const point = { x: canvas.x + x / 640 * canvas.width, y: canvas.y + 220 / 360 * canvas.height };
    const covered = point.x >= panel.x && point.x <= panel.x + panel.width && point.y >= panel.y && point.y <= panel.y + panel.height;
    assert.equal(covered, false, 'Panel chat tidak boleh menutupi karakter di kamarnya');
  }
}
async function assertProposalStage(page, label) {
  await page.waitForTimeout(220);
  const stage = await page.locator('#game-canvas').boundingBox();
  const panel = await page.locator('.proposal-stage .dialog-panel').boundingBox();
  assert.ok(stage && panel, `${label}: panel percakapan akhir harus ada`);
  assert.ok(stage.width > 0 && stage.height > 0, `${label}: gambar babak akhir harus terlihat`);
  for (const [logicalX, logicalY] of [[455, 254], [530, 254]]) {
    const character = {
      x: stage.x + (logicalX - 18) * stage.width / 640,
      y: stage.y + (logicalY - 20) * stage.height / 360,
      width: 36 * stage.width / 640,
      height: 42 * stage.height / 360,
    };
    const overlap = character.x < panel.x + panel.width && character.x + character.width > panel.x
      && character.y < panel.y + panel.height && character.y + character.height > panel.y;
    assert.ok(!overlap, `${label}: panel tidak boleh menutupi karakter`);
    assert.ok(character.x >= stage.x && character.x + character.width <= stage.x + stage.width, `${label}: Rahmad harus tetap di dalam gambar`);
    assert.ok(character.y >= stage.y && character.y + character.height <= stage.y + stage.height, `${label}: Renata harus tetap di dalam gambar`);
  }
}
async function clickAction(page, action) { await page.locator(`#stage-overlay [data-action="${action}"]`).click(); }
async function roomCanvasPoint(page, x, y, touch = false) {
  const box = await page.locator('#game-canvas').boundingBox();
  const position = { x: box.width * x / 640, y: box.height * y / 360 };
  if (touch) await page.locator('#game-canvas').tap({ position });
  else await page.locator('#game-canvas').click({ position });
}
async function autoplayBus(page, touch = false, capture = false) {
  const deadline = Date.now() + 45000;
  let captured = false, approachCaptured = false, laneChanges = 0;
  let initialBusX = null, lastGateX = null, sawApproach = false, sawBusMove = false, sawGateEnter = false;
  while (Date.now() < deadline) {
    const view = await page.evaluate(() => {
      const app = window.GameApp, bus = app.bus;
      return { phase: app.phase, lane: bus ? bus.laneIndex : null, busX: bus ? bus.getBusX() : null, gate: bus ? bus.getGate() : null, approaching: bus ? bus.approaching : false, hearts: bus ? bus.getVisibleHearts() : [], bumps: bus ? bus.bumps : 0 };
    });
    if (initialBusX === null && view.busX !== null) initialBusX = view.busX;
    if (view.approaching) {
      sawApproach = true;
      assert.equal(view.gate.visible, true);
      sawBusMove ||= view.busX > initialBusX + 100;
      sawGateEnter ||= view.gate.x < lastGateX && view.gate.x - 120 * view.gate.scale < 640;
      lastGateX = view.gate.x;
      if (capture && !approachCaptured && view.gate.approachProgress > 0.4) {
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(180);
        await page.screenshot({ path: resolve(screenshotDir, touch ? 'dermaga-approach-mobile.png' : 'dermaga-approach-desktop.png'), fullPage: true }); approachCaptured = true;
      }
    } else if (view.phase === 'bus-play') {
      assert.equal(view.gate.visible, false, 'Gerbang belum boleh muncul sebelum lima hati');
      lastGateX = view.gate.x;
      const center = view.busX + 52;
      const next = view.hearts.filter(h => h.active && !h.collected && h.x >= center - 45).sort((a, b) => a.x - b.x)[0];
      if (next && next.lane !== view.lane) {
        const up = next.lane < view.lane;
        if (touch) await page.locator(up ? '#bus-lane-up' : '#bus-lane-down').tap();
        else await page.keyboard.press(up ? 'ArrowUp' : 'ArrowDown');
        laneChanges++;
      }
    }
    if (capture && !captured && view.hearts.filter(heart => heart.collected).length >= 2) {
      await screenshot(page, touch ? 'bus-mobile' : 'bus-desktop'); captured = true;
    }
    if (view.phase === 'bus-finished') break;
    assert.equal(view.phase, 'bus-play');
    await page.waitForTimeout(45);
  }
  const final = await state(page);
  assert.equal(final.phase, 'bus-finished', `Bus tidak selesai: ${JSON.stringify(final.bus)}`);
  assert.equal(final.bus.finished, true);
  assert.equal(final.bus.collected.filter(Boolean).length, 5);
  assert.equal(await page.evaluate(() => window.GameApp.bus.getGate().barrierOpen), 1);
  assert.ok(laneChanges >= 2, 'Kontrol naik/turun harus dipakai untuk mengambil hati');
  assert.equal(sawApproach, true); assert.equal(sawBusMove, true); assert.equal(sawGateEnter, true);
  assert.ok(final.bus.bumps < 3, `Bus harus dapat menghindari lubang, bumps=${final.bus.bumps}`);
}
async function autoplayFerry(page, touch = false, capture = false) {
  const deadline = Date.now() + 45000;
  let captured = false, landCaptured = false, dockCaptured = false, laneChanges = 0;
  let sawLand = false, sawDock = false, sawRock = false, sawSmallIsland = false;
  let firstLandY = null, lastLandY = null;
  while (Date.now() < deadline) {
    const view = await page.evaluate(() => {
      const app = window.GameApp, ferry = app.ferry;
      return { phase: app.phase, lane: ferry ? ferry.laneIndex : null, boatX: ferry ? ferry.boatX : null, boatY: ferry ? ferry.boatY : null, island: ferry ? ferry.getIsland() : null, docking: ferry ? ferry.docking : false, dockProgress: ferry ? ferry.dockProgress : 0, heartsCollected: ferry ? ferry.heartsCollected : 0, hearts: ferry ? ferry.getVisibleHearts() : [], obstacles: ferry ? ferry.getVisibleObstacles() : [], bumps: ferry ? ferry.bumps : 0 };
    });
    if (view.island.visible) {
      sawLand = true;
      if (firstLandY === null) firstLandY = view.island.y;
      if (lastLandY !== null) assert.ok(view.island.y >= lastLandY - 0.01, 'Daratan harus muncul bertahap dari ujung');
      lastLandY = view.island.y;
      if (capture && !landCaptured && view.island.landProgress > 0.4) {
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(160);
        await page.screenshot({ path: resolve(screenshotDir, touch ? 'pulau-muncul-mobile.png' : 'pulau-muncul-desktop.png'), fullPage: true }); landCaptured = true;
      }
    }
    view.obstacles.forEach(obstacle => { if (obstacle.kind === 'rock') sawRock = true; if (obstacle.kind === 'island') sawSmallIsland = true; });
    if (view.docking) {
      sawDock = true;
      if (capture && !dockCaptured && view.dockProgress > 0.4) {
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(160);
        await page.screenshot({ path: resolve(screenshotDir, touch ? 'kapal-bersandar-mobile.png' : 'kapal-bersandar-desktop.png'), fullPage: true }); dockCaptured = true;
      }
    } else if (view.phase === 'ferry-play') {
      let targetLane = view.lane;
      const obstacle = view.obstacles.filter(o => o.y >= 190 && o.y < 305 && Math.abs(o.x - view.boatX) < 110)[0];
      if (obstacle) targetLane = (obstacle.lane + 1) % 3;
      else {
        const heart = view.hearts.filter(h => h.active && !h.collected && h.y >= 170 && h.y < 305).sort((a, b) => b.y - a.y)[0];
        if (heart) targetLane = heart.lane;
      }
      if (targetLane !== view.lane) {
        const left = targetLane < view.lane;
        if (touch) await page.locator(left ? '#ferry-lane-left' : '#ferry-lane-right').tap();
        else await page.keyboard.press(left ? 'ArrowLeft' : 'ArrowRight');
        laneChanges++;
      }
    }
    if (capture && !captured && view.phase === 'ferry-play') {
      const progress = await page.evaluate(() => window.GameApp.ferry.distance / window.GameApp.ferry.routeLength);
      if (progress > 0.2) {
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(180);
        await page.screenshot({ path: resolve(screenshotDir, touch ? 'kapal-runner-mobile.png' : 'kapal-runner-desktop.png'), fullPage: true }); captured = true;
      }
    }
    if (view.phase === 'ferry-finished') break;
    assert.equal(view.phase, 'ferry-play');
    await page.waitForTimeout(45);
  }
  const final = await state(page);
  const finalIsland = await page.evaluate(() => window.GameApp.ferry.getIsland());
  assert.equal(final.phase, 'ferry-finished', `Kapal tidak selesai: ${JSON.stringify(final.ferry)}`);
  assert.equal(final.ferry.finished, true);
  assert.equal(finalIsland.arrived, true);
  assert.equal(sawLand, true, 'Daratan harus pernah terlihat');
  assert.equal(sawDock, true, 'Kapal harus melalui fase bersandar');
  assert.equal(sawRock, true, 'Batu harus pernah terlihat');
  assert.equal(sawSmallIsland, true, 'Pulau kecil harus pernah terlihat');
  assert.ok(laneChanges >= 1); assert.ok(final.ferry.heartsCollected >= 1, 'Hati bonus harus dapat dikumpulkan');
  assert.ok(final.ferry.boatY < 200); assert.ok(firstLandY < 0);
  assert.ok(final.ferry.bumps < 4, `Kapal harus dapat menghindari rintangan, bumps=${final.ferry.bumps}`);
}
async function desktopJourney(page) {
  await clickAction(page, 'first-reply');
  await page.locator('.chat-typing').waitFor({ state: 'visible' });
  assert.match(await page.locator('.chat-typing').textContent(), /Renata sedang membalas/);
  assert.equal(await page.locator('.chat-actions .primary-button').isDisabled(), true);
  await page.waitForTimeout(100);
  await page.screenshot({ path: resolve(screenshotDir, 'chat-mengetik-desktop.png'), fullPage: true });
  await page.waitForFunction(() => !window.GameApp.replyPending);
  assert.match(await page.locator('.message-bubble').allTextContents().then(items => items.join(' ')), /Cerita tentang kucing kita/);
  report('Indikator Renata membalas berubah menjadi pesan dengan animasi ringan');
  await clickAction(page, 'room-explore');
  await page.waitForTimeout(220);
  assert.equal((await state(page)).phase, 'room-explore');
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(280); await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(280); await page.keyboard.up('ArrowDown');
  assert.equal((await state(page)).player.direction, 'down', 'Rahmad harus tetap menghadap layar saat bergerak ke kiri dan bawah');
  assert.ok((await state(page)).player.x < 100, 'Rahmad harus dapat berjalan di kamar');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.GameApp.bokuPetCount > 0);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(screenshotDir, 'kamar-jelajah-desktop.png'), fullPage: true });
  await reloadFresh(page);
  await clickAction(page, 'resume');
  assert.equal((await state(page)).phase, 'room-explore');
  assert.equal((await state(page)).progress.position.returnPhase, 'chat-response');
  await roomCanvasPoint(page, 150, 224);
  await page.waitForFunction(() => window.GameApp.phase === 'chat-response', null, { timeout: 5000 });
  report('Rahmad berjalan, mengelus Boku, menyimpan kamar, dan kembali ke tahap chat yang benar');
  report('Rahmad tetap menghadap layar saat bergerak ke berbagai arah dengan gaya berjalan kepiting');
  await clickAction(page, 'finish-chat');
  await clickAction(page, 'next-chapter');
  await assertChatRooms(page);
  await screenshot(page, 'chat-kucing-desktop');
  await page.locator('.choice-button').first().click();
  await page.locator('.chat-typing').waitFor({ state: 'visible' });
  await page.waitForFunction(() => !window.GameApp.replyPending);
  assert.match(await page.locator('.message-bubble').allTextContents().then(items => items.join(' ')), /Seperti apa Boku/);
  await clickAction(page, 'finish-chat');
  await clickAction(page, 'next-chapter');
  await clickAction(page, 'begin-bus');
  assert.equal((await state(page)).phase, 'bus-play');
  const initialGate = await page.evaluate(() => window.GameApp.bus.getGate());
  assert.equal(initialGate.visible, false);
  assert.ok(initialGate.x >= 640);
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(() => window.GameApp.bus.laneIndex), 0);
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.evaluate(() => window.GameApp.bus.laneIndex), 1);
  report('Bus berpindah naik/turun di tiga jalur dan gerbang belum muncul sebelum lima hati');
  await page.waitForTimeout(240);
  await page.keyboard.press('KeyP');
  assert.equal((await state(page)).paused, true);
  const pausedDistance = (await state(page)).bus.distance;
  await page.waitForTimeout(220);
  assert.equal((await state(page)).bus.distance, pausedDistance);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(600);
  await reloadFresh(page);
  assert.equal((await state(page)).mode, 'menu');
  await clickAction(page, 'resume');
  assert.equal((await state(page)).phase, 'bus-play');
  assert.ok((await state(page)).bus.distance > 30, 'Progres bus tidak dipulihkan');
  await autoplayBus(page, false, true);
  const arrivalCard = await page.locator('.arrival-card').boundingBox();
  const arrivalCanvas = await page.locator('#game-canvas').boundingBox();
  assert.ok(arrivalCard.y + arrivalCard.height < arrivalCanvas.y + arrivalCanvas.height * 242 / 360, 'Panel finis tidak boleh menutupi bus dan gerbang');
  if (await page.evaluate(() => window.innerWidth > 700)) assert.ok(arrivalCard.x + arrivalCard.width < arrivalCanvas.x + arrivalCanvas.width * 0.5, 'Panel kedatangan harus berada di kiri agar gerbang kanan terlihat');
  await screenshot(page, 'dermaga-finish');
  await clickAction(page, 'finish-bus');
  await clickAction(page, 'next-chapter');
  await clickAction(page, 'begin-ferry');
  assert.equal((await state(page)).phase, 'ferry-play');
  assert.equal(await page.evaluate(() => window.GameApp.ferry.getIsland().visible), false);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => window.GameApp.ferry.laneIndex), 0);
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => window.GameApp.ferry.laneIndex), 1);
  report('Kapal menghindari batu dan pulau kecil dengan kontrol tiga jalur');
  await page.keyboard.press('KeyP');
  assert.equal((await state(page)).paused, true);
  const ferryDistance = (await state(page)).ferry.distance;
  await page.waitForTimeout(200);
  assert.equal((await state(page)).ferry.distance, ferryDistance);
  await page.keyboard.press('KeyP');
  await autoplayFerry(page, false, true);
  await screenshot(page, 'kapal-bersandar-finish');
  report('Daratan muncul dari ujung rute dan kapal bersandar berdasarkan jarak serta hati bonus');
  await clickAction(page, 'finish-ferry');
  await clickAction(page, 'next-chapter');
  await screenshot(page, 'pertemuan-awal-desktop');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.GameApp.phase === 'meet-dialog', null, { timeout: 8000 });
  await clickAction(page, 'next-meeting');
  assert.match(await page.locator('.dialog-text').textContent(), /Senang akhirnya/);
  await clickAction(page, 'finish-meeting');
  await clickAction(page, 'next-chapter');
  await assertProposalStage(page, 'intro lamaran desktop');
  await clickAction(page, 'proposal-choices');
  await assertProposalStage(page, 'pilihan lamaran desktop');
  await screenshot(page, 'lamaran-desktop');
  await page.locator('.choice-button').nth(1).click();
  assert.match(await page.locator('.dialog-text').textContent(), /Ya, aku mau/);
  await assertProposalStage(page, 'respons lamaran desktop');
  await screenshot(page, 'lamaran-respon-desktop');
  await clickAction(page, 'finish-proposal');
  assert.equal((await state(page)).mode, 'ending');
  assert.equal((await state(page)).progress.done, true);
  assert.equal((await state(page)).progress.completed.length, 6);
}

try {
  const desktopContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await desktopContext.newPage();
  await ready(page, base, { keepInvitation: true });
  assert.equal(await page.locator('#invitation-overlay').isVisible(), true, 'Undangan pernikahan harus tampil saat game dibuka');
  assert.match(await page.locator('.invitation-title').textContent(), /Rahmad.*Renata/);
  assert.match(await page.locator('.invitation-subtitle').textContent(), /mengundang Anda/);
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.getElementById('invitation-canvas')).animationName), 'none', 'Amplop beranimasi goyang');
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.querySelector('.title-heart')).animationName), 'none', 'Hati di judul beranimasi');
  await noOverflow(page);
  await screenshot(page, 'undangan-desktop');
  await page.locator('#invitation-open').click();
  assert.equal(await page.locator('#invitation-letter').isVisible(), true, 'Isi undangan harus muncul setelah amplop dibuka');
  // Backsound undangan: konteks audio aktif dan melodi berjalan sejak halaman dibuka
  await page.waitForFunction(() => window.GameApp.audio.context && window.GameApp.audio.context.state === 'running', null, { timeout: 4000 });
  await page.waitForFunction(() => window.GameApp.audio.enabled && window.GameApp.audio.clock > 0.5, null, { timeout: 4000 });
  assert.equal(await page.locator('.invitation-section').count(), 9, 'Undangan lengkap harus memiliki sembilan bagian: pembuka, mempelai, acara, hitung mundur, kisah, galeri, RSVP, amplop, dan penutup');
  assert.match(await page.locator('#inv-opening-heading').textContent(), /Sepatah Kata/, 'Sapaan pembuka menjadi bagian pertama surat');
  assert.match(await page.locator('#invitation-opening-text').textContent(), /membuka undangan ini/);
  assert.match(await page.locator('#inv-game-heading').textContent(), /Kisah Kita/, 'Judul Kisah Kita harus tetap tampil');
  assert.equal(await page.locator('#invitation-play-game').count(), 1, 'Tombol Mainkan Game harus ada di bagian Kisah Kita');
  assert.match(await page.locator('#game-cta-note').textContent(), /mengetahui kisah cinta Rahmad dan Renata/);
  assert.match(await page.locator('#invitation-play-game').textContent(), /Mainkan Game/);
  const ctaAnimation = await page.locator('#invitation-play-game').evaluate(el => getComputedStyle(el, '::after').animationName);
  assert.notEqual(ctaAnimation, 'none', 'Tombol Mainkan Game harus memiliki animasi bergerak');
  const expectedPhotos = await page.evaluate(() => (window.PHOTO_LIST || []).length);
  assert.equal(await page.locator('.gallery-item').count(), Math.max(6, expectedPhotos), 'Galeri menampilkan semua slot kenangan');
  assert.equal(await page.locator('.gallery-photo').count(), expectedPhotos, 'Semua foto asli tampil di galeri');
  assert.notEqual(await page.locator('.gallery-item').first().evaluate(el => getComputedStyle(el).transform), 'none', 'Galeri memakai bingkai polaroid');
  const portraitInk = await page.evaluate(() => {
    const canvas = document.querySelector('.bride-card canvas');
    const data = canvas.getContext('2d').getImageData(0, 0, 64, 64).data;
    let opaque = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) opaque++;
    return opaque;
  });
  assert.ok(portraitInk > 500, 'Potret mempelai harus tergambar');
  await noOverflow(page);
  await screenshot(page, 'undangan-terbuka-desktop');
  assert.match(await page.locator('#invitation-eyebrow').textContent(), /UNDANGAN PERNIKAHAN/);
  assert.match(await page.locator('#groom-name').textContent(), /Rahmad Okta Khoirul/);
  assert.match(await page.locator('#groom-role').textContent(), /Pengantin Pria/);
  assert.match(await page.locator('#bride-role').textContent(), /Pengantin Wanita/);
  assert.match(await page.locator('#groom-parents').textContent(), /Wakijo/);
  assert.match(await page.locator('#bride-name').textContent(), /Renata Putri Andriani/);
  assert.match(await page.locator('#bride-parents').textContent(), /Aris Haryono/);
  assert.equal(await page.locator('.event-card').count(), 2, 'Jadwal akad dan resepsi harus tampil');
  const eventText = await page.locator('#invitation-events').textContent();
  assert.match(eventText, /Selasa, 29 Desember 2026/);
  assert.match(eventText, /13\.00 — 14\.00 WIB/);
  assert.match(eventText, /15\.00 — 21\.00 WIB/);
  assert.match(eventText, /Jl\. Giok 2 Blok DC No\. 08, Kota Baru Driyorejo, Gresik/);
  assert.doesNotMatch(await page.locator('.event-date').first().evaluate(el => getComputedStyle(el).fontFamily), /Pixelify/i, 'Tanggal akad memakai font normal agar jelas');
  assert.equal(await page.locator('.countdown-unit').count(), 4, 'Hitung mundur punya empat satuan');
  assert.equal(await page.locator('#invitation-countdown').getAttribute('data-target'), await page.evaluate(() => window.WEDDFLIX.meta.premiereDate), 'Target hitung mundur diambil dari config');
  const countdownNumbers = await page.locator('.countdown-unit strong').allTextContents();
  countdownNumbers.forEach(value => assert.match(value, /^\d+$/, 'Angka hitung mundur harus digit'));
  assert.equal(await page.locator('.event-map').count(), 2, 'Tautan peta harus tersedia');
  assert.match(await page.locator('.event-map').first().getAttribute('href'), /maps\.app\.goo\.gl/);
  const expectedGift = await page.evaluate(() => {
    const gift = window.WEDDFLIX.gift || {};
    return [...(gift.accounts || []), ...(gift.ewallet || [])];
  });
  assert.equal(await page.locator('.gift-row').count(), expectedGift.length, 'Semua rekening hadiah harus tampil');
  const giftText = await page.locator('#gift-list').textContent();
  expectedGift.forEach(row => {
    assert.ok(giftText.includes(row.accountNumber), `Nomor ${row.bank} harus tampil`);
    assert.ok(giftText.includes(row.holder), `Pemilik ${row.bank} harus tampil`);
  });
  assert.equal(await page.locator('.gift-logo').count(), expectedGift.filter(row => row.logo).length, 'Logo bank harus tampil');
  const logosLoaded = await page.evaluate(() => [...document.querySelectorAll('.gift-logo')].every(img => img.complete && img.naturalWidth > 0));
  assert.ok(logosLoaded, 'Semua logo bank harus termuat');
  assert.match(await page.locator('#invitation-skip-label').textContent(), /Lewati Intro/);
  await page.locator('.gift-copy').first().click();
  await page.waitForFunction(() => (document.getElementById('copy-feedback')?.textContent || '').length > 0, null, { timeout: 5000 });
  assert.match(await page.locator('#copy-feedback').textContent(), /tersalin/i);
  report('Data config tampil: jadwal akad/resepsi, peta, dan amplop digital');
  assert.match(await page.locator('#rsvp-note').textContent(), /browser ini saja/, 'Tanpa koneksi database, catatan harus jujur (lokal)');
  assert.equal(await page.locator('.attendance-chip input[type="radio"]').count(), 3, 'Form harus punya tiga pilihan kehadiran');
  await page.locator('#rsvp-name').fill('Tamu Pixel');
  await page.locator('#rsvp-message').fill('<img src=x onerror=window.__xss=1> Selamat ya, Rahmad & Renata!');
  await page.locator('#rsvp-form button[type="submit"]').click();
  assert.equal(await page.locator('.wish-item').count(), 0, 'Kehadiran wajib dipilih sebelum kirim');
  await page.locator('.attendance-chip input[value="hadir"]').check();
  await page.locator('#rsvp-form button[type="submit"]').click();
  assert.equal(await page.locator('.wish-item').count(), 1, 'Ucapan harus muncul di daftar');
  assert.equal(await page.locator('#wish-list img').count(), 0, 'Ucapan tidak boleh membuat elemen HTML');
  assert.match(await page.locator('.wish-item').textContent(), /<img src=x/);
  assert.match(await page.locator('.wish-attendance').textContent(), /^Hadir$/, 'Badge kehadiran harus tampil');
  assert.equal(await page.locator('#rsvp-name').inputValue(), '', 'Form harus dikosongkan setelah kirim');
  assert.equal(await page.evaluate(() => window.__xss), undefined, 'Ucapan tidak boleh mengeksekusi skrip');
  const wishStored = await page.evaluate(() => JSON.parse(localStorage.getItem('seberang-cerita-kita:rsvp-v1') || '[]'));
  assert.equal(wishStored.length, 1, 'Ucapan harus tersimpan di browser');
  assert.equal(wishStored[0].attendance, 'hadir', 'Status kehadiran harus ikut tersimpan');
  await screenshot(page, 'undangan-rsvp-desktop');
  await page.evaluate(() => { window.GameApp.cloudWishes = [{ name: 'Tamu Database', attendance: 'ragu', message: 'Ucapan dari Database', createdAt: Date.now() }]; window.GameApp.renderWishes(); });
  assert.equal(await page.locator('.wish-item').count(), 2, 'Buku tamu menggabungkan database dan lokal');
  assert.match(await page.locator('#wish-list').textContent(), /Ucapan dari Database/);
  assert.match(await page.locator('.wish-attendance[data-attendance="ragu"]').textContent(), /Masih Ragu/);
  await page.evaluate(() => { window.GameApp.cloudWishes = []; window.GameApp.renderWishes(); });
  assert.equal(await page.locator('.wish-item').count(), 1, 'Kembali ke ucapan lokal saja');
  report('Form RSVP kehadiran dan buku tamu gabungan database + lokal bekerja');
  await page.evaluate(() => localStorage.removeItem('seberang-cerita-kita:rsvp-v1'));
  assert.equal(await page.locator('[data-action="invitation-enter"]').count(), 0, 'Tombol Mainkan Kisahnya di akhir halaman harus dihapus');
  assert.equal(await page.locator('.invitation-section').last().getAttribute('aria-labelledby'), 'inv-closing-heading', 'Penutup menjadi bagian terakhir undangan');
  assert.match(await page.locator('#inv-closing-heading').textContent(), /Terima Kasih/, 'Undangan ditutup dengan ucapan terima kasih');
  assert.match(await page.locator('#invitation-closing-text').textContent(), /Sampai bertemu di hari bahagia kami/);
  assert.match(await page.locator('#invitation-sign-names').textContent(), /Rahmad & Renata/, 'Tanda tangan mempelai memakai nama dari config');
  assert.match(await page.locator('#invitation-closing-hashtag').textContent(), /#RahmadDanRenata/, 'Hashtag undangan tampil di penutup');
  report('Undangan pernikahan lengkap: mempelai, tombol game, galeri, dan RSVP lokal');
  await page.locator('#invitation-play-game').click();
  await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => window.GameApp.mode === 'playing');
  assert.equal((await state(page)).phase, 'chat-first');
  await page.locator('#invitation-back').waitFor({ state: 'visible' });
  await page.locator('#invitation-back').click();
  await page.locator('#invitation-overlay').waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => window.GameApp.invitationOpen), true, 'Undangan harus terbuka kembali dari game');
  assert.equal((await state(page)).mode, 'playing', 'Game tetap berjalan di belakang undangan');
  await page.locator('#invitation-play-game').click();
  await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  assert.equal((await state(page)).phase, 'chat-first', 'Klik kedua melanjutkan game, bukan memulai ulang');
  report('Satu tombol Mainkan Game dan tombol kembali ke undangan bekerja');
  await reloadFresh(page);
  await page.evaluate(() => {
    localStorage.removeItem(window.GameLogic.SAVE_KEY);
    window.GameApp.savedProgress = null;
    window.GameApp.showMenu();
  });
  await noOverflow(page);
  assert.match(await page.locator('h1').textContent(), /Dari layar/);
  await screenshot(page, 'menu-desktop');
  await page.locator('#invitation-back').click();
  await page.locator('#invitation-overlay').waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await page.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  report('Menu desktop, aset, dan font dimuat tanpa overflow');
  report('Tombol kembali ke undangan bisa diakses dari menu');

  await page.evaluate(() => {
    const defs = document.querySelector('.icon-definitions');
    defs.setAttribute('tabindex', '-1');
    defs.focus();
  });
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.skip-link').evaluate(link => getComputedStyle(link).opacity), '1');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-canvas');
  await page.locator('#sound-button').click();
  await page.waitForFunction(() => document.getElementById('sound-button').getAttribute('aria-pressed') === 'false');
  await page.locator('#sound-button').click();
  assert.equal(await page.locator('#sound-button').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#scene-toast').textContent(), 'Suara suasana aktif.');
  report('Skip link keyboard dan audio on/off bekerja');

  await page.locator('#guide-button').click();
  assert.equal(await page.locator('#game-modal').evaluate(dialog => dialog.open), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#game-modal').evaluate(dialog => dialog.open), false);
  await page.locator('#album-button').click();
  assert.match(await page.locator('#modal-content').textContent(), /Masih kosong/);
  await page.locator('#modal-content [data-action="new"]').click();
  assert.equal(await page.locator('#game-modal').evaluate(dialog => dialog.open), false);
  assert.equal((await state(page)).phase, 'chat-first');
  await screenshot(page, 'chat-desktop');
  await assertChatRooms(page);
  assert.equal(await page.locator('#rotate-tip').isHidden(), true, 'Tips putar HP tidak muncul di desktop');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.chat-overlay')).overflowY), 'auto', 'Overlay babak panjang harus menggulir, tidak terpotong');
  report('Rahmad di kamar kiri dan Renata di kamar kanan terlihat tanpa tertutup panel chat');
  report('Panduan, album kosong, dan mulai dari album bekerja');

  await desktopJourney(page);
  await noOverflow(page);
  await screenshot(page, 'ending-desktop');
  assert.equal(await page.locator('#invitation-back').isVisible(), true, 'Tombol kembali ke undangan tersedia di ending');
  report('Enam babak, bus tiga jalur dengan gerbang masuk dari kanan, kapal, pertemuan, dan lamaran diterima');
  report('Jeda bus dan pemulihan progres setelah reload bekerja');

  await clickAction(page, 'album');
  assert.equal(await page.locator('.memory-card:not(.locked)').count(), 6);
  await page.locator('[data-action="memory:4"]').click();
  assert.match(await page.locator('.memory-detail-text').textContent(), /pertama kali/);
  await page.locator('#modal-close').click();
  const downloadPromise = page.waitForEvent('download');
  await clickAction(page, 'download');
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), 'kenangan-tata-renata.png');
  await download.saveAs(resolve(root, 'docs/screenshots/kartu-kenangan.png'));
  assert.ok((await stat(resolve(root, 'docs/screenshots/kartu-kenangan.png'))).size > 10000);
  report('Album enam kenangan dan unduhan kartu PNG bekerja');

  await reloadFresh(page);
  assert.equal((await state(page)).savedProgress.done, true);
  await clickAction(page, 'resume');
  assert.equal((await state(page)).mode, 'ending');
  await clickAction(page, 'confirm-new');
  await page.locator('#modal-content [data-action="close-modal"]').click();
  assert.equal((await state(page)).savedProgress.done, true);
  report('Progres akhir tersimpan dan konfirmasi ulang tidak menghapus tanpa persetujuan');

  const mobileContext = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true });
  const mobile = await mobileContext.newPage();
  await ready(mobile, base, { keepInvitation: true });
  assert.equal(await mobile.locator('#invitation-overlay').isVisible(), true, 'Undangan harus tampil di ponsel');
  await noOverflow(mobile);
  await screenshot(mobile, 'undangan-mobile');
  await mobile.locator('[data-action="invitation-skip"]').click();
  await mobile.locator('#invitation-overlay').waitFor({ state: 'hidden' });
  report('Undangan pernikahan dapat dilewati pada ponsel');
  await ready(mobile, base, { keepInvitation: false });
  await noOverflow(mobile);
  const mobileMenuBox = await mobile.locator('#game-canvas').boundingBox();
  assert.ok(Math.abs(mobileMenuBox.width / mobileMenuBox.height - 16 / 9) < 0.03, 'Canvas menu harus mempertahankan rasio 16:9');
  await screenshot(mobile, 'menu-mobile');
  await clickAction(mobile, 'new');
  assert.equal(await mobile.locator('#rotate-tip').isVisible(), true, 'Tips putar HP tampil di ponsel potret');
  await mobile.locator('#rotate-tip-close').click();
  await mobile.locator('#rotate-tip').waitFor({ state: 'hidden' });
  assert.equal(await mobile.evaluate(() => getComputedStyle(document.querySelector('.app-header')).display), 'none', 'Header disembunyikan saat bermain di ponsel');
  assert.equal(await mobile.evaluate(() => getComputedStyle(document.querySelector('.journey-panel')).display), 'none', 'Panel perjalanan disembunyikan saat bermain di ponsel');
  assert.equal(await mobile.evaluate(() => getComputedStyle(document.querySelector('.chat-messages')).overflowY), 'auto', 'Daftar chat dibatasi agar halaman tidak panjang');
  await screenshot(mobile, 'chat-mobile');
  await noOverflow(mobile);
  await assertChatRooms(mobile);
  report('Chat ponsel menampilkan kedua kamar secara utuh di atas percakapan');
  await clickAction(mobile, 'first-reply');
  await mobile.waitForFunction(() => !window.GameApp.replyPending);
  await clickAction(mobile, 'finish-chat');
  await clickAction(mobile, 'next-chapter');
  await assertChatRooms(mobile);
  await screenshot(mobile, 'chat-kucing-mobile');
  assert.equal(await mobile.locator('.choice-button').count(), 2);
  await clickAction(mobile, 'room-explore');
  await mobile.waitForTimeout(220);
  assert.equal(await mobile.locator('#touch-controls').isVisible(), true);
  await roomCanvasPoint(mobile, 68, 273, true);
  await mobile.waitForFunction(() => window.GameApp.bokuPetCount > 0, null, { timeout: 5000 });
  await mobile.evaluate(() => window.scrollTo(0, 0)); await mobile.waitForTimeout(300);
  await mobile.screenshot({ path: resolve(screenshotDir, 'kamar-jelajah-mobile.png'), fullPage: true });
  await clickAction(mobile, 'return-chat');
  assert.equal((await state(mobile)).phase, 'chat-cats');
  assert.equal(await mobile.locator('.choice-button').count(), 2);
  report('Kamar dapat dijelajahi dengan sentuhan, Boku dielus, dan pilihan chat tetap utuh');
  await mobile.locator('.choice-button').nth(1).tap();
  await mobile.locator('.chat-typing').waitFor({ state: 'visible' });
  await mobile.waitForFunction(() => !window.GameApp.replyPending);
  assert.match(await mobile.locator('.message-bubble').allTextContents().then(items => items.join(' ')), /ingin tahu lebih banyak tentang Boku/);
  await clickAction(mobile, 'finish-chat');
  await clickAction(mobile, 'next-chapter');
  await clickAction(mobile, 'begin-bus');
  assert.equal(await mobile.locator('#bus-lane-controls').isVisible(), true);
  assert.equal(await mobile.locator('#direction-pad').isVisible(), false);
  assert.equal(await mobile.locator('.touch-actions').isVisible(), false);
  assert.equal(await mobile.evaluate(() => window.GameApp.bus.getGate().visible), false);
  await mobile.locator('#bus-lane-up').tap();
  assert.equal(await mobile.evaluate(() => window.GameApp.bus.laneIndex), 0);
  await mobile.locator('#bus-lane-down').tap();
  assert.equal(await mobile.evaluate(() => window.GameApp.bus.laneIndex), 1);
  report('Kontrol sentuh Naik dan Turun bekerja pada tiga jalur bus');
  await autoplayBus(mobile, true, true);
  await clickAction(mobile, 'finish-bus');
  await clickAction(mobile, 'next-chapter');
  await clickAction(mobile, 'begin-ferry');
  assert.equal(await mobile.locator('#ferry-lane-controls').isVisible(), true);
  assert.equal(await mobile.locator('#direction-pad').isVisible(), false);
  await mobile.locator('#ferry-lane-left').tap();
  assert.equal(await mobile.evaluate(() => window.GameApp.ferry.laneIndex), 0);
  await mobile.locator('#ferry-lane-right').tap();
  assert.equal(await mobile.evaluate(() => window.GameApp.ferry.laneIndex), 1);
  report('Kontrol sentuh Kiri dan Kanan bekerja pada kapal tiga jalur');
  await autoplayFerry(mobile, true, true);
  await screenshot(mobile, 'kapal-bersandar-finish-mobile');
  await clickAction(mobile, 'finish-ferry');
  await clickAction(mobile, 'next-chapter');
  assert.equal(await mobile.locator('#touch-controls').isVisible(), true);
  const canvasBox = await mobile.locator('#game-canvas').boundingBox();
  await mobile.locator('#game-canvas').tap({ position: { x: canvasBox.width * 490 / 640, y: canvasBox.height * 220 / 360 } });
  await mobile.waitForFunction(() => window.GameApp.phase === 'meet-dialog', null, { timeout: 8000 });
  await screenshot(mobile, 'pertemuan-mobile');
  await clickAction(mobile, 'next-meeting');
  await clickAction(mobile, 'finish-meeting');
  await clickAction(mobile, 'next-chapter');
  await assertProposalStage(mobile, 'intro lamaran ponsel');
  await clickAction(mobile, 'proposal-choices');
  await assertProposalStage(mobile, 'pilihan lamaran ponsel');
  await mobile.locator('.choice-button').first().tap();
  assert.match(await mobile.locator('.dialog-text').textContent(), /Aku mau, Rahmad/);
  await assertProposalStage(mobile, 'respons lamaran ponsel');
  await screenshot(mobile, 'lamaran-mobile');
  await clickAction(mobile, 'finish-proposal');
  await noOverflow(mobile);
  report('Panel percakapan lamaran tidak menutupi Rahmad dan Renata di desktop maupun ponsel');
  const mobileEndingBox = await mobile.locator('#game-canvas').boundingBox();
  assert.ok(Math.abs(mobileEndingBox.width / mobileEndingBox.height - 16 / 9) < 0.03, 'Canvas ending harus mempertahankan rasio 16:9');
  assert.equal(await mobile.locator('.skip-link').evaluate(link => getComputedStyle(link).opacity), '0');
  await screenshot(mobile, 'ending-mobile');
  const smallTargets = await mobile.evaluate(() => [...document.querySelectorAll('button')].filter(button => {
    const style = getComputedStyle(button); const rect = button.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0 && (rect.width < 43.5 || rect.height < 43.5);
  }).map(button => ({ text: button.textContent.trim(), width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height })));
  assert.deepEqual(smallTargets, [], `Target sentuh terlalu kecil: ${JSON.stringify(smallTargets)}`);
  report('Alur lengkap di ponsel 375px, kontrol sentuh, dan target minimal 44px');

  const fileContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const localPage = await fileContext.newPage();
  await ready(localPage, new URL(`file:///${resolve(root, 'index.html').replaceAll('\\', '/')}`).href);
  await clickAction(localPage, 'new');
  assert.equal((await state(localPage)).phase, 'chat-first');
  assert.ok(await localPage.evaluate(() => document.fonts.check('600 20px "Pixelify Sans"')));
  report('Game bisa dibuka langsung dari index.html tanpa server');

  const recoveryContext = await browser.newContext({ viewport: { width: 768, height: 1024 }, reducedMotion: 'reduce' });
  const recovery = await recoveryContext.newPage();
  await ready(recovery);
  await recovery.evaluate(() => localStorage.setItem(window.GameLogic.SAVE_KEY, JSON.stringify({ started: true, done: true, chapter: 0, phase: 'ferry-walk', completed: [] })));
  await reloadFresh(recovery);
  assert.equal((await state(recovery)).savedProgress.done, false);
  await clickAction(recovery, 'resume');
  assert.equal((await state(recovery)).phase, 'chat-first');
  assert.equal(await recovery.evaluate(() => window.GameApp.reducedMotion), true);
  assert.equal(await recovery.locator('.menu-card').count(), 0);
  await clickAction(recovery, 'first-reply');
  assert.equal(await recovery.evaluate(() => window.GameApp.replyPending), false);
  assert.equal(await recovery.locator('.chat-typing').count(), 0);
  await clickAction(recovery, 'room-explore');
  await recovery.keyboard.down('ArrowLeft'); await recovery.waitForTimeout(200); await recovery.keyboard.up('ArrowLeft');
  assert.equal(await recovery.evaluate(() => window.GameApp.walkStep()), 0);
  assert.equal((await state(recovery)).player.direction, 'down');
  await clickAction(recovery, 'return-chat');
  assert.match(await recovery.locator('.message-bubble').allTextContents().then(items => items.join(' ')), /Cerita tentang kucing kita/);
  await noOverflow(recovery);
  await screenshot(recovery, 'cerita-tablet');
  report('Save rusak dipulihkan ke awal cerita dan reduced motion aktif');

  const legacyContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const legacy = await legacyContext.newPage();
  await ready(legacy);
  await legacy.evaluate(() => localStorage.setItem(window.GameLogic.SAVE_KEY, JSON.stringify({ started: true, chapter: 2, phase: 'bus-play', completed: [0, 1], unlocked: 2, bus: { jumpY: -20, distance: 900, collected: [true, false, false, false, false] } })));
  await reloadFresh(legacy);
  await clickAction(legacy, 'resume');
  assert.equal((await state(legacy)).phase, 'bus-play');
  assert.equal((await state(legacy)).bus.controlMode, 'lanes');
  assert.equal((await state(legacy)).bus.laneIndex, 1);
  assert.deepEqual((await state(legacy)).progress.completed, [0, 1]);
  assert.equal(await legacy.evaluate(() => window.GameApp.bus.getGate().visible), false);
  report('Save bus mekanik lama diganti dengan aman tanpa menghapus progres cerita sebelumnya');
  await legacy.close();

  const legacyFerry = await legacyContext.newPage();
  await ready(legacyFerry);
  await legacyFerry.evaluate(() => localStorage.setItem(window.GameLogic.SAVE_KEY, JSON.stringify({ started: true, chapter: 3, phase: 'ferry-walk', completed: [0, 1, 2], unlocked: 3, position: { x: 250, y: 268 } })));
  await reloadFresh(legacyFerry);
  await clickAction(legacyFerry, 'resume');
  assert.equal((await state(legacyFerry)).phase, 'ferry-intro');
  assert.deepEqual((await state(legacyFerry)).progress.completed, [0, 1, 2]);
  assert.equal((await state(legacyFerry)).ferry, null);
  report('Save kapal lama diarahkan ke runner baru dengan progres cerita tetap utuh');

  const reducedMenu = await recoveryContext.newPage();
  await ready(reducedMenu);
  await noOverflow(reducedMenu);
  assert.equal(await reducedMenu.locator('.menu-card').evaluate(card => getComputedStyle(card).animationName), 'none');
  assert.equal(await reducedMenu.locator('.menu-card').evaluate(card => getComputedStyle(card).opacity), '1');
  await screenshot(reducedMenu, 'menu-tablet');
  report('Tampilan tablet 768px tanpa overflow dan panel langsung terbaca');

  // Panel broadcast: template, link personal, daftar tamu, sapaan ?to=
  const bcContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const bcPage = await bcContext.newPage();
  const bcErrors = [];
  bcPage.on('pageerror', error => bcErrors.push(error.message));
  bcPage.on('console', message => { if (message.type() === 'error' && !message.text().includes('ERR_ABORTED')) bcErrors.push(message.text()); });
  bcPage.on('response', response => { if (response.status() >= 400) bcErrors.push(`${response.status()} ${response.url()}`); });
  await bcPage.goto(`${base}/broadcast.html`, { waitUntil: 'load' });
  await bcPage.waitForFunction(() => window.GameLogic && document.getElementById('bc-template'));
  const broadcastTemplate = await bcPage.locator('#bc-template').inputValue();
  assert.match(broadcastTemplate, /\{NAMA\}/, 'Template harus punya placeholder {NAMA}');
  assert.match(broadcastTemplate, /\*Renata & Rahmad\*/, 'Nama mempelai diambil dari config');
  assert.match(broadcastTemplate, /29 \. 12 \. 2026/, 'Tanggal acara diambil dari config');
  await bcPage.locator('#bc-name').fill('Bapak Budi Santoso');
  assert.match(await bcPage.locator('#bc-link').inputValue(), /\?to=Bapak%20Budi%20Santoso/, 'Link personal membawa nama tamu');
  assert.match(await bcPage.locator('#bc-preview').textContent(), /Bapak Budi Santoso/, 'Preview terpersonalisasi');
  assert.match(await bcPage.locator('#bc-wa').getAttribute('href'), /^https:\/\/wa\.me\/\?text=/, 'Tanpa nomor membuka pemilih kontak WA');
  await bcPage.locator('#bc-phone').fill('081234567890');
  assert.match(await bcPage.locator('#bc-wa').getAttribute('href'), /^https:\/\/wa\.me\/6281234567890\?text=/, 'Nomor dinormalkan ke format 62');
  await bcPage.locator('#bc-save').click();
  assert.equal(await bcPage.locator('.guest-item').count(), 1, 'Tamu tersimpan ke daftar');
  assert.match(await bcPage.locator('.guest-item .guest-wa').getAttribute('href'), /wa\.me\/6281234567890/, 'Tamu pertama punya link WA personal');
  await bcPage.locator('#bc-bulk').fill('Ibu Siti Aminah | 089876543210\nKeluarga Pak Rahmat');
  await bcPage.locator('#bc-bulk-add').click();
  assert.equal(await bcPage.locator('.guest-item').count(), 3, 'Bulk menambah dua tamu sekaligus');
  await bcPage.locator('.guest-item', { hasText: 'Bapak Budi' }).locator('.guest-copy').click();
  await bcPage.waitForFunction(() => [...document.querySelectorAll('.guest-copy')].some(button => /Tersalin/.test(button.textContent)), null, { timeout: 5000 });
  await bcPage.locator('.guest-item', { hasText: 'Ibu Siti' }).locator('.guest-delete').click();
  assert.equal(await bcPage.locator('.guest-item').count(), 2, 'Hapus tamu bekerja');
  assert.equal(await bcPage.locator('#bc-count').textContent(), '2', 'Hitung tamu ikut berubah');
  await screenshot(bcPage, 'broadcast-desktop');
  await bcPage.goto(`${base}/?to=Bapak%20Budi%20Santoso`, { waitUntil: 'load' });
  await bcPage.waitForFunction(() => window.GameApp && window.GameApp.ctx);
  await bcPage.waitForFunction(() => !document.getElementById('invitation-guest').hidden);
  assert.equal(await bcPage.locator('#invitation-guest').textContent(), 'Kepada Yth. Bapak Budi Santoso', 'Undangan menyapa tamu dari ?to=');
  assert.equal(await bcPage.locator('#rsvp-name').inputValue(), 'Bapak Budi Santoso', 'Form RSVP diprefill nama tamu');
  assert.deepEqual(bcErrors, [], `Halaman broadcast bermasalah: ${bcErrors.join(', ')}`);
  await bcContext.close();
  report('Panel broadcast: template config, link personal, daftar tamu, dan sapaan ?to= bekerja');

  assert.deepEqual(errors, [], `Browser errors: ${errors.join('\n')}`);
  report('Tidak ada JavaScript error atau file runtime yang hilang');
  console.log(`\n${passed} pemeriksaan browser lulus. Screenshot: docs/screenshots/`);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
