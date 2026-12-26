import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.BROWSER_PATH || (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser = await chromium.launch({ headless: true, ...(chrome ? { executablePath: chrome } : {}) });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(new URL(`file:///${resolve(root, 'index.html').replaceAll('\\', '/')}`).href);
  await page.waitForFunction(() => window.GameApp);
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(() => {
    const catalog = window.PixelArt.assetCatalog();
    const assets = window.GameApp.exportAssetPack();
    const checks = catalog.map(asset => {
      const canvas = window.PixelArt.createAsset(asset.name);
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      let opaque = 0; const colors = new Set();
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 0) { opaque++; colors.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]},${pixels[i + 3]}`); }
      }
      return { ...asset, width: canvas.width, height: canvas.height, opaque, colors: colors.size };
    });
    const columns = 4, cellWidth = 250, cellHeight = 190;
    const sheet = document.createElement('canvas'); sheet.width = columns * cellWidth; sheet.height = Math.ceil(catalog.length / columns) * cellHeight;
    const ctx = sheet.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#F4F0E5'; ctx.fillRect(0, 0, sheet.width, sheet.height);
    catalog.forEach((asset, index) => {
      const x = (index % columns) * cellWidth, y = Math.floor(index / columns) * cellHeight;
      ctx.fillStyle = '#FFFCF3'; ctx.fillRect(x + 8, y + 8, cellWidth - 16, cellHeight - 16);
      const image = window.PixelArt.createAsset(asset.name);
      const scale = Math.min((cellWidth - 36) / image.width, 130 / image.height, 3);
      const width = Math.floor(image.width * scale), height = Math.floor(image.height * scale);
      ctx.drawImage(image, x + Math.floor((cellWidth - width) / 2), y + 18, width, height);
      ctx.textAlign = 'center'; ctx.fillStyle = '#2F493A'; ctx.font = '600 16px "Pixelify Sans", monospace';
      ctx.fillText(asset.name.replace('background-', 'bg-'), x + cellWidth / 2, y + 160);
      ctx.fillStyle = '#64705F'; ctx.font = '600 12px Nunito, sans-serif';
      ctx.fillText(`${asset.width} × ${asset.height}`, x + cellWidth / 2, y + 178);
    });
    const catChecks = ['boku', 'momo'].map(id => {
      const actual = document.createElement('canvas'); actual.width = 24; actual.height = 20;
      window.PixelArt.drawCharacter(actual.getContext('2d'), id, 12, 20, { direction: 'down', step: 0, scale: 1 });
      const expected = window.PixelArt.createAsset(`sprite-${id}`);
      const a = actual.getContext('2d').getImageData(0, 0, 24, 20).data;
      const b = expected.getContext('2d').getImageData(0, 0, 24, 20).data;
      let opaque = 0, neutral = 0, white = 0, darkOutsideEyes = 0;
      for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) {
        const offset = (y * 24 + x) * 4;
        if (!b[offset + 3]) continue;
        opaque++;
        const r = b[offset], g = b[offset + 1], blue = b[offset + 2];
        if (r === g && g === blue) neutral++;
        if (r >= 225 && g >= 225 && blue >= 225) white++;
        const eye = y >= 8 && y <= 11 && ((x >= 5 && x <= 8) || (x >= 15 && x <= 18));
        if (!eye && r < 60 && g < 60 && blue < 60) darkOutsideEyes++;
      }
      return { id, identical: a.every((value, index) => value === b[index]), neutral: neutral === opaque, whiteRatio: white / opaque, darkOutsideEyes };
    });
    const humanPixels = (id, direction, step, crabWalk) => {
      const canvas = document.createElement('canvas'); canvas.width = 32; canvas.height = 40;
      window.PixelArt.drawCharacter(canvas.getContext('2d'), id, 16, 40, { direction, step, crabWalk, frontFacing: true });
      return canvas.getContext('2d').getImageData(0, 0, 32, 40).data;
    };
    const samePixels = (a, b) => a.every((value, index) => value === b[index]);
    const frontChecks = ['tata', 'renata'].map(id => {
      const idle = humanPixels(id, 'down', 0, false);
      const directionsFront = ['left', 'right', 'up'].every(direction => samePixels(idle, humanPixels(id, direction, 0, false)));
      const leftStep = humanPixels(id, 'down', 1, true);
      const rightStep = humanPixels(id, 'down', 3, true);
      return { id, directionsFront, stepsAlternate: !samePixels(idle, leftStep) && !samePixels(idle, rightStep) && !samePixels(leftStep, rightStep) };
    });
    const animation = document.createElement('canvas'); animation.width = 720; animation.height = 460;
    const ac = animation.getContext('2d'); ac.imageSmoothingEnabled = false;
    ac.fillStyle = '#F4F0E5'; ac.fillRect(0, 0, 720, 460); ac.strokeStyle = '#2F493A'; ac.strokeRect(12, 12, 696, 436);
    ac.textAlign = 'center'; ac.fillStyle = '#2F493A'; ac.font = '600 36px "Pixelify Sans", monospace'; ac.fillText('Jalan menghadap layar', 360, 55);
    ac.fillStyle = '#64705F'; ac.font = '600 17px Nunito, sans-serif'; ac.fillText('Langkah kecil menyamping, tubuh bergoyang ringan', 360, 84);
    ['Diam', 'Langkah kiri', 'Goyang', 'Langkah kanan'].forEach((label, index) => {
      ac.font = '600 17px "Pixelify Sans", monospace'; ac.fillStyle = '#2F493A'; ac.fillText(label, 145 + index * 145, 119);
    });
    ['tata', 'renata'].forEach((id, row) => {
      ac.textAlign = 'left'; ac.font = '600 18px "Pixelify Sans", monospace'; ac.fillStyle = '#2F493A'; ac.fillText(id === 'tata' ? 'Rahmad' : 'Renata', 26, 195 + row * 170);
      for (let index = 0; index < 4; index++) window.PixelArt.drawCharacter(ac, id, 145 + index * 145, 250 + row * 165, { direction: 'down', frontFacing: true, crabWalk: index > 0, step: index, scale: 3 });
    });
    ac.textAlign = 'center'; ac.fillStyle = '#64705F'; ac.font = '600 14px Nunito, sans-serif'; ac.fillText('Wajah dan badan tetap menghadap depan', 360, 432);
    return { catalog, assets, checks, catChecks, frontChecks, sheet: sheet.toDataURL('image/png'), animation: animation.toDataURL('image/png') };
  });
  assert.equal(result.catalog.length, 33);
  result.catChecks.forEach(check => assert.equal(check.identical, true, `Sprite ${check.id} pada scene harus sama dengan aset kucing, bukan manusia`));
  const momo = result.catChecks.find(check => check.id === 'momo');
  const boku = result.catChecks.find(check => check.id === 'boku');
  assert.equal(momo.neutral, true, 'Momo harus abu-abu seluruhnya, termasuk telinga, ekor dan bayangan');
  assert.equal(boku.neutral, true, 'Boku memakai bulu putih dan totol hitam tanpa kalung berwarna');
  assert.ok(boku.whiteRatio > 0.35, 'Boku harus dominan putih');
  assert.ok(boku.darkOutsideEyes >= 4, 'Boku harus mempunyai totol hitam di luar area mata');
  result.frontChecks.forEach(check => {
    assert.equal(check.directionsFront, true, `${check.id} harus selalu menghadap depan, bukan samping atau belakang`);
    assert.equal(check.stepsAlternate, true, `${check.id} harus mempunyai langkah kepiting bergantian`);
  });
  const destination = resolve(root, 'assets/exported');
  for (const asset of result.catalog) {
    const check = result.checks.find(item => item.name === asset.name);
    assert.equal(check.width, asset.width); assert.equal(check.height, asset.height);
    assert.ok(check.opaque > 20, `${asset.name} kosong`);
    assert.ok(check.colors >= 3, `${asset.name} tidak memiliki detail warna`);
    const group = asset.name.startsWith('background-') ? 'backgrounds' : asset.name.startsWith('sprite-') ? 'sprites' : asset.name.startsWith('portrait-') ? 'portraits' : 'props';
    await mkdir(resolve(destination, group), { recursive: true });
    const data = Buffer.from(result.assets[asset.name].split(',')[1], 'base64');
    assert.ok(data.length > 100);
    await writeFile(resolve(destination, group, `${asset.name}.png`), data);
  }
  await mkdir(resolve(root, 'docs/screenshots'), { recursive: true });
  await writeFile(resolve(root, 'docs/screenshots/asset-sheet.png'), Buffer.from(result.sheet.split(',')[1], 'base64'));
  await writeFile(resolve(root, 'docs/screenshots/gerak-kepiting.png'), Buffer.from(result.animation.split(',')[1], 'base64'));
  await writeFile(resolve(destination, 'manifest.json'), JSON.stringify({ original: true, provisional: true, source: 'js/art.js', assets: result.catalog.map(asset => ({ ...asset, path: `exported/${asset.name.startsWith('background-') ? 'backgrounds' : asset.name.startsWith('sprite-') ? 'sprites' : asset.name.startsWith('portrait-') ? 'portraits' : 'props'}/${asset.name}.png` })) }, null, 2));
  console.log(`${result.catalog.length} aset PNG orisinal diekspor ke assets/exported/.`);
  console.log('Pratinjau: docs/screenshots/asset-sheet.png');
} finally { await browser.close(); }

// --- Daftar foto galeri: pindai assets/foto sesuai config (huruf besar-kecil harus tepat) ---
function caseSensitiveExists(base, relative) {
  let current = base;
  for (const segment of relative.split(/[\\/]/).filter(Boolean)) {
    if (!existsSync(current)) return false;
    const entries = readdirSync(current);
    if (!entries.includes(segment)) return false;
    current = resolve(current, segment);
  }
  return true;
}

const configSource = readFileSync(resolve(root, 'config.js'), 'utf8');
const configSandbox = {};
new Function('window', configSource)(configSandbox);
const titles = (configSandbox.WEDDFLIX && configSandbox.WEDDFLIX.titles) || {};
const photoKeys = Object.keys(titles)
  .filter(key => /^(galeri|momen)-\d+$/.test(key))
  .sort((a, b) => {
    const [groupA, numberA] = a.split('-');
    const [groupB, numberB] = b.split('-');
    if (groupA !== groupB) return groupA === 'galeri' ? -1 : 1;
    return Number(numberA) - Number(numberB);
  });
const seenSources = new Set();
const galleryPhotos = [];
for (const key of photoKeys) {
  const entry = titles[key];
  const src = entry && entry.image;
  if (!src || seenSources.has(src) || !caseSensitiveExists(root, src)) continue;
  seenSources.add(src);
  galleryPhotos.push({ src, title: entry.title || key });
}
// File yang benar-benar ada di assets/foto (nama bebas) — judul diambil berurutan dari config
const fotoDir = resolve(root, 'assets/foto');
if (existsSync(fotoDir)) {
  const usedTitles = new Set(galleryPhotos.map(photo => photo.title).filter(Boolean));
  let titleCursor = 0;
  const files = readdirSync(fotoDir).filter(name => /\.(jpe?g|png|webp)$/i.test(name)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  for (const name of files) {
    const src = `assets/foto/${name}`;
    if (seenSources.has(src)) continue;
    seenSources.add(src);
    let title;
    while (titleCursor < photoKeys.length) {
      const candidate = titles[photoKeys[titleCursor]] && titles[photoKeys[titleCursor]].title;
      titleCursor += 1;
      if (candidate && !usedTitles.has(candidate)) {
        title = candidate;
        usedTitles.add(candidate);
        break;
      }
    }
    if (title) galleryPhotos.push({ src, title });
    else galleryPhotos.push({ src });
  }
}
const photoBanner = '// Daftar foto galeri — dibuat otomatis oleh `npm run export:assets`.\n// Letakkan foto di assets/foto/ lalu jalankan ulang perintah tersebut.\n';
await writeFile(resolve(root, 'js/photos-data.js'), photoBanner + `window.PHOTO_LIST = ${JSON.stringify(galleryPhotos, null, 2)};\n`, 'utf8');
console.log(galleryPhotos.length
  ? `${galleryPhotos.length} foto galeri terdaftar di js/photos-data.js.`
  : 'Belum ada foto di assets/foto — galeri memakai scene game.');
