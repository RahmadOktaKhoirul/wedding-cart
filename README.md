# Seberang Cerita Kita

**Prototipe game cerita romantis pixel art 2D tentang Rahmad dan Renata.** Dibuat dari kisah di `story.md` dan informasi tambahan yang Anda tulis di `story-draft.md`.

## Cara bermain

Cara paling mudah: buka **`index.html`** di Chrome atau Edge.

Di Windows, lokasi file ini `D:\Game\index.html`. Klik dua kali file tersebut. Game berjalan tanpa instalasi library dan tanpa koneksi internet. Font, gambar, musik sederhana, dan seluruh kode sudah tersedia secara lokal.

### Menjalankan server lokal, jika diperlukan

Pastikan Node.js sudah terpasang, lalu buka terminal di folder game:

```bash
npm start
```

Buka **http://127.0.0.1:4173**. Tekan `Ctrl+C` di terminal untuk menghentikan server. Menjalankan server tidak memerlukan `npm install` karena game dan server memakai fitur bawaan.

## Kontrol

| Tempat | Kontrol |
| --- | --- |
| Menjelajah kamar dan tempat pertemuan | WASD atau tombol panah |
| Mini-game kapal | ←→ atau A/D untuk pindah tiga jalur; kapal maju otomatis |
| Berinteraksi / melanjutkan | E atau Enter |
| Mini-game bus | ↑↓ atau W/S untuk pindah tiga jalur; bus maju otomatis |
| Jeda / lanjut | Esc atau P |
| Memilih chat atau lamaran | Klik, sentuh, atau tombol 1 / 2 |
| Membuka undangan pembuka | Klik **Buka Undangan**, lalu **Mainkan Game** (satu-satunya tombol main); tombol **Kembali** (tampil kapan saja) untuk kembali ke undangan; **Lewati Intro** atau Esc ke menu |

Di ponsel tersedia tombol arah dan interaksi saat menjelajah kamar serta tempat pertemuan. Pada bus, gunakan **Naik** dan **Turun**. Pada kapal, gunakan **Kiri** dan **Kanan**. Kamu juga bisa mengetuk jalur yang diinginkan. Menekan interaksi ketika masih jauh membuat Rahmad berjalan sendiri menuju penanda tujuan. Saat bermain dalam mode potret di ponsel, muncul tips **Putar HP** agar tampilan lebih lega — tips bisa ditutup dan tidak muncul lagi. Saat bermain, header dan daftar babak juga disembunyikan di ponsel supaya tampilan game lega dan tidak perlu scroll panjang.

**Undangan pernikahan:** setiap kali game dibuka, muncul undangan digital pernikahan bertema sama dengan game, memakai data dari `config.js`: **Mempelai** (Rahmad Okta Khoirul & Renata Putri Andriani beserta orang tua), **Jadwal** akad 13.00–14.00 dan resepsi 15.00–21.00 WIB pada Selasa, 29 Desember 2026 di Gresik lengkap dengan tautan peta, **Hitung Mundur** menuju hari-H, bagian **Kisah Kita** dengan tombol **Mainkan Game** beranimasi (kilau melintas, ikon meluncur, hati melayang) dan catatan “Mainkan game untuk mengetahui kisah cinta Rahmad dan Renata” yang langsung membawa ke permainan, **Galeri Kenangan** (bingkai polaroid polos; foto asli dari `assets/foto/` tampil otomatis setelah `npm run export:assets`, fallback ke scene game), **RSVP & Ucapan** (konfirmasi kehadiran + nama + ucapan; tersimpan ke Firebase Realtime Database sebagai buku tamu bersama, tetap lokal saat offline), serta **Amplop Digital** dengan tombol salin. Undangan dihiasi ornamen bergerak: amplop mengangguk pelan, deretan hati bergoyang, dan hati kecil di samping judul. Setelah itu, tombol **Kembali** di toolbar — tampil kapan saja, dari menu maupun permainan — membuka halaman undangan ini lagi. Tekan **Lewati Intro** atau Esc jika ingin langsung ke menu.

