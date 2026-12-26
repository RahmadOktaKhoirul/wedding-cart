# Aset gambar Seberang Cerita Kita

Seluruh pixel art dibuat orisinal dalam `js/art.js`. PNG di sini adalah hasil ekspor gambar yang sama, bukan sprite yang diunduh dari game lain.

## Folder

| Folder | Isi |
| --- | --- |
| `exported/backgrounds/` | 6 background, masing-masing 640 × 360 |
| `exported/sprites/` | Rahmad, Renata 32 × 40; Boku, Momo 24 × 20; transparan |
| `exported/portraits/` | 4 potret karakter, masing-masing 64 × 64 |
| `exported/props/` | Bus, lubang, hati, gerbang dermaga, kapal runner, batu, pulau kecil, pulau tujuan, dan properti lainnya |
| `exported/manifest.json` | Nama, ukuran, kategori, dan lokasi seluruh 33 aset |
| `foto/` | Foto asli (opsional) untuk galeri undangan — nama bebas |

Game membuat gambar dari `js/art.js` saat dijalankan. PNG ini disediakan agar aset bisa dilihat, dipakai ulang, atau diganti pada pengembangan berikutnya.

## Foto galeri undangan

Letakkan foto asli (`.jpg` / `.jpeg` / `.png` / `.webp`) di folder ini dengan nama bebas, lalu jalankan `npm run export:assets`. Daftarnya ditulis ke `js/photos-data.js` dan galeri undangan menampilkannya dengan bingkai polaroid polos tanpa keterangan — judul dari `config.js` hanya dipakai sebagai teks alternatif untuk pembaca layar. Tanpa foto, galeri memakai scene game; foto yang gagal dimuat otomatis diganti scene.

## Menghasilkan ulang

```bash
npm run export:assets
```

Perintah ini juga memeriksa bahwa sprite kucing yang dipakai di scene identik dengan aset kucingnya. Regresi warna memastikan Momo grayscale seluruhnya dan Boku dominan putih dengan totol hitam, sesuai informasi terbaru pengguna.

Acuan visual: `../DESIGN.md`. Katalog dan fungsi gambar: `ASSET-MANIFEST.md`. Pratinjau seluruh aset: `../docs/screenshots/asset-sheet.png`.

Visual ini **rancangan sementara yang fiktif**, bukan foto wajah, peliharaan, atau lokasi asli Rahmad dan Renata.
