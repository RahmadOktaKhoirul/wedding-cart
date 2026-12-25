# Kontrak modul pixel art

File pemilik: `js/art.js`. Modul harus bekerja di browser dengan script klasik, tanpa import dan tanpa library.

```js
window.PixelArt = {
  palette,
  drawBackground(ctx, scene, { time: 0, distance: 0, reducedMotion: false }),
  drawChatState(ctx, { activeSpeaker: 'tata', time: 0, reducedMotion: false, exploring: false, typing: false, tata: { x: 112, y: 242, direction: 'down', step: 0 } }),
  drawCharacter(ctx, id, x, y, { direction: 'down', step: 0, scale: 1, frontFacing: true, crabWalk: false }),
  drawPortrait(ctx, id, x, y, size = 64),
  drawBus(ctx, x, y, { time: 0, bump: false }),
  drawHeart(ctx, x, y, { scale: 1, filled: true }),
  drawInvitation(ctx, 150, 100, { open: false }),
  drawHole(ctx, x, y, width = 46),
  drawSign(ctx, x, y, { text: 'DERMAGA', finish: false }),
  drawDockGate(ctx, x, y, { scale: 1, barrierOpen: 0, arrived: false }),
  drawBoatRunner(ctx, x, y, { time: 0, bump: false }),
  drawRock(ctx, x, y, { scale: 1 }),
  drawSmallIsland(ctx, x, y, { scale: 1 }),
  drawDestinationIsland(ctx, x, y, { scale: 1 }),
  drawProp(ctx, type, x, y, { scale: 1 }),
  assetCatalog(),
  createAsset(name)
};
```

Canvas dunia selalu **640 × 360**. Gambar memakai koordinat bulat, pixel art orisinal, tanpa gambar eksternal dan tanpa menyalin aset Stardew Valley.

## Scene background

- `village`: desa fiktif yang nyaman di tepi air, rumah kecil, pohon, bunga, jalan setapak, dermaga kecil di kiri bawah. Bagian kiri memberi ruang untuk panel menu x24..306; area karakter di kanan sekitar x420..560, y235..295. Rumah dan pepohonan dominan di bagian atas, jalan utama bebas di y235..300.
- `village-evening`: variasi hangat dari desa yang sama, dipakai untuk ending.
- `chat`: dua kamar fiktif berdampingan, Rahmad di kiri dan Renata di kanan. Area kamar kiri x16..202,y22..326 dan kanan x438..624,y22..326. Masing-masing mempunyai tempat tidur, meja, jendela dan dekorasi. Bagian tengah tenang untuk panel chat HTML. Dekorasi bukan klaim kamar asli.
- `drawChatState`: Rahmad sekitar (112,242) dan Renata (528,242) selalu menghadap depan, dengan ponsel kecil, bubble pesan, serta Boku dan Momo di lantai kamar. Dipakai setelah background chat agar kedua tokoh terlihat mengobrol dari kamar masing-masing. `exploring:true` memakai posisi dan langkah Rahmad yang dapat dimainkan, serta menaruh ponsel di meja. Rahmad berjalan kepiting dengan kaki menyamping bila bergerak. `typing:true` membuat titik bubble Renata bergerak kecuali reduced motion. `createAsset('background-chat')` mengekspor kamar tanpa karakter agar reusable.
- `bus`: jalan samping tiga jalur y132..320, pusat jalur y165/225/285, marka putus-putus di y195 dan255. Bus bergerak naik/turun antar jalur dan maju otomatis. Bukit/desa kecil berada di y110..132. Background bergerak mengikuti `distance`. Gerbang tersembunyi selama pengumpulan hati, lalu masuk bertahap dari kanan setelah lima hati.
- `ferry-runner`: laut tiga jalur vertikal dengan arus air bergerak mengikuti `distance`. Kapal berada di sekitar x200/320/440, y286. Batu, pulau kecil, dan hati bergerak dari atas ke bawah. Pulau tujuan baru muncul bertahap dari ujung atas menjelang akhir rute. Background `ferry` lama tetap tersedia sebagai aset dek kapal.
- `meeting`: area fiktif di tepi selat, jalan panjang horizontal yang bebas untuk berjalan pada x65..575, y200..285. Pepohonan, bunga, rumah ada di luar jalur agar tidak menutupi karakter. Renata akan ditempatkan sekitar x490, y220. Rahmad mulai sekitar x100, y250. Bisa memakai palet hangat seperti sore hari, tanpa mengklaim lokasi asli.

## Karakter

`drawCharacter`: x adalah pusat dan y adalah posisi kaki. Sprite manusia 32 × 40; kucing 24 × 20. **Untuk manusia, default selalu menghadap depan**, meskipun direction left/right/up. `frontFacing:true` mengunci wajah depan; `crabWalk:true` dan `step` 1/2/3 memberi kaki menyamping serta goyangan kecil. `allowTurn:true` hanya tersedia bila kelak dibutuhkan untuk melihat aset arah lain; seluruh scene game tidak memakainya. Wajah, rambut, dan palet selalu konsisten.

