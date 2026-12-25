'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../js/game-logic.js');

test('API progres dan bus tersedia di Node serta global', () => {
  assert.equal(Logic.SAVE_KEY, 'seberang-cerita-kita:v1');
  assert.equal(Logic.MAX_HEARTS, 5);
  assert.equal(typeof Logic.BusCourse, 'function');
  assert.ok(globalThis.GameLogic);
  assert.ok(Logic.PHASES.includes('room-explore'));
});

test('progres baru mempunyai struktur bersih dan tidak berbagi array', () => {
  const a = Logic.createProgress(), b = Logic.createProgress();
  assert.deepEqual(a, { version: 1, started: true, chapter: 0, phase: 'chat-first', completed: [], unlocked: 0, done: false, chatChoice: null, proposalChoice: null, bus: null, ferry: null, position: null });
  a.completed.push(2); assert.deepEqual(b.completed, []);
});

test('enam babak berjalan dari awal sampai ending', () => {
  let progress = Logic.createProgress();
  for (let chapter = 0; chapter < 6; chapter++) {
    assert.equal(progress.chapter, chapter); assert.equal(progress.phase, Logic.phaseForChapter(chapter));
    progress = Logic.completeChapter(progress, chapter);
    assert.ok(progress.completed.includes(chapter));
    if (chapter < 5) {
      assert.equal(progress.phase, 'chapter-complete'); assert.equal(progress.done, false);
      progress = Logic.advanceChapter(progress);
    }
  }
  assert.deepEqual(progress.completed, [0, 1, 2, 3, 4, 5]);
  assert.equal(progress.done, true); assert.equal(progress.phase, 'ending');
});

test('completeChapter tidak memutasi masukan dan membersihkan checkpoint', () => {
  const original = { ...Logic.createProgress(), position: { x: 112, y: 242 }, bus: new Logic.BusCourse(null, { seed: 3 }).snapshot() };
  const copy = JSON.parse(JSON.stringify(original));
  const next = Logic.completeChapter(original, 0);
  assert.deepEqual(original, copy); assert.notEqual(next, original);
  assert.equal(next.position, null); assert.equal(next.bus, null);
});

test('completeChapter menolak indeks tidak sah dan tidak menggandakan', () => {
  assert.deepEqual(Logic.completeChapter(null, -1).completed, []);
  assert.deepEqual(Logic.completeChapter(undefined, NaN).completed, []);
  let p = Logic.completeChapter(Logic.createProgress(), 2);
  p = Logic.completeChapter(p, 2);
  assert.deepEqual(p.completed, [2]); assert.equal(p.unlocked, 3);
});

test('advanceChapter mengganti fase serta menghapus posisi dan bus', () => {
  const p = { ...Logic.createProgress(), bus: new Logic.BusCourse(null, { seed: 1 }).snapshot(), position: { x: 100, y: 200 } };
  const next = Logic.advanceChapter(p);
  assert.equal(next.chapter, 1); assert.equal(next.phase, 'chat-cats');
  assert.equal(next.position, null); assert.equal(next.bus, null);
  assert.ok(p.bus); assert.ok(p.position);
});

test('phaseForChapter menjepit indeks yang tidak valid', () => {
  assert.equal(Logic.phaseForChapter(-2), 'chat-first');
  assert.equal(Logic.phaseForChapter(99), 'proposal-intro');
  assert.equal(Logic.phaseForChapter(NaN), 'chat-first');
});

test('save rusak selalu menjadi struktur yang aman', () => {
  const inputs = [undefined, null, NaN, [], 'bad', {}, { chapter: {}, phase: 42, completed: 'all', unlocked: 'bad', bus: 'bad', position: 'bad' }];
  inputs.forEach(input => {
    let clean; assert.doesNotThrow(() => { clean = Logic.validateProgress(input); });
    assert.ok(Logic.PHASES.includes(clean.phase)); assert.ok(clean.chapter >= 0 && clean.chapter <= 5);
    assert.ok(Array.isArray(clean.completed)); assert.equal(typeof clean.done, 'boolean');
    assert.deepEqual(Logic.validateProgress(clean), clean);
  });
});

