'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { FerryCourse, FERRY_CONFIG } = require('../js/game-logic.js');
const Logic = require('../js/game-logic.js');
const DT = 1 / 60;
function advanceUntil(course, predicate, limit = 20000) {
  let guard = 0; while (!predicate(course) && guard++ < limit) course.step(DT);
  assert.ok(guard < limit, 'simulasi kapal harus mencapai kondisi yang diharapkan');
}

test('kapal dimulai di jalur tengah dan berjalan otomatis', () => {
  const course = new FerryCourse(null, { seed: 11 });
  assert.equal(course.laneIndex, 1); assert.equal(course.boatX, 320); assert.equal(course.boatY, 286);
  assert.equal(course.controlMode, 'ferry-runner');
  course.step(0.05); assert.ok(Math.abs(course.distance - FERRY_CONFIG.autoSpeed * 0.05) < 1e-7);
});

test('kiri dan kanan memindah kapal di tiga jalur', () => {
  const course = new FerryCourse(null, { seed: 12 });
  assert.equal(course.moveLeft(), true); assert.equal(course.laneIndex, 0);
  assert.equal(course.moveLeft(), false); assert.equal(course.laneIndex, 0);
  advanceUntil(course, c => !c.isChangingLane()); assert.equal(course.boatX, 200);
  course.setLane(2); advanceUntil(course, c => !c.isChangingLane()); assert.equal(course.boatX, 440);
  assert.equal(course.moveRight(), false);
});

test('hati muncul acak pada ketiga jalur dan berbeda antar seed', () => {
  const a = new FerryCourse(null, { seed: 123 }), b = new FerryCourse(null, { seed: 456 });
  assert.equal(a.hearts.length, 7);
  assert.equal(new Set(a.hearts.map(h => h.lane)).size, 3);
  assert.notDeepEqual(a.hearts.map(h => [h.at, h.lane]), b.hearts.map(h => [h.at, h.lane]));
});

test('batu dan pulau kecil muncul sebagai rintangan pada jalur yang sah', () => {
  const course = new FerryCourse(null, { seed: 15 });
  const kinds = new Set();
  advanceUntil(course, c => { c.obstacles.forEach(o => kinds.add(o.kind)); return c.docking; });
  assert.ok(kinds.has('rock')); assert.ok(kinds.has('island'));
});

test('hati kapal menjadi bonus tanpa memicu finis lebih awal', () => {
  const course = new FerryCourse(null, { seed: 18 });
  course.hearts.forEach(h => { h.active = false; });
  course.hearts[0] = { at: 300, lane: 0, x: 200, active: true, collected: false, index: 0 };
  course.obstacles = []; course.nextObstacleAt = 1e9;
  course.setLane(0); advanceUntil(course, c => c.heartsCollected === 1);
  assert.equal(course.heartsCollected, 1); assert.equal(course.docking, false); assert.equal(course.finished, false);
  assert.ok(course.distance < FERRY_CONFIG.routeLength);
});

test('tabrakan rintangan memperlambat kapal tanpa mengurangi hati', () => {
  const course = new FerryCourse(null, { seed: 20 });
  course.heartsCollected = 2; course.hearts.forEach(h => { h.active = false; });
  course.obstacles = [{ at: 280, lane: 1, kind: 'rock', hit: false }]; course.nextObstacleAt = 1e9;
  advanceUntil(course, c => c.bumps > 0);
  assert.equal(course.bumps, 1); assert.ok(course.slow > 0); assert.equal(course.heartsCollected, 2);
});

test('rintangan pada jalur lain dapat dilewati tanpa tabrakan', () => {
  const course = new FerryCourse(null, { seed: 22 });
  course.hearts.forEach(h => { h.active = false; });
  course.setLane(0); advanceUntil(course, c => !c.isChangingLane());
  course.obstacles = [{ at: 280, lane: 1, kind: 'island', hit: false }]; course.nextObstacleAt = 1e9;
  advanceUntil(course, c => c.distance > 350); assert.equal(course.bumps, 0);
});