- `tata`: pria dewasa, rambut pendek gelap, kemeja biru `#537D9C`, celana krem, ransel cokelat `#815F49`. Kulit hangat, wajah ramah.
- `renata`: wanita dewasa, rambut gelap panjang, atasan merah muda `#C77974`, bawahan krem. Siluet rambut panjang konsisten saat jauh/dekat.
- `boku`: kucing Rahmad, bulu dominan putih dengan totol hitam pada kepala, tubuh dan ekor. Tanpa kalung/lonceng yang sebelumnya hanya asumsi desain.
- `momo`: kucing Renata, abu-abu seluruhnya termasuk telinga, ekor, bayangan dan detail. Palet grayscale, tanpa bulu oranye atau kalung merah muda.

`drawPortrait` harus membuat potret 64 × 64 dari fitur karakter yang sama. Pasangan avatar/sprite tidak boleh tampak sebagai orang berbeda.

## Properti dan bus

- `drawBus`: x kiri, y posisi ban paling bawah, ukuran 104 × 58. Bus dipanggil dengan x=`BusCourse.getBusX()` dan y=`busY+29`; tiga pusat jalur y165/225/285. Bus krem/biru dengan jendela dan roda, penanda Rahmad. `bump` menandai perlambatan sesaat.
- `drawHole`: x pusat, y pusat pada salah satu jalur, width default 46.
- `drawDockGate`: x pusat, y bawah, ukuran240×220. Gerbang terinspirasi referensi pengguna: atap miring krem-biru, papan GERBANG DERMAGA, pos jaga berjendela, pagar, lampu, HATI-HATI, JALUR MASUK, marka kuning-hitam, dan palang merah-putih. Jangan dipanggil sebelum `gate.visible` benar. Setelah lima hati, gerbang mulai di luar sisi kanan x760, menuju x520 pada sisi atas jalan (y220, scale0.78). `barrierOpen` 0..1 mengangkat palang saat bus mendekat; `arrived:true` memastikan palang terbuka. Bus melewati jalur atas y165 dan x100→420 hingga tiba. Jalur bawah tetap lega.
- `drawBoatRunner`: x pusat dan y pusat, ukuran48×76. Kapal menghadap atas dengan biru/krem, jendela, Rahmad kecil di dalam, dan jejak air.
- `drawRock`: x/y pusat, ukuran54×42, batu laut abu-abu.
- `drawSmallIsland`: x/y pusat, ukuran70×54, pulau kecil pasir/hijau dengan pohon.
- `drawDestinationIsland`: x/y pusat, ukuran220×230. Pulau besar dengan pepohonan dan dermaga kayu panjang. Muncul bertahap dari ujung atas ketika progress rute meningkat.
- `drawHeart`: x,y pusat pada jalur acak, gambar hati pixel 16 × 16.
- `drawInvitation`: x pusat, y pusat, kanvas300 × 200 untuk layar undangan pernikahan pembuka. `{ open: false }` menggambar amplop tertutup dengan lipatan pink, pita emas, dan segel hati; `{ open: true }` mengangkat lipatan ke atas lalu menampilkan surat **TATA & RENATA** di depan lipatan (lipatan harus digambar sebelum surat agar nama tidak terpotong). Hanya dipakai pada `#invitation-canvas`, bukan aset ekspor PNG.
- `drawSign`: x pusat, y bawah, sekitar 96 × 76. Teks `DERMAGA`, atau `DERMAGA` dengan tulisan kecil `FINIS` jika finish.
- `drawProp`: x pusat, y bawah. Jenis yang didukung: `bench`, `lifebuoy`, `flowerpot`, `lamp`, `shell`, `bag`, `message`, `cat-photo`.

## Ekspor aset

`assetCatalog()` mengembalikan array objek `{name, label, category, width, height}`.

Nama aset wajib:
- background-village, background-village-evening, background-chat, background-bus, background-ferry, background-ferry-runner, background-meeting.
- sprite-tata, sprite-renata, sprite-boku, sprite-momo.
- portrait-tata, portrait-renata, portrait-boku, portrait-momo.
- prop-bus, prop-hole, prop-heart, prop-dermaga-sign, prop-dock-gate, prop-lifebuoy, prop-bench, prop-boat-runner, prop-rock, prop-small-island, prop-destination-island.

`createAsset(name)` mengembalikan canvas terpisah yang sudah digambar, dengan ukuran aset sebenarnya, sehingga dapat diekspor sebagai PNG. Background 640×360, sprite manusia 32×40, sprite kucing 24×20, potret 64×64, properti sesuai ukuran di atas. Gambar tidak bergantung pada frame animasi eksternal.

## Kualitas

Buat detail pixel yang hangat: tepi air, bunga kecil, atap bertekstur, tanaman, highlight jendela, bayangan yang sederhana. Hindari bentuk generik seperti hanya kotak kosong. Gunakan palet seimbang, jernih, dan karakter yang mudah dikenali pada ukuran kecil. Semua aset orisinal. Jangan mengubah HTML, CSS, cerita, atau file di luar `js/art.js` dan `assets/ASSET-MANIFEST.md`.
