'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../js/game-logic.js');
const { BusCourse, BUS_CONFIG, sanitizeBusSnapshot } = Logic;
const DT = 1 / 60;
const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
function advanceUntil(course, predicate, limit = 20000) {
  let guard = 0;
  while (!predicate(course) && guard++ < limit) course.step(DT);
  assert.ok(guard < limit, 'simulasi harus mencapai kondisi yang diharapkan');
}

test('bus dimulai di jalur tengah dan maju otomatis', () => {
  const course = new BusCourse(null, { seed: 11 });
  assert.equal(course.laneIndex, 1); assert.equal(course.busY, 225);
  assert.equal(course.controlMode, 'lanes');
  course.step(0.05); approx(course.distance, BUS_CONFIG.autoSpeed * 0.05);
});

test('naik dan turun memindah bus di antara tiga jalur tanpa keluar batas', () => {
  const course = new BusCourse(null, { seed: 4 });
  assert.equal(course.moveUp(), true); assert.equal(course.laneIndex, 0);
  assert.equal(course.moveUp(), false); assert.equal(course.laneIndex, 0);
  advanceUntil(course, c => !c.isChangingLane());
  assert.equal(course.busY, BUS_CONFIG.laneY[0]);
  course.setLane(2); advanceUntil(course, c => !c.isChangingLane());
  assert.equal(course.busY, BUS_CONFIG.laneY[2]);
  assert.equal(course.moveDown(), false); assert.equal(course.laneIndex, 2);
});

test('hati awal muncul acak dan ketiga jalur mendapat giliran', () => {
  const a = new BusCourse(null, { seed: 123 });
  const b = new BusCourse(null, { seed: 456 });
  const hearts = a.getVisibleHearts().filter(h => h.active);
  assert.equal(hearts.length, 3);
  assert.equal(new Set(hearts.map(h => h.lane)).size, 3);
  assert.ok(hearts.every(h => BUS_CONFIG.laneY.includes(h.y)));
  assert.notDeepEqual(a.hearts.map(h => [h.x, h.lane]), b.hearts.map(h => [h.x, h.lane]));
});

test('lubang muncul pada jalur yang sah dan tidak menimpa hati terlalu dekat', () => {
  const course = new BusCourse(null, { seed: 55 });
  assert.ok(course.holes.length >= 3);
  course.holes.forEach(hole => {
    assert.ok([0, 1, 2].includes(hole.lane));
    course.hearts.filter(h => h.active && !h.collected && h.lane === hole.lane).forEach(h => assert.ok(Math.abs(h.x - hole.x) >= 139));
  });
});

test('dt nol membekukan gerak bus dan perpindahan jalur', () => {
  const course = new BusCourse(null, { seed: 5 });
  course.moveUp(); const y = course.busY, distance = course.distance;
  course.step(0); assert.equal(course.busY, y); assert.equal(course.distance, distance);
  course.step(NaN); assert.equal(course.distance, distance);
});

test('lubang pada jalur bus memperlambat tanpa mengurangi hati', () => {
  const course = new BusCourse(null, { seed: 10 });
  course.collected[0] = true; course.hearts[0].collected = true; course.hearts[0].active = true;
  course.hearts.forEach(h => { h.active = false; }); course.nextHeartX = 1e9;
  course.holes = [{ x: 290, y: 225, lane: 1, width: 46, hit: false, id: 'test-hole' }]; course.nextHoleX = 1e9;
  advanceUntil(course, c => c.bumps > 0);
  assert.equal(course.bumps, 1); assert.ok(course.slow > 0);
  assert.equal(course.collectedCount(), 1);
  assert.ok(course.collectedCount() <= 5);
});

test('lubang di jalur lain dapat dilewati tanpa tabrakan', () => {
  const course = new BusCourse(null, { seed: 15 });
  course.setLane(0); advanceUntil(course, c => !c.isChangingLane());
  course.hearts.forEach(h => { h.active = false; }); course.nextHeartX = 1e9;
  course.holes = [{ x: 290, y: 225, lane: 1, width: 46, hit: false, id: 'other-lane' }]; course.nextHoleX = 1e9;
  advanceUntil(course, c => c.distance > 350);
  assert.equal(course.bumps, 0);
});

test('hati dapat dikumpulkan pada jalur yang dipilih', () => {
  const course = new BusCourse(null, { seed: 18 });
  course.hearts.forEach(h => { h.active = false; });
  course.hearts[0] = { x: 300, y: 165, lane: 0, active: true, collected: false, index: 0 };
  course.nextHeartX = 1e9; course.holes = []; course.nextHoleX = 1e9;
  course.setLane(0); advanceUntil(course, c => c.collected[0]);
  assert.equal(course.collectedCount(), 1);
});

test('hati terlewat muncul lagi di depan dengan jalur acak', () => {
  const course = new BusCourse(null, { seed: 21 });
  course.hearts.forEach(h => { h.active = false; });
  course.hearts[0] = { x: 50, y: 225, lane: 1, active: true, collected: false, index: 0 };
  course.nextHeartX = 1e9; course.holes = []; course.nextHoleX = 1e9;
  advanceUntil(course, c => c.hearts[0].x - c.distance > 300);
  assert.equal(course.collected[0], false);
  assert.ok(course.hearts[0].x > course.distance);
  assert.ok([0, 1, 2].includes(course.hearts[0].lane));
});