test('daratan belum terlihat pada awal rute', () => {
  const course = new FerryCourse(null, { seed: 23 });
  assert.equal(course.getIsland().visible, false);
  advanceUntil(course, c => c.distance > 400);
  assert.equal(course.getIsland().visible, false);
});

test('daratan muncul bertahap dari kejauhan menjelang ujung rute', () => {
  const course = new FerryCourse(null, { seed: 24 });
  advanceUntil(course, c => c.getIsland().visible);
  const first = course.getIsland(); assert.equal(first.visible, true); assert.ok(first.y < 0);
  advanceUntil(course, c => c.distance > 1550);
  const later = course.getIsland(); assert.ok(later.y > first.y); assert.ok(later.scale > first.scale);
});

test('kapal bersandar berdasarkan jarak, bukan jumlah hati', () => {
  const course = new FerryCourse(null, { seed: 25 });
  course.hearts.forEach(h => { h.active = false; });
  advanceUntil(course, c => c.docking);
  assert.equal(course.heartsCollected, 0); assert.equal(course.distance, FERRY_CONFIG.routeLength);
  assert.equal(course.getIsland().visible, true); assert.equal(course.dockProgress, 0);
  advanceUntil(course, c => c.finished);
  assert.equal(course.dockProgress, 1); assert.equal(course.finished, true);
  assert.equal(course.boatX, 320); assert.equal(course.boatY, 180);
  assert.equal(course.getIsland().arrived, true);
});

test('snapshot kapal dapat dipulihkan persis', () => {
  const course = new FerryCourse(null, { seed: 26 }); course.moveLeft(); course.step(0.05);
  const snapshot = course.snapshot(); const restored = new FerryCourse(snapshot, { seed: 99 });
  assert.deepEqual(restored.snapshot(), snapshot);
});

test('checkpoint saat bersandar dapat dilanjutkan sampai tiba', () => {
  const course = new FerryCourse(null, { seed: 27 });
  advanceUntil(course, c => c.docking); for (let i = 0; i < 40; i++) course.step(DT);
  const restored = new FerryCourse(course.snapshot());
  assert.equal(restored.docking, true); assert.ok(restored.dockProgress > 0);
  advanceUntil(restored, c => c.finished); assert.equal(restored.finished, true);
});

test('simulasi kapal dapat mencapai pulau dengan kontrol jalur', () => {
  const course = new FerryCourse(null, { seed: 2027 });
  advanceUntil(course, c => {
    if (!c.docking && !c.finished) {
      const obstacle = c.getVisibleObstacles().filter(o => o.y >= 180 && o.y < 280 && Math.abs(o.x - c.boatX) < 100)[0];
      if (obstacle) c.setLane((obstacle.lane + 1) % 3);
      else {
        const heart = c.getVisibleHearts().filter(h => h.active && !h.collected && h.y >= 150 && h.y < 280).sort((a, b) => b.y - a.y)[0];
        if (heart) c.setLane(heart.lane);
      }
    }
    c.step(DT); return c.finished;
  });
  assert.equal(course.finished, true); assert.equal(course.getIsland().arrived, true);
});

test('snapshot rusak kapal dijepit ke nilai aman', () => {
  const clean = Logic.sanitizeFerrySnapshot({ controlMode: 'ferry-runner', distance: NaN, laneIndex: 90, boatX: 999, boatY: -999, hearts: [{ lane: -9, at: 'bad' }], obstacles: [{ lane: 90, kind: 'bad' }], dockProgress: 8, finished: true });
  assert.equal(clean.distance, 0); assert.equal(clean.laneIndex, 2);
  assert.equal(clean.boatX, 440); assert.equal(clean.boatY, 130); assert.equal(clean.finished, false);
  assert.doesNotThrow(() => new FerryCourse(clean).step(DT));
});
