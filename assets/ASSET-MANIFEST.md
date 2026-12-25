# Manifest aset pixel art — Seberang Cerita Kita

## Status dan asal visual

**Seluruh visual dalam `js/art.js` adalah rancangan sementara dan orisinal**, dibuat khusus untuk prototipe ini dengan isi persegi/piksel, siluet bertingkat, dan palet hangat. Aset tidak diambil, disalin, atau dimodifikasi dari Stardew Valley maupun sumber lain. Tidak ada gambar eksternal, hotlink, library gambar, atau font eksternal pada artwork.

Karakter adalah interpretasi pixel dari ciri pada brief, **bukan gambar wajah asli**. Desa, dermaga, kapal, area pertemuan, dan dekorasi kedua kamar bersifat fiktif, **bukan rekonstruksi lokasi asli**. Warna serta pola bulu Boku dan Momo mengikuti informasi Anda: Boku dominan putih dengan totol hitam, Momo abu-abu seluruhnya. Detail wajah tetap stilasi pixel, bukan foto peliharaan asli. Percakapan dilakukan dari kamar masing-masing sesuai arahan Anda.

## Implementasi dan kontrak

Modul `js/art.js` adalah script klasik browser, tanpa import, yang mengekspor `window.PixelArt` sesuai `docs/art-contract.md`:

- `palette`: palet internal orisinal yang dibekukan; nama token mengikuti warna utama `DESIGN.md` dan menambah warna lingkungan/karakter.
- `drawBackground(ctx, scene, { time: 0, distance: 0, reducedMotion: false })`.
- `drawChatState(ctx, { activeSpeaker: 'tata', time: 0, reducedMotion: false, exploring: false, typing: false, tata: { x: 112, y: 242, direction: 'right', step: 0 } })`: Rahmad dan Renata di kamar masing-masing, ponsel kecil, bubble pesan, serta Boku dan Momo di lantai kamar. Opsi exploring memakai posisi Rahmad yang dapat dimainkan; typing menganimasikan titik bubble Renata.
- `drawCharacter(ctx, id, x, y, { direction: 'down', step: 0, scale: 1 })`.
- `drawPortrait(ctx, id, x, y, size = 64)`.
- `drawBus(ctx, x, y, { time: 0, bump: false })`: x kiri, y ban paling bawah; tiga pusat jalur y165/225/285, busY+29.
- `drawDockGate(ctx, x, y, { scale: 1, barrierOpen: 0, arrived: false })`: gerbang 240×220, x pusat dan y bawah. Dibuat berdasarkan referensi visual pengguna: atap krem-biru, pos jaga, pagar, lampu, rambu, marka kuning-hitam, dan palang merah-putih. Dipanggil hanya ketika gerbang.visible; setelah lima hati masuk dari kanan pada sisi atas jalan y220, scale0.78. Palang terbuka mengikuti barrierOpen dan sudah terbuka saat arrived.
- `drawBoatRunner(ctx, x, y, { time: 0, bump: false })`: kapal hadap atas48×76.
- `drawRock(ctx, x, y, { scale: 1 })`: batu laut54×42.
- `drawSmallIsland(ctx, x, y, { scale: 1 })`: pulau kecil70×54.
- `drawDestinationIsland(ctx, x, y, { scale: 1 })`: pulau tujuan220×230 dengan pepohonan dan dermaga.
- `drawHeart(ctx, x, y, { scale: 1, filled: true })`.
- `drawInvitation(ctx, x, y, { open: false })`: kanvas runtime 300 × 200 untuk undangan pernikahan pembuka (amplop tertutup/terbuka dengan nama TATA & RENATA). Tidak diekspor sebagai PNG; digambar langsung ke `#invitation-canvas`. Bagian undangan memakai `drawPortrait` (mempelai) dan `drawBackground` (enam thumbnail galeri 160 × 90).
- `drawHole(ctx, x, y, width = 46)`.
- `drawSign(ctx, x, y, { text: 'DERMAGA', finish: false })`.
- `drawProp(ctx, type, x, y, { scale: 1 })`.
- `assetCatalog()`: array baru berisi `{ name, label, category, width, height }`.
- `createAsset(name)`: canvas browser baru setiap panggilan, sudah digambar dan siap diekspor menjadi PNG. Nama tidak dikenal menghasilkan `RangeError`.