test('angka dan pilihan dari storage dijepit serta dibersihkan', () => {
  const p = Logic.validateProgress({ chapter: 99, unlocked: 99, phase: 'bad', completed: [5, 5, -1], chatChoice: '<script>\u0000ok</script>', proposalChoice: 900, done: 'true' });
  assert.equal(p.chapter, 5); assert.equal(p.unlocked, 5); assert.equal(p.done, false);
  assert.deepEqual(p.completed, [5]); assert.equal(p.proposalChoice, null);
  assert.ok(!p.chatChoice.includes('\u0000'));
});

test('done saja tidak dapat melompat ke ending', () => {
  const p = Logic.validateProgress({ done: true });
  assert.equal(p.done, false); assert.equal(p.phase, 'chat-first');
});

test('fase harus sesuai babaknya', () => {
  assert.equal(Logic.validateProgress({ chapter: 0, phase: 'ferry-walk' }).phase, 'chat-first');
  assert.equal(Logic.validateProgress({ chapter: 3, phase: 'room-explore' }).phase, 'ferry-intro');
  assert.equal(Logic.validateProgress({ chapter: 2, phase: 'bus-finished', bus: null }).phase, 'bus-intro');
});

test('chapter-complete hanya sah bila babak telah selesai', () => {
  assert.equal(Logic.validateProgress({ chapter: 3, phase: 'chapter-complete', completed: [] }).phase, 'ferry-intro');
  assert.equal(Logic.validateProgress({ chapter: 3, phase: 'chapter-complete', completed: [3] }).phase, 'chapter-complete');
});

test('progres normal tetap valid pada seluruh checkpoint cerita', () => {
  const phases = [['chat-first', 'chat-response'], ['chat-cats', 'chat-response'], ['bus-intro', 'bus-play', 'bus-finished'], ['ferry-intro', 'ferry-play', 'ferry-finished'], ['meet-walk', 'meet-dialog'], ['proposal-intro', 'proposal-choice', 'proposal-response']];
  phases.forEach((list, chapter) => list.forEach(phase => {
    const p = Logic.createProgress(); p.chapter = chapter; p.phase = phase;
    p.completed = Array.from({ length: chapter }, (_, i) => i); p.unlocked = chapter;
    if (phase === 'bus-play') p.bus = new Logic.BusCourse(null, { seed: 9 }).snapshot();
    if (phase === 'bus-finished') {
      const course = new Logic.BusCourse(null, { seed: 9 });
      course.collected = [true, true, true, true, true]; course.hearts.forEach(h => { h.collected = true; h.active = true; });
      course.step(0.05); while (!course.finished) course.step(0.05);
      p.bus = course.snapshot();
    }
    if (phase === 'ferry-play') p.ferry = new Logic.FerryCourse(null, { seed: 9 }).snapshot();
    if (phase === 'ferry-finished') {
      const course = new Logic.FerryCourse(null, { seed: 9 });
      course.distance = Logic.FERRY_CONFIG.routeLength; course._startDocking(); course.dockProgress = 1; course.finished = true;
      p.ferry = course.snapshot();
    }
    const clean = Logic.validateProgress(p); assert.equal(clean.phase, phase); assert.equal(clean.chapter, chapter);
  }));
});

test('ending sesudah babak keenam tetap tersimpan', () => {
  let p = Logic.createProgress(); for (let i = 0; i < 6; i++) p = Logic.completeChapter(p, i);
  assert.deepEqual(Logic.validateProgress(p), p);
});

test('returnPhase kamar tetap sesuai babaknya', () => {
  const a = Logic.validateProgress({ chapter: 0, phase: 'room-explore', position: { x: 100, y: 250, returnPhase: 'chat-response' } });
  const b = Logic.validateProgress({ chapter: 1, phase: 'room-explore', position: { x: 100, y: 250, returnPhase: 'chat-response' } });
  assert.equal(a.position.returnPhase, 'chat-response'); assert.equal(b.position.returnPhase, 'chat-response');
});

