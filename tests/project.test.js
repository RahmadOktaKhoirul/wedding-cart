'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const story = require('../js/story-data.js');

test('cerita memiliki enam babak dan identitas yang konsisten', () => {
  assert.equal(story.chapters.length, 6);
  assert.equal(story.characters.tata.name, 'Rahmad');
  assert.equal(story.characters.renata.name, 'Renata');
  assert.equal(story.characters.boku.name, 'Boku');
  assert.equal(story.characters.momo.name, 'Momo');
  assert.equal(new Set(story.chapters.map(chapter => chapter.id)).size, 6);
});

test('dua pilihan chat kucing mempunyai respons Renata yang berbeda', () => {
  const choices = story.chapters[1].choices;
  assert.equal(choices.length, 2);
  assert.equal(new Set(choices.map(choice => choice.text)).size, 2);
  assert.equal(new Set(choices.map(choice => choice.response)).size, 2);
  choices.forEach(choice => assert.ok(choice.response.length > 10));
});

test('chat memakai kamar masing-masing dan warna kucing sesuai arahan terbaru', () => {
  assert.match(story.chapters[0].intro, /kamar masing-masing/);
  assert.match(story.chapters[1].intro, /kamar masing-masing/);
  assert.match(story.characters.boku.role, /putih bertotol hitam/);
  assert.match(story.characters.momo.role, /abu-abu/);
});

test('bus mempunyai target lima hati dan gerbang dermaga', () => {
  assert.match(story.chapters[2].goal, /5 hati/);
  assert.match(story.chapters[2].memory, /lima hati/);
  assert.match(story.chapters[2].memory, /dermaga/);
});

test('semua pilihan lamaran berakhir diterima tanpa penolakan tambahan', () => {
  story.chapters[5].choices.forEach(choice => assert.match(choice.response, /aku mau/i));
  assert.match(story.chapters[5].endingDescription, /menerima lamaran/);
});

test('semua script dan stylesheet mengarah ke file lokal yang tersedia', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]).filter(value => !value.startsWith('#'));
  paths.forEach(value => {
    assert.ok(!/^https?:/.test(value), `Runtime tidak memerlukan internet: ${value}`);
    assert.ok(fs.existsSync(path.join(root, value)), `File tersedia: ${value}`);
  });
  assert.equal((html.match(/<h1\b/g) || []).length, 0, 'h1 utama dibuat sesuai scene oleh engine');
});

test('aset PNG hasil ekspor tersedia dan sesuai dimensi manifest', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/exported/manifest.json'), 'utf8'));
  assert.equal(manifest.original, true);
  assert.equal(manifest.provisional, true);
  assert.equal(manifest.assets.length, 33);
  manifest.assets.forEach(asset => {
    const file = fs.readFileSync(path.join(root, 'assets', asset.path));
    assert.equal(file.subarray(1, 4).toString(), 'PNG');
    assert.equal(file.readUInt32BE(16), asset.width, asset.name);
    assert.equal(file.readUInt32BE(20), asset.height, asset.name);
  });
});

test('font self-host dan lisensinya tersedia', () => {
  assert.ok(fs.statSync(path.join(root, 'assets/fonts/pixelify-sans-semibold.ttf')).size > 10000);
  assert.ok(fs.statSync(path.join(root, 'assets/fonts/nunito-regular.ttf')).size > 10000);
  assert.match(fs.readFileSync(path.join(root, 'assets/fonts/PIXELIFY-LICENSE.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
  assert.match(fs.readFileSync(path.join(root, 'assets/fonts/NUNITO-LICENSE.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
});

test('server lokal menyajikan game, aset, serta menolak method dan file di luar root', async () => {
  const { createStaticServer } = await import('../scripts/serve.mjs');
  const server = createStaticServer(root);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const html = await fetch(base);
    assert.equal(html.status, 200);
    assert.match(html.headers.get('content-type'), /text\/html/);
    assert.match(await html.text(), /Seberang Cerita Kita/);
    const js = await fetch(`${base}/js/game-logic.js`);
    assert.equal(js.status, 200);
    assert.match(js.headers.get('content-type'), /javascript/);
    const font = await fetch(`${base}/assets/fonts/nunito-regular.ttf`);
    assert.equal(font.status, 200);
    assert.equal(font.headers.get('content-type'), 'font/ttf');
    const missing = await fetch(`${base}/missing-file.png`);
    assert.equal(missing.status, 404);
    const method = await fetch(base, { method: 'POST' });
    assert.equal(method.status, 405);
    const head = await fetch(base, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal((await head.text()).length, 0);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('referensi file relatif dan cocok huruf besar-kecil untuk hosting Linux', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const broadcast = fs.readFileSync(path.join(root, 'broadcast.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const config = fs.readFileSync(path.join(root, 'config.js'), 'utf8');
  const refs = [
    ...[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]),
    ...[...broadcast.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]),
    ...[...css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(match => match[1]),
  ].filter(value => !/^(?:#|https?:|data:|mailto:)/.test(value));
  refs.forEach(value => {
    assert.ok(!value.startsWith('/'), `Path harus relatif agar aman di subpath hosting: ${value}`);
    assert.ok(caseSensitiveExists(root, value), `File tidak ada atau huruf besar-kecil tidak cocok: ${value}`);
  });
  [...config.matchAll(/logo:\s*"\/([^"]+)"/g)].forEach(match => {
    assert.ok(caseSensitiveExists(root, match[1]), `Logo config tidak ada atau huruf tidak cocok: ${match[1]}`);
  });
});

function caseSensitiveExists(base, relative) {
  let current = base;
  for (const segment of relative.split(/[\\/]/).filter(Boolean)) {
    if (!fs.existsSync(current) || !fs.readdirSync(current).includes(segment)) return false;
    current = path.join(current, segment);
  }
  return true;
}

test('daftar foto galeri valid dan filenya benar-benar ada', () => {
  const source = fs.readFileSync(path.join(root, 'js/photos-data.js'), 'utf8');
  const match = source.match(/window\.PHOTO_LIST = (\[[\s\S]*?\]);/);
  assert.ok(match, 'photos-data.js memuat window.PHOTO_LIST');
  const photos = JSON.parse(match[1]);
  assert.ok(Array.isArray(photos));
  photos.forEach(photo => {
    assert.ok(photo.src && typeof photo.src === 'string', 'setiap foto punya src');
    assert.ok(caseSensitiveExists(root, photo.src), `foto tidak ada atau huruf tidak cocok: ${photo.src}`);
  });
});