Semua koordinat dan ukuran gambar dibulatkan pada grid piksel. Bentuk dibuat dari `fillRect`, termasuk polygon raster scanline, oval bertingkat, dan garis Bresenham. Transform internal digunakan untuk jangkar dan skala; skala fraksional dirender melalui canvas internal dengan `imageSmoothingEnabled = false`, bukan gambar eksternal. Tidak ada gradient, blur, atau asset sprite pihak ketiga.

`time` adalah waktu berlalu dalam **detik**, sesuai pemakaian engine; `distance` dalam **piksel dunia**. Animasi air, foam, awan kecil, dan kunang-kunang lembut. `reducedMotion: true` membekukan animasi otonom dan tidak menggeser parallax karena `distance`; posisi tetap objek dan logika permainan tidak diubah oleh modul. `createAsset` memakai waktu/jarak nol dan reduced motion, sehingga hasil deterministik. Latar statis adalah cache internal gambar buatan sendiri, bukan dependensi file PNG.

Hanya plang yang memuat teks gambar `DERMAGA` dan/atau `FINIS`; tidak ada teks cerita di background. Sign menolak teks lain dan memakai `DERMAGA` sebagai label aman. `text: 'FINIS'` juga didukung; `finish: true` pada plang DERMAGA menambahkan tulisan kecil `FINIS`.

## Katalog aset

Nama berikut adalah nilai tepat untuk `createAsset(name)` dan dikembalikan oleh `assetCatalog()`. Total **33 aset**: 21 aset utama dan 12 properti.

### Background — 640 × 360

| Nama | Label / isi visual |
| --- | --- |
| `background-village` | Desa fiktif hangat di tepi selat. Pepohonan berlapis, atap bertekstur dan genting berselang, jendela dan kotak bunga, jalan setapak terbuka, laut berfoam, dermaga kayu kecil di kiri bawah. Kiri disederhanakan untuk panel menu; ruang karakter x420..560 / y235..295 bebas dari properti. |
| `background-village-evening` | Susunan desa yang sama dengan langit persik, hangat sore, hijau keemasan, jendela bercahaya, dan kunang-kunang piksel untuk ending. |
| `background-chat` | Dua kamar fiktif berdampingan: kamar Rahmad bernuansa biru di kiri dan kamar Renata bernuansa rose di kanan. Masing-masing memiliki tempat tidur, meja, jendela, lantai kayu, dan tanaman kecil. Bagian tengah tenang untuk panel chat HTML. Dekorasi bukan klaim kamar asli. |
| `background-bus` | Jalan samping tiga jalur, pusat y165/225/285, marka putus-putus, bukit dan desa kecil di horizon, rumput di bawah jalan. Bus maju otomatis dan pemain pindah jalur naik/turun. Gerbang tersembunyi sebelum lima hati, kemudian masuk dari kanan dan bus bergerak ke kanan hingga tiba. |
| `background-ferry` | Dek kapal biru-krem dengan rumah kemudi, pelampung, pagar dan papan kayu. Scene lama tetap tersedia sebagai aset.
| `background-ferry-runner` | Laut tiga jalur vertikal dengan arus air. Kapal di x200/320/440, batu dan pulau kecil bergerak dari atas ke bawah. Pulau tujuan muncul dari ujung atas menjelang akhir rute. |
| `background-meeting` | Tepian selat fiktif bernuansa sore, pulau jauh dan perahu kecil. Jalan panjang horizontal bebas pada x65..575 / y200..285; pohon, rumah, bunga, bangku, dan lampu berada di luar jalur. Area sekitar Renata (490,220) dibiarkan tenang. |

### Sprite karakter

Ekspor: arah bawah, `step: 0`, skala 1, latar transparan. API aset mendukung down/up/left/right, tetapi **semua scene game memakai manusia yang selalu menghadap depan**. Empat frame jalan kepiting memakai kaki menyamping dan goyangan ringan, bukan wajah samping atau belakang.