**Menjelajahi kamar:** pada babak chat, pilih **Jelajahi kamar**. Rahmad dapat berjalan di kamarnya, mendekati Boku lalu menekan E untuk mengelusnya. Dekati ponsel untuk kembali ke percakapan, atau gunakan tombol **Kembali ngobrol**. Renata dan Momo tetap berada di kamar kanan. Progres eksplorasi disimpan beserta tahap chat sebelumnya.

Saat memilih balasan, Renata menampilkan indikator sedang membalas. Pesan masuk dengan animasi ringan. Jika perangkat memakai reduced motion, pesan langsung muncul tanpa animasi dekoratif.

Suara menyala sejak awal. Aplikasi langsung mencoba berbunyi begitu halaman undangan terbuka; browser yang ketat baru mengizinkan setelah sentuhan pertama (kebijakan autoplay), dan listener siap menangkap sentuhan itu. Melodi latar kini lebih terdengar. Matikan atau nyalakan kembali lewat tombol **Suara** di header; volumenya dua kali lebih keras dari sebelumnya. Preferensi pengurangan animasi pada perangkat dihormati.

**Gaya berjalan:** Rahmad dan Renata selalu menghadap layar. Saat bergerak, kaki melangkah kecil menyamping dan tubuh bergoyang ringan seperti berjalan kepiting. Tidak memakai tampilan samping atau belakang. Pratinjau empat frame tersedia di `docs/screenshots/gerak-kepiting.png`.

## Enam babak yang bisa dimainkan

| Babak | Background | Aset dan permainan |
| --- | --- | --- |
| 1. Sapaan pertama | Kamar Rahmad dan kamar Renata yang ditampilkan berdampingan | Rahmad dapat menjelajahi kamar, mengelus Boku, dan kembali ke ponsel. Renata membalas dengan indikator chat |
| 2. Tentang Boku & Momo | Kamar masing-masing tetap terlihat | Boku putih bertotol hitam, Momo abu-abu penuh, dua pilihan bubble chat, respons Renata yang berbeda |
| 3. Berani menemuimu | Jalan samping tiga jalur | Bus maju otomatis, ↑↓ pindah jalur, lubang dan hati acak. Setelah lima hati, gerbang masuk dari kanan pada sisi atas jalan dan bus tiba lewat jalur atas |
| 4. Menyeberangi selat | Laut tiga jalur seperti Subway Surfers | Kapal maju otomatis, ←→ pindah jalur, hindari batu dan pulau kecil, ambil hati bonus. Daratan muncul di ujung dan kapal bersandar di pulau |
| 5. Dari jauh, akhirnya dekat | Lokasi fiktif di tepi selat | Renata terlihat dari kejauhan, Rahmad berjalan mendekat, dialog pertemuan pertama |
| 6. Janji untuk esok | Desa hangat saat sore | Dua pilihan kata cinta/lamaran, respons Renata menerima, ending bersama |

Mini-game bus tidak memiliki game over. **Hati muncul acak di tiga jalur**, dan pemain memakai ↑↓ untuk berpindah jalur serta menghindari lubang. Menabrak lubang hanya membuat bus melambat sesaat, tanpa mengurangi hati. Hati yang terlewat muncul lagi di depan. **Sebelum lima hati, gerbang dermaga belum terlihat.** Setelah lima hati terkumpul, gerbang masuk sedikit demi sedikit dari kanan pada **sisi atas jalan**. Bus melewati jalur atas menuju gerbang hingga tiba, layaknya finis Super Mario. Gerbang dibuat berdasarkan referensi visual Anda: beratap krem-biru, memiliki pos jaga, pagar, lampu, rambu, marka kuning-hitam, dan palang merah-putih yang terbuka saat bus mendekat.