test('gerbang dermaga belum muncul sebelum lima hati', () => {
  const course = new BusCourse(null, { seed: 7 });
  const gate = course.getGate();
  assert.equal(gate.visible, false); assert.equal(gate.arrived, false);
  assert.ok(gate.x >= 640); assert.equal(course.getBusX(), BUS_CONFIG.busX);
});

test('setelah lima hati gerbang masuk dari kanan dan bus bergerak ke kanan hingga tiba', () => {
  const course = new BusCourse(null, { seed: 8 });
  course.collected = [true, true, true, true, true];
  course.hearts.forEach(h => { h.active = true; h.collected = true; });
  course.setLane(2); course.step(DT);
  assert.equal(course.approaching, true);
  const startX = course.getBusX(), initialGateX = course.getGate().x;
  assert.ok(initialGateX >= 640, 'gerbang mulai di luar sisi kanan layar');
  let moved = false, gateEntered = false, lastGateX = initialGateX;
  advanceUntil(course, c => {
    const gate = c.getGate();
    moved ||= c.getBusX() > startX;
    gateEntered ||= gate.visible && gate.x < lastGateX && gate.x - 85 * gate.scale < 640;
    lastGateX = gate.x;
    return c.finished;
  });
  assert.equal(moved, true); assert.equal(gateEntered, true);
  assert.equal(course.approachProgress, 1); assert.equal(course.finished, true);
  assert.ok(course.getBusX() > startX + 300);
  assert.ok(course.getGate().x < initialGateX - 200);
  assert.equal(course.getGate().visible, true); assert.equal(course.getGate().arrived, true);
  assert.equal(course.getGate().y, 220);
  assert.equal(course.laneIndex, 0);
  assert.equal(course.busY, 165);
  assert.equal(course.collectedCount(), 5);
  assert.equal(course.holes.length, 0);
  assert.equal(course.setLane(0), false);
});

test('pemain dapat mengambil lima hati melalui perpindahan jalur lalu mencapai dermaga', () => {
  const course = new BusCourse(null, { seed: 2026 });
  advanceUntil(course, c => {
    if (!c.approaching && !c.finished) {
      const center = c.getBusX() + BUS_CONFIG.busWidth / 2;
      const next = c.getVisibleHearts().filter(h => h.active && !h.collected && h.x >= center - 45).sort((a, b) => a.x - b.x)[0];
      if (next) c.setLane(next.lane);
    }
    c.step(DT); return c.finished;
  });
  assert.equal(course.collectedCount(), 5); assert.equal(course.finished, true);
});

test('snapshot lane-based dapat dipulihkan persis', () => {
  const course = new BusCourse(null, { seed: 81 });
  course.moveUp(); course.step(0.05);
  const snapshot = course.snapshot();
  const restored = new BusCourse(snapshot, { seed: 999 });
  assert.deepEqual(restored.snapshot(), snapshot);
});

test('snapshot saat pendekatan dermaga tetap dapat dilanjutkan', () => {
  const course = new BusCourse(null, { seed: 82 });
  course.collected = [true, true, true, true, true]; course.hearts.forEach(h => { h.active = true; h.collected = true; });
  course.step(DT); for (let i = 0; i < 60; i++) course.step(DT);
  const restored = new BusCourse(course.snapshot());
  assert.equal(restored.approaching, true); approx(restored.approachProgress, course.approachProgress);
  advanceUntil(restored, c => c.finished); assert.equal(restored.collectedCount(), 5);
});

test('save dari gameplay lompat lama tidak menyebabkan crash dan direset dengan aman', () => {
  const old = { distance: 900, jumpY: -20, vy: 30, collected: [true, false, false, false, false], hearts: [] };
  assert.equal(sanitizeBusSnapshot(old), null);
  const course = new BusCourse(old, { seed: 3 });
  assert.equal(course.controlMode, 'lanes'); assert.equal(course.distance, 0); assert.equal(course.laneIndex, 1);
});

test('snapshot rusak dijepit ke nilai yang aman', () => {
  const clean = sanitizeBusSnapshot({ controlMode: 'lanes', distance: NaN, laneIndex: 99, busY: -1000, collected: [true], hearts: [{ lane: -8, x: 'bad' }], holes: [{ lane: 90, x: 400, width: 999 }], approachProgress: 50, finished: true });
  assert.equal(clean.distance, 0); assert.equal(clean.laneIndex, 2); assert.equal(clean.busY, 165);
  assert.ok(clean.hearts.every(h => h.lane >= 0 && h.lane <= 2));
  assert.ok(clean.holes.every(h => h.lane >= 0 && h.lane <= 2));
  assert.equal(clean.approaching, false); assert.equal(clean.finished, false);
  assert.doesNotThrow(() => new BusCourse(clean).step(DT));
});