| Nama | Ukuran | Ciri visual |
| --- | --- | --- |
| `sprite-tata` | 32 × 40 | Manusia dewasa; rambut pendek gelap dengan belahan kecil, mata hangat, pipi dan senyum, kemeja biru `#537D9C`, celana krem, sepatu gelap, ransel cokelat bertali. Wajah samping, belakang, dan depan memakai ciri yang sama. |
| `sprite-renata` | 32 × 40 | Manusia dewasa; rambut gelap panjang yang menjadi siluet depan, belakang, dan samping, atasan rose `#C77974`, bawahan krem, wajah hangat dengan mata, pipi, dan senyum yang konsisten. |
| `sprite-boku` | 24 × 20 | Kucing dengan bulu dominan putih, totol hitam pada kepala/tubuh/ekor, mata hitam dan bayangan abu muda. Tanpa kalung atau lonceng yang sebelumnya hanya usulan. |
| `sprite-momo` | 24 × 20 | Kucing abu-abu seluruhnya, dengan moncong abu muda, telinga dan ekor abu, serta detail gelap grayscale. Tidak ada bulu oranye atau kalung merah muda. |

### Potret karakter — 64 × 64

| Nama | Isi visual |
| --- | --- |
| `portrait-tata` | Potret dada, rambut pendek gelap, mata gelap, pipi hangat, kemeja biru, kerah dan tali ransel cokelat; latar biru lembut dengan daun kecil. |
| `portrait-renata` | Potret dada, rambut panjang gelap dengan belahan yang sama, mata dan pipi konsisten, atasan rose, kerah dan detail bunga kecil; latar rose lembut. |
| `portrait-boku` | Kucing putih dominan dengan totol hitam, mata, telinga dan moncong yang konsisten dengan sprite. Tanpa kalung biru; latar krem lembut. |
| `portrait-momo` | Kucing abu-abu seluruhnya dengan moncong abu muda dan detail wajah grayscale yang sama dengan sprite. Tanpa garis ginger atau kalung rose. |

Potret adalah gambar opaque 64 × 64, dengan bingkai piksel tipis, tanpa teks dan tanpa klaim kemiripan wajah asli.

### Properti wajib

| Nama | Ukuran | Isi / jangkar |
| --- | --- | --- |
| `prop-bus` | 104 × 58 | Bus krem-biru, tiga jendela penumpang, sopir kecil, penanda Rahmad berupa rambut gelap/kemeja biru/tali cokelat. Dua ban bertingkat, hub, lampu, bumper dan bagasi kecil. x kiri, y tepi bawah ban; `BusCourse.getBusX()` dan `busY+29`, `bump` menandai perlambatan. |
| `prop-hole` | 46 × 14 | Aspal pecah, tepi bertingkat dan lubang gelap. x/y pusat; lebar default 46, lebar positif lain didukung. Panggilan permainan y307. |
| `prop-heart` | 16 × 16 | Hati rose, tepi gelap dan highlight piksel. x/y pusat; `filled: false` menghasilkan hati kosong. |
| `prop-dermaga-sign` | 96 × 76 | Plang kayu bertekstur dengan tiang dan kaki, label piksel DERMAGA. x pusat, y bawah. Dipakai sebagai aset tambahan/album; bukan penanda yang muncul tiba-tiba di mini-game bus. |
| `prop-dock-gate` | 240 × 220 | Gerbang sesuai referensi pengguna: atap miring krem-biru, papan GERBANG DERMAGA, pos jaga, jendela, pagar, lampu, rambu HATI-HATI dan JALUR MASUK, marka kuning-hitam, serta palang merah-putih yang terangkat. x pusat, y bawah. Tersembunyi sebelum lima hati; masuk bertahap dari kanan pada sisi atas jalan. |
| `prop-boat-runner` | 48 × 76 | Kapal hadap atas biru/krem dengan jendela, Rahmad kecil, mesin, dan jejak air. |
| `prop-rock` | 54 × 42 | Batu laut abu-abu dengan tepi air. |
| `prop-small-island` | 70 × 54 | Pulau kecil pasir/hijau dengan pohon dan tepi air. |
| `prop-destination-island` | 220 × 230 | Pulau tujuan besar dengan pepohonan, pasir, bunga, dan dermaga kayu panjang. Muncul bertahap dari ujung atas. |
| `prop-lifebuoy` | 24 × 24 | Pelampung krem/rose dengan tali. Bagian tengah transparan pada ekspor. |
| `prop-bench` | 44 × 28 | Bangku kayu dengan palang, kaki dan highlight. x pusat, y bawah. |

