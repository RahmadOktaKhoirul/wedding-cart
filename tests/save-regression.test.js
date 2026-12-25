'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../js/game-logic.js');

test('save dengan done saja tidak boleh langsung melompat ke ending', () => {
  const progress = Logic.validateProgress({ done: true });
  assert.equal(progress.done, false);
  assert.equal(progress.chapter, 0);
  assert.equal(progress.phase, 'chat-first');
});

test('fase ending pada babak awal dikembalikan ke awal babak', () => {
  const progress = Logic.validateProgress({ chapter: 0, phase: 'ending', completed: [] });
  assert.equal(progress.phase, 'chat-first');
  assert.equal(progress.done, false);
});

test('fase dari babak lain tidak boleh menyebabkan cerita yang salah', () => {
  const progress = Logic.validateProgress({ chapter: 0, phase: 'ferry-walk', completed: [] });
  assert.equal(progress.phase, 'chat-first');
  assert.equal(progress.done, false);
});

test('chapter-complete harus sesuai babak yang benar-benar selesai', () => {
  const progress = Logic.validateProgress({ chapter: 3, phase: 'chapter-complete', completed: [] });
  assert.equal(progress.phase, 'ferry-intro');
});

test('bus-finished tanpa lima hati dan snapshot selesai tidak boleh mengaku berhasil', () => {
  const progress = Logic.validateProgress({ chapter: 2, phase: 'bus-finished', completed: [], bus: null });
  assert.equal(progress.phase, 'bus-intro');
});

test('completeChapter menghasilkan babak aktif dan fase yang koheren', () => {
  const completed = Logic.completeChapter(Logic.createProgress(), 4);
  assert.equal(completed.chapter, 4);
  assert.equal(completed.phase, 'chapter-complete');
  assert.deepEqual(Logic.validateProgress(completed), completed);
});

test('progres enam babak yang normal tetap sah pada setiap checkpoint', () => {
  const phases = [
    ['chat-first', 'chat-response'], ['chat-cats', 'chat-response'],
    ['bus-intro', 'bus-play', 'bus-finished'], ['ferry-intro', 'ferry-play', 'ferry-finished'],
    ['meet-walk', 'meet-dialog'], ['proposal-intro', 'proposal-choice', 'proposal-response']
  ];
  for (let chapter = 0; chapter < 6; chapter++) {
    for (const phase of phases[chapter]) {
      const progress = Logic.createProgress();
      progress.chapter = chapter; progress.phase = phase;
      progress.completed = Array.from({ length: chapter }, (_, i) => i);
      progress.unlocked = chapter;
      if (phase === 'bus-play') progress.bus = new Logic.BusCourse().snapshot();
      if (phase === 'bus-finished') {
        const course = new Logic.BusCourse();
        course.collected = [true, true, true, true, true];
        course.step(0.05);
        while (!course.finished) course.step(0.05);
        progress.bus = course.snapshot();
      }
      if (phase === 'ferry-play') progress.ferry = new Logic.FerryCourse().snapshot();
      if (phase === 'ferry-finished') {
        const course = new Logic.FerryCourse();
        course.distance = Logic.FERRY_CONFIG.routeLength; course._startDocking(); course.dockProgress = 1; course.finished = true;
        progress.ferry = course.snapshot();
      }
      const restored = Logic.validateProgress(progress);
      assert.equal(restored.phase, phase);
      assert.equal(restored.chapter, chapter);
      assert.equal(restored.done, false);
    }
  }
});

test('ending yang benar setelah babak keenam tetap tersimpan', () => {
  let progress = Logic.createProgress();
  for (let index = 0; index < 6; index++) progress = Logic.completeChapter(progress, index);
  assert.deepEqual(Logic.validateProgress(progress), progress);
  assert.equal(progress.done, true);
  assert.equal(progress.phase, 'ending');
});
