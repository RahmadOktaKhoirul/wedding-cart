import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = createStaticServer(root);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const systemChrome = process.env.BROWSER_PATH || (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser = await chromium.launch({ headless: true, ...(systemChrome ? { executablePath: systemChrome } : {}), args: ['--disable-dev-shm-usage', '--no-sandbox'] });

const scenarios = [
  { name: 'desktop 1280x800', viewport: { width: 1280, height: 800 } },
  { name: 'laptop 1024x700', viewport: { width: 1024, height: 700 } },
  { name: 'narrow 768x800', viewport: { width: 768, height: 800 } },
  { name: 'mobile 390x844', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  { name: 'mobile 360x640', viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true },
];

const phases = [
  ['menu', () => { window.GameApp.showMenu(); }],
  ['chat-first', () => { window.GameApp.beginNewGame(); }],
  ['room-explore', () => { window.GameApp.setPhase('room-explore'); }],
  ['chat-response', () => { window.GameApp.setPhase('chat-response'); }],
  ['chapter-complete (ch1)', () => { window.GameApp.startChapter(0); window.GameApp.setPhase('chapter-complete'); }],
  ['chat-cats', () => { window.GameApp.startChapter(1); }],
  ['bus-intro', () => { window.GameApp.startChapter(2); }],
  ['bus-play', () => { window.GameApp.setPhase('bus-play'); }],
  ['bus-finished', () => { window.GameApp.setPhase('bus-finished'); }],
  ['ferry-intro', () => { window.GameApp.startChapter(3); }],
  ['ferry-play', () => { window.GameApp.setPhase('ferry-play'); }],
  ['ferry-finished', () => { window.GameApp.setPhase('ferry-finished'); }],
  ['meet-walk', () => { window.GameApp.startChapter(4); }],
  ['meet-dialog', () => { window.GameApp.setPhase('meet-dialog'); }],
  ['proposal-intro', () => { window.GameApp.startChapter(5); }],
  ['proposal-choice', () => { window.GameApp.setPhase('proposal-choice'); }],
  ['proposal-response', () => { window.GameApp.setPhase('proposal-response'); }],
  ['ending', () => { window.GameApp.setPhase('ending'); }],
  ['paused', () => { window.GameApp.startChapter(1); window.GameApp.paused = true; window.GameApp.render(); }],
];

const measure = () => {
  const stage = document.querySelector('.game-stage');
  const frame = document.querySelector('.game-frame');
  const overlay = document.querySelector('.stage-overlay');
  const toolbar = document.querySelector('.frame-toolbar').getBoundingClientRect();
  const bar = document.querySelector('.controls-bar').getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  const clipped = [];
  overlay.querySelectorAll('*').forEach(el => {
    const b = el.getBoundingClientRect();
    if (b.width === 0 && b.height === 0) return;
    const overY = el.scrollHeight - el.clientHeight;
    const overX = el.scrollWidth - el.clientWidth;
    const outside = b.bottom > s.bottom + 1 || b.right > s.right + 1 || b.left < s.left - 1 || b.top < s.top - 1;
    const scroller = getComputedStyle(el).overflowY !== 'visible' || getComputedStyle(el).overflowX !== 'visible';
    if (overY > 1 || overX > 1 || (outside && scroller) || (outside && el.matches('.arrival-card,.ending-card,.menu-card,.dialog-panel,.intro-card,.complete-card,.pause-card'))) {
      clipped.push({ sel: String(el.className).slice(0, 40) || el.tagName, overY, overX, outside, bottomGap: Math.round(s.bottom - b.bottom), topGap: Math.round(b.top - s.top) });
    }
  });
  const cards = [...overlay.children].map(el => {
    const b = el.getBoundingClientRect();
    return { sel: el.className, top: Math.round(b.top - s.top), bottom: Math.round(b.bottom - s.top), h: Math.round(b.height), stageH: Math.round(s.height), overflowBottom: Math.round(b.bottom - s.bottom) };
  });
  return {
    frame: { w: Math.round(f.width), h: Math.round(f.height), top: Math.round(f.top) },
    stage: { w: Math.round(s.width), h: Math.round(s.height) },
    toolbarH: Math.round(toolbar.height),
    barH: Math.round(bar.height),
    touchH: (() => { const t = document.getElementById('touch-controls'); return t && !t.hidden ? Math.round(t.getBoundingClientRect().height) : 0; })(),
    docH: document.documentElement.scrollHeight,
    overlayScroll: overlay.scrollHeight - overlay.clientHeight,
    cards, clipped,
  };
};

for (const scenario of scenarios) {
  const context = await browser.newContext({ viewport: scenario.viewport, hasTouch: scenario.hasTouch, isMobile: scenario.isMobile });
  const page = await context.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForFunction(() => window.GameApp && window.GameApp.ctx);
  await page.evaluate(() => { window.GameApp.rsvpCloudMode = 'off'; });
  await page.evaluate(() => document.fonts.ready);
  const skip = page.locator('[data-action="invitation-skip"]');
  if (await skip.isVisible()) { await skip.click(); await page.locator('#invitation-overlay').waitFor({ state: 'hidden' }); }
  await page.waitForTimeout(200);

  console.log(`\n=== ${scenario.name} ===`);
  console.log('phase'.padEnd(26), 'frame WxH'.padEnd(12), 'stage H'.padEnd(9), 'tool/bar'.padEnd(10), 'touch'.padEnd(6), 'docH'.padEnd(7), 'ovl'.padEnd(5), 'cards (top/bottom vs stage)');
  for (const [label, script] of phases) {
    await page.evaluate(`(${script.toString()})()`);
    await page.waitForTimeout(320);
    const m = await page.evaluate(measure);
    const cardStr = m.cards.map(c => `${c.sel.split(' ').pop()}[${c.top}..${c.bottom}${c.overflowBottom > 1 ? ' +' + c.overflowBottom : ''}]`).join(' ');
    console.log(label.padEnd(26), `${m.frame.w}x${m.frame.h}`.padEnd(12), String(m.stage.h).padEnd(9), `${m.toolbarH}/${m.barH}`.padEnd(10), String(m.touchH).padEnd(6), String(m.docH).padEnd(7), String(m.overlayScroll).padEnd(5), cardStr || '-');
    if (m.clipped.length) console.log('   CLIPPED:', JSON.stringify(m.clipped));
  }
  await context.close();
}

await browser.close();
server.close();
