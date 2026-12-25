'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../js/game-logic.js');

test('eksplorasi kamar tersedia pada kedua babak chat', () => {
  for (const chapter of [0, 1]) {
    const progress = Logic.validateProgress({ chapter, phase: 'room-explore', position: { x: 135, y: 270, returnPhase: chapter === 0 ? 'chat-first' : 'chat-cats' } });
    assert.equal(progress.phase, 'room-explore');
    assert.equal(progress.position.returnPhase, chapter === 0 ? 'chat-first' : 'chat-cats');
    assert.equal(progress.position.x, 135);
    assert.equal(progress.position.y, 270);
  }
});

test('checkpoint chat-response dipertahankan saat keluar-masuk eksplorasi kamar', () => {
  for (const chapter of [0, 1]) {
    const progress = Logic.validateProgress({ chapter, phase: 'room-explore', chatChoice: 'cerita-momo', position: { x: 100, y: 273, returnPhase: 'chat-response' } });
    assert.equal(progress.position.returnPhase, 'chat-response');
    assert.equal(progress.chatChoice, 'cerita-momo');
  }
});

test('returnPhase yang tidak sesuai babak diganti dengan awal chat yang aman', () => {
  const first = Logic.validateProgress({ chapter: 0, phase: 'room-explore', position: { x: 112, y: 242, returnPhase: 'chat-cats' } });
  const second = Logic.validateProgress({ chapter: 1, phase: 'room-explore', position: { x: 112, y: 242, returnPhase: 'ferry-dialog' } });
  assert.equal(first.position.returnPhase, 'chat-first');
  assert.equal(second.position.returnPhase, 'chat-cats');
});

test('eksplorasi kamar tanpa posisi mempunyai checkpoint aman', () => {
  const progress = Logic.validateProgress({ chapter: 1, phase: 'room-explore', position: null });
  assert.equal(progress.phase, 'room-explore');
  assert.deepEqual(progress.position, { x: 112, y: 242, returnPhase: 'chat-cats' });
});

test('room-explore tidak dapat muncul pada babak bus atau sesudahnya', () => {
  for (let chapter = 2; chapter < 6; chapter++) {
    const progress = Logic.validateProgress({ chapter, phase: 'room-explore', position: { x: 112, y: 242, returnPhase: 'chat-first' } });
    assert.equal(progress.phase, Logic.phaseForChapter(chapter));
  }
});

test('menyelesaikan atau berpindah babak membersihkan checkpoint kamar', () => {
  const progress = Logic.validateProgress({ chapter: 1, phase: 'room-explore', chatChoice: 'cerita-boku', position: { x: 92, y: 273, returnPhase: 'chat-response' } });
  const completed = Logic.completeChapter(progress, 1);
  assert.equal(completed.position, null);
  const next = Logic.advanceChapter(completed);
  assert.equal(next.position, null);
  assert.equal(next.phase, 'bus-intro');
});