### Properti tambahan yang didukung `drawProp`

Semuanya berjangkar x pusat / y bawah dan dapat diekspor melalui `createAsset`.

| Nama | Ukuran | Isi |
| --- | --- | --- |
| `prop-flowerpot` | 24 × 28 | Pot terakota, daun, bunga rose dan krem. |
| `prop-lamp` | 24 × 46 | Tiang lampu forest dan rumah lampu bercahaya krem hangat. |
| `prop-shell` | 16 × 12 | Kerang krem dengan rusuk piksel. |
| `prop-bag` | 22 × 24 | Ransel cokelat yang sama warna dan detailnya dengan ransel Rahmad. |
| `prop-message` | 26 × 20 | Amplop/pesan krem dengan hati rose, tanpa isi cerita atau nama platform. |
| `prop-cat-photo` | 34 × 28 | Bingkai foto kayu berisi Boku putih bertotol hitam dan Momo abu-abu pixel kecil, tanpa kalung dan tanpa teks. |
| `prop-dermaga-finish` | 96 × 76 | Plang DERMAGA dengan tulisan kecil FINIS dan penanda emas. |

`drawProp` menerima `bench`, `lifebuoy`, `flowerpot`, `lamp`, `shell`, `bag`, `message`, dan `cat-photo`. Alias tambahan yang didukung: `bus`, `heart`, `hole`, `sign`, `dermaga-sign`, `dermaga-finish`; ukuran ekspor dan jangkar khusus bus/hole/heart tetap mengikuti kontrak. Jenis properti yang tidak dikenal tidak menggambar apa pun.

## Palet dan komposisi

`PixelArt.palette` memuat warna internal seperti forest `#2F493A`, biru Rahmad `#537D9C`, rose Renata `#C77974`, cokelat ransel `#815F49`, putih Boku `#F5F5F5`, dot hitam `#252525`, serta abu-abu Momo `#999999` dengan detail grayscale. Warna lingkungan menggunakan hijau sage, biru laut teredam, plaster krem, terakota dan cahaya emas. Tidak menggunakan neon atau gradasi ungu.

Latar village/ferry/meeting menyisakan jalur bermain yang terbuka. Bus selalu 104 × 58 dengan jangkar kiri/bawah, manusia 32 × 40 dengan jangkar pusat/kaki, kucing 24 × 20 dengan jangkar pusat/kaki. Heart dan hole memakai jangkar pusat. Label plang juga perlu tersedia sebagai teks HTML yang terbaca di luar canvas, sesuai `DESIGN.md`.

## Verifikasi browser dan ekspor

Sintaks diperiksa dengan `node --check js/art.js`. Prototipe diuji di Chrome headless pada desktop 1280px, ponsel 375px dengan kontrol sentuh, serta tablet 768px. Keenam scene, bus tiga jalur, kemunculan hati/lubang acak, pendekatan gerbang dermaga, pertemuan, dan ending berhasil dimainkan.

**33 PNG telah diekspor ke `assets/exported/`** melalui `npm run export:assets`. Dimensi setiap aset sesuai katalog, gambar tidak kosong, dan detail warna diperiksa dari rasterisasi browser. Regresi pixel memeriksa karakter menghadap depan, langkah kepiting bergantian, warna kucing, kapal runner, serta gerbang dermaga. Laporan di `docs/QA.md`.

Pengujian akhir menghasilkan 69 test logika/aset/server dan 25 pemeriksaan browser yang lulus. Save bus/kapal mekanik lama diganti dengan aman, sementara progres cerita sebelumnya tetap tersimpan. Visual tetap orisinal dengan dekorasi kamar fiktif sesuai arahan scene pengguna.