**Babak kapal menggunakan runner tiga jalur.** Kapal maju otomatis, dan ←→ memindahkan jalur untuk menghindari batu serta pulau kecil. Hati adalah bonus; finis berdasarkan jarak tempuh. Menjelang ujung rute, daratan terlihat dari kejauhan, kemudian kapal bergerak bersandar di pulau. Save mekanik kapal lama diarahkan ke intro baru tanpa menghapus babak sebelumnya.

## Kenangan dan penyimpanan

- Babak yang selesai dan checkpoint perjalanan disimpan di `localStorage` browser ini.
- Posisi kamar dan tahap chat sebelum eksplorasi disimpan, sehingga kembali ke ponsel tidak mengulang percakapan atau menghapus pilihan.
- **Lanjutkan cerita** melanjutkan checkpoint terakhir, termasuk posisi mini-game bus yang tersimpan.
- Album enam kenangan dapat dibuka setelah babaknya diselesaikan.
- Setelah tamat, **Unduh kartu kenangan** membuat PNG personal untuk Rahmad dan Renata.
- **Main lagi** meminta konfirmasi sebelum mengganti progres lama.
- Progres tidak dikirim ke server. Jika data simpanan rusak atau tidak konsisten, game kembali ke checkpoint awal yang aman.

## Broadcast Undangan

Halaman admin terpisah: **`broadcast.html`** (mis. `https://domain-anda/broadcast.html`) untuk menyiapkan pesan broadcast ke tamu — tidak ditautkan dari undangan, jadi tamu tidak melihatnya.

- **Template chat** dengan placeholder `{NAMA}` dan `{LINK}`; default diambil dari `config.js` (nama mempelai + tanggal acara), bisa diedit dan di-reset. Tersimpan di browser.
- **Link personal**: tiap tamu mendapat tautan `?to=Nama` — undangan akan menyapa “Kepada Yth. …” dan mengisi awal nama RSVP.
- **Nomor WhatsApp** format bebas (`0812…` / `812…` / `62812…`) otomatis dinormalkan ke `wa.me/62812…`; tanpa nomor, tombol membuka pemilih kontak WhatsApp.
- **Daftar tamu**: simpan satu per satu atau tempel banyak (satu baris `Nama | Nomor`), lalu per tamu: **Kirim WA / Salin Pesan / Ubah / Hapus**.
- **Ekspor CSV** untuk backup. Data tamu dan template hanya tersimpan di browser — nomor HP tamu tidak diunggah ke mana pun.

## Aset orisinal

**33 aset PNG sudah diekspor** di `assets/exported/`:

- 7 background, 4 sprite, 4 potret, dan 18 properti, termasuk kapal runner, batu, pulau kecil, pulau tujuan, dan gerbang dermaga.
- Karakter Rahmad, Renata, Boku, dan Momo memakai ciri visual yang sama di seluruh scene. **Boku putih dominan dengan totol hitam**, sedangkan **Momo abu-abu seluruhnya**, termasuk telinga, ekor, dan bayangannya. Kalung yang sebelumnya hanya usulan tidak dipakai.
- Sprite dan properti memiliki latar transparan; potret dan background sesuai ukurannya.
- Palet dan gaya gambar dibuat khusus untuk game ini, tanpa menyalin aset Stardew Valley.

Lihat `assets/ASSET-MANIFEST.md` dan `assets/README.md`. Pratinjau gambar tersedia di `docs/screenshots/asset-sheet.png`.

## Bagian yang mudah direvisi

| File | Isi yang dapat diubah |
| --- | --- |
| `config.js` | Data pernikahan: mempelai, jadwal akad/resepsi, rekening hadiah, WhatsApp, dan label undangan |
| `js/story-data.js` | Dialog, nama, pilihan chat, pilihan lamaran, judul, dan ringkasan tiap babak |
| `js/art.js` | Background, sprite, potret, properti, dan warna pixel art |
| `js/game-logic.js` | Aturan mini-game bus dan pembersihan progres simpanan |
| `js/game.js` | Alur babak, kontrol, antarmuka, album, dan kartu kenangan |
| `styles.css` | Warna antarmuka, tata letak, dan tampilan responsif |
| `story.md` | Naskah asli, tetap dipertahankan |
| `story-draft.md` | Draf cerita dan informasi tambahan Anda |
| `babak-plan.md` | Rencana background dan objek pendukung setiap babak |
| `DESIGN.md` | Acuan visual dan karakter yang konsisten |

