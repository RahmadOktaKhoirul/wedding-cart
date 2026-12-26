import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
const required = ['index.html', 'broadcast.html', 'styles.css', 'config.js', 'js/photos-data.js', 'js/story-data.js', 'js/art.js', 'js/game-logic.js', 'js/audio.js', 'js/ui.js', 'js/game.js', 'js/broadcast.js', 'assets/favicon.svg'];
for (const file of required) {
  try { await stat(resolve(root, file)); }
  catch { console.error(`File belum tersedia: ${file}`); process.exit(1); }
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of ['index.html', 'broadcast.html', 'styles.css', 'config.js', 'js', 'assets']) {
  await cp(resolve(root, file), resolve(output, file), { recursive: true });
}
for (const file of ['README.md', 'PRODUCT.md', 'DESIGN.md', 'EVIDENCE.md', 'story.md', 'story-draft.md', 'babak-plan.md']) {
  try { await cp(resolve(root, file), resolve(output, file)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
console.log('Build selesai: dist/index.html');
console.log('Game dapat dibuka langsung dari dist/index.html atau disajikan sebagai situs statis.');