test('save bus lompat lama direset tanpa merusak progres babak chat', () => {
  const p = Logic.validateProgress({ chapter: 2, phase: 'bus-play', completed: [0, 1], bus: { jumpY: -20, distance: 500, collected: [true, false, false, false, false] } });
  assert.deepEqual(p.completed, [0, 1]); assert.equal(p.phase, 'bus-play'); assert.equal(p.bus, null);
});

test('buildRsvpDoc memvalidasi kehadiran, nama, dan pesan RSVP', () => {
  const doc = Logic.buildRsvpDoc({ name: '  Budi  ', attendance: 'ragu', message: 'Hadir!', timestamp: 1700000000000 });
  assert.deepEqual(doc, { name: 'Budi', message: 'Hadir!', attendance: 'ragu', createdAt: 1700000000000, source: 'invitation' });
  assert.equal(Logic.buildRsvpDoc({ name: '', message: 'hi' }), null);
  assert.equal(Logic.buildRsvpDoc({ name: 'A', message: '' }), null);
  assert.equal(Logic.buildRsvpDoc({ name: 'A', message: 'B', attendance: 'hantu' }).attendance, 'hadir');
  const long = Logic.buildRsvpDoc({ name: 'x'.repeat(80), message: 'y'.repeat(500) });
  assert.equal(long.name.length, 40);
  assert.equal(long.message.length, 240);
});

test('mergeWishes menggabungkan database dan lokal tanpa duplikat', () => {
  const local = [{ name: 'A', message: 'satu', createdAt: 100 }, { name: 'B', message: 'dua', createdAt: 300 }];
  const cloud = [{ name: 'B', message: 'dua', createdAt: 300 }, { name: 'C', message: 'tiga', createdAt: 200 }, null, { name: 123, message: 'x' }];
  const merged = Logic.mergeWishes(local, cloud);
  assert.deepEqual(merged.map(w => w.name), ['B', 'C', 'A']);
  assert.equal(merged.filter(w => w.name === 'B').length, 1);
});

test('toWaNumber menormalkan nomor WhatsApp Indonesia ke format 62', () => {
  assert.equal(Logic.toWaNumber('081234567890'), '6281234567890');
  assert.equal(Logic.toWaNumber('81234567890'), '6281234567890');
  assert.equal(Logic.toWaNumber('6281234567890'), '6281234567890');
  assert.equal(Logic.toWaNumber('0812-3456-7890'), '6281234567890');
  assert.equal(Logic.toWaNumber(''), '');
  assert.equal(Logic.toWaNumber('abc'), '');
});

test('renderTemplate mengganti {NAMA} dan {LINK} berulang', () => {
  const text = 'Halo {NAMA}, buka {LINK}. Terima kasih {NAMA}!';
  assert.equal(
    Logic.renderTemplate(text, 'Bapak Budi', 'https://contoh.test/?to=Bapak%20Budi'),
    'Halo Bapak Budi, buka https://contoh.test/?to=Bapak%20Budi. Terima kasih Bapak Budi!'
  );
});

test('parseBulkGuests membaca format Nama | Nomor per baris', () => {
  const rows = Logic.parseBulkGuests('Bapak Budi | 081234567890\n\nIbu Siti\nKeluarga Rahmat | 089876543210');
  assert.deepEqual(rows, [
    { name: 'Bapak Budi', phone: '081234567890' },
    { name: 'Ibu Siti', phone: '' },
    { name: 'Keluarga Rahmat', phone: '089876543210' },
  ]);
  assert.deepEqual(Logic.parseBulkGuests('   \n |0812'), []);
});

test('defaultBroadcastTemplate memakai data config dan placeholder', () => {
  const template = Logic.defaultBroadcastTemplate({
    couple: { bride: { short: 'Renata' }, groom: { short: 'Rahmad' } },
    meta: { premiereDate: '2026-12-29T13:00:00+07:00' },
  });
  assert.match(template, /\{NAMA\}/);
  assert.match(template, /\{LINK\}/);
  assert.match(template, /\*Renata & Rahmad\*/);
  assert.match(template, /29 \. 12 \. 2026/);
  const fallback = Logic.defaultBroadcastTemplate({});
  assert.match(fallback, /\*Renata & Rahmad\*/);
  assert.match(fallback, /Assalamualaikum/);
});