**Penting:** visual, lokasi, warna bulu kucing, serta dialog dalam prototipe ini merupakan rancangan fiktif sementara. Bukan foto wajah, peliharaan, lokasi, atau kutipan kejadian asli. Urutan bus lalu kapal, tiga jalur, kendali naik/turun dan kiri/kanan, serta runner kapal merupakan rancangan prototipe. Menjelajahi kamar dan mengelus Boku adalah interaksi tambahan dalam game, bukan klaim kejadian asli. Detail tersebut dapat disesuaikan tanpa mengubah naskah asli.

## Build siap pakai

```bash
npm run build
```

Hasilnya ada di **`dist/index.html`**. Buka langsung file tersebut, atau unggah seluruh isi `dist/` ke hosting situs statis. Build tidak membutuhkan koneksi internet atau library runtime.

## Deploy

Undangan ini situs statis — hasil build (`dist/`) bisa langsung diunggah ke host apa pun.

- **Repo:** https://github.com/RahmadOktaKhoirul/wedding-cart
- **Build:** `npm run build` → folder `dist/` (sudah termasuk `config.js`, font, aset, dan logo bank).
- **Vercel:** impor repo → Framework *Other*, Build Command `npm run build`, Output Directory `dist`.
- **Firebase Hosting:** arahkan `public` ke isi `dist/`, lalu `firebase deploy`. Untuk aturan database RSVP, jalankan `firebase deploy --only database` (file `firebase.json` + `database.rules.json` sudah tersedia) atau salin isi `database.rules.json` ke bagian Rules Realtime Database di Firebase console.
- **GitHub Pages:** semua path relatif sehingga aman di subpath `user.github.io/nama-repo/` (diuji otomatis di `npm run test:build`). Karena `dist/` ada di `.gitignore`, pakai GitHub Action untuk build, atau commit isi `dist/` ke branch `gh-pages`.
- **RSVP:** datanya ke Realtime Database (`config.js` → `rsvp.firebase.databaseURL`, path `rsvp`). Tanpa internet, tanpa config, atau sebelum rules terpasang, undangan tetap jalan dan ucapan tersimpan lokal. Form berisi kehadiran + nama + ucapan; daftar ucapan adalah buku tamu bersama.
- **Catatan:** pengiriman RSVP butuh internet; tombol salin nomor butuh HTTPS (otomatis di Vercel/Firebase).

## Pengujian

Logika, aset, dan server dapat diuji dengan Node.js:

```bash
npm test
```

Pengujian browser dan ekspor aset membutuhkan dependency pengembangan Playwright. Jika belum terpasang:

```bash
npm install
```

Kemudian:

```bash
npm run test:browser
npm run export:assets
```

Pengujian terakhir: **69 test logika/aset/server** dan **25 pemeriksaan browser** lulus. Browser memainkan seluruh cerita di desktop 1280px, ponsel 375px dengan kontrol sentuh, serta memeriksa tablet 768px. Bus tiga jalur, runner kapal, rintangan, hati bonus, daratan dan penyandaran pulau, penyimpanan, serta reduced motion diuji. Game juga diuji dibuka langsung melalui `file://`. Laporan dan screenshot ada di `docs/QA.md` dan `docs/screenshots/`.

## Lingkup prototipe

Game berfokus pada cerita cinta, eksplorasi ringan, dan mini-game bus. Ini bukan simulasi pertanian lengkap dan tidak memakai aset Stardew Valley. Pernikahan tidak ditambahkan; cerita berakhir pada lamaran yang diterima Renata.
