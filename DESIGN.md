# DESIGN.md

## Brand
- Name: Seberang Cerita Kita
- Voice: hangat, sederhana, personal
- Design read: game cerita pribadi untuk Rahmad dan Renata, memakai pixel art cozy dengan bingkai seperti buku cerita.
- Anti-patterns: salinan aset Stardew Valley, neon, gradasi ungu, UI korporat, teks terlalu kecil, dekorasi berlebihan.

## Color System
Palet orisinal yang mengikuti warna karakter dalam brief pengguna.

| Token | Hex | Penggunaan |
| --- | --- | --- |
| Primary / forest | #2F493A | tombol utama, bingkai, judul aktif |
| Primary hover | #213A2D | hover tombol utama |
| On primary / surface | #FFFCF3 | teks di atas tombol utama |
| Background / paper | #F4F0E5 | halaman utama |
| Card / surface | #FFFCF3 | panel cerita dan dialog |
| Foreground / ink | #29382D | teks utama |
| Secondary / sage | #DCE5D4 | area perjalanan dan kontrol |
| Muted foreground | #64705F | keterangan dan teks sekunder |
| Border | #C7CDBD | garis panel |
| Rose | #C77974 | aksen cinta dan progres |
| Rose dark | #713D38 | teks pada permukaan rose |
| Rose soft | #F0D8D0 | pesan Renata dan kenangan |
| Blue / Rahmad | #537D9C | pakaian Rahmad dan pesan Rahmad |
| Blue soft | #DAE8ED | bubble chat Rahmad |
| Cream | #EFE1C4 | bubble narasi dan detail kayu |
| Gold | #D6A64D | hati, penanda tujuan, cahaya |
| Brown | #815F49 | detail kayu dan aksen pixel |
| Shadow | #D7D4C5 | bayangan hangat |
| Error | #A0463E | pesan kesalahan |

Palet ini digunakan pada UI. Palet yang lebih luas untuk pixel art berada di `js/art.js` dan dicatat sebagai warna internal aset orisinal.

### Kontras teks yang dihitung
- Ink pada paper: **10.86:1**.
- Muted foreground pada paper: **4.58:1**.
- Surface pada forest: **9.59:1**.
- Rose dark pada rose soft: **6.36:1**.
- Ink pada sage: **9.54:1**.
- Ink pada blue soft: **9.86:1**.
- Ink pada cream: **9.56:1**.
- Error pada surface: **5.95:1**.
Seluruh pasangan teks normal minimal 4.5:1.

## Typography
Font self-host dengan lisensi SIL Open Font License.
- Heading: Pixelify Sans, 600, 40px, line-height 1.12 untuk judul menu.
- Brand: Pixelify Sans, 600, 25px, line-height 1.15.
- Chapter heading: Pixelify Sans, 600, 26px, line-height 1.2.
- Body: Nunito, 400–800, 16px, line-height 1.6.
- Dialog: Nunito, 600, 17px, line-height 1.5.
- Caption: Nunito, 600, 13px, line-height 1.5.
- Control label: Nunito, 700, 13px, line-height 1.4.
Tidak ada teks UI di bawah 12px. Teks dalam gambar pixel art adalah bagian dari aset dan selalu diberi teks HTML yang terbaca di luar canvas.
Max line length dialog dan narasi: 65ch.

## Spacing
Base unit: 4px. Scale: 4, 8, 12, 16, 24, 32, 48, 64.
Page padding desktop: 32px. Mobile: 16px.
Component gap: 16px. Main max-width: 1180px.

## Grid
Desktop: area game fleksibel sekitar 840px dan sidebar 260px, gap 24px.
Tablet: game penuh, perjalanan di bawah.
- Mobile 375px: satu kolom, canvas mempertahankan rasio 16:9, gambar tampil utuh di atas dialog atau kartu cerita. Teks dan target sentuh tetap besar. Tidak ada scroll horizontal.
- Babak lamaran: pada desktop panel percakapan berada di sisi kiri dan Rahmad serta Renata berdiri di sisi kanan. Pada ponsel panel tetap berada di bawah gambar sehingga karakter tidak tertutup.
- Tampilan babak dinamis: setiap overlay stage memakai `overflow:auto` + `align-items: safe center` (fallback `center` untuk browser lama) — konten panjang menggulir di dalam stage 16:9, tidak pernah terpotong, dan tampilan tetap sama di semua babak. Ponsel potret menampilkan tips **Putar HP** (bisa ditutup, diingat sekali) agar tampilan lebih lega. Saat bermain di ponsel, header dan panel perjalanan disembunyikan agar game langsung di atas; daftar chat dibatasi `46dvh`; lebar frame mengikuti tinggi viewport (window/lanskap pendek) sehingga game selalu muat tanpa scroll; setiap ganti babak tampilan otomatis kembali ke posisi game bila terlalu jauh ke bawah.

## Radius
Satu skala radius: 8px untuk panel, tombol, bubble, dan kartu. Avatar pixel art tetap dibuat dengan kotak tajam sebagai gambar, bukan komponen UI.

## Elevation
- Level 0: garis border 1px.
- Level 1: `0 4px 0 #D7D4C5` untuk tombol dan frame.
- Level 2: `0 16px 48px rgba(47,73,58,.16)` untuk dialog dan modal.

## Motion
- Entrance: 280ms, cubic-bezier(.23,1,.32,1), translateY 8px tanpa fade agar teks langsung terbaca.
- Hover: 160ms, ease-out, translateY -2px.
- Active: 100ms, translateY 1px.
- Modal: 220ms, opacity dan translateY 8px.
- Pengumpulan hati dan interaksi Boku: animasi pixel kecil dan chime opsional.
- Pesan masuk: translateY 6px selama 240ms, tanpa fade. Penanda mengetik memakai tiga titik pixel dengan siklus 900ms; pada reduced motion titik diam dan respons muncul langsung.
- Karakter berjalan dengan wajah dan badan selalu menghadap layar. Kaki bergantian menyamping, dengan goyangan 1px, kaki melebar bergantian, serta bob ringan. Reduced motion meniadakan frame langkah dan goyangan; posisi tetap bergerak sesuai kontrol.
- Gerak lingkungan: awan, air, dan sprite secukupnya agar nyaman.
- Reduced motion: hentikan animasi dekoratif, sederhanakan latar dan perpindahan scene; logika permainan tetap berjalan.

## Component Patterns
- Header: identitas pixel kecil di kiri, panduan/album/audio di kanan.
- Menu: latar desa pixel art orisinal, panel judul kiri, karakter di sisi kanan, CTA “Mulai cerita” atau “Lanjutkan cerita”.
- Game frame: border forest 2px, inset shadow hangat, label babak di atas, kontrol di bawah.
- Dialog: permukaan cream, potret karakter di kiri, teks dan pilihan di kanan.
- Chat: dua bubble berwarna blue soft dan rose soft, avatar konsisten, platform fiktif ditandai jelas. Rahmad terlihat di kamar kiri dan Renata di kamar kanan. Dua kamar fiktif berdampingan memiliki tempat tidur, meja, dan jendela; area karakter tidak tertutup panel chat tengah. Rahmad dapat menjelajahi kamar, mengelus Boku, lalu kembali melalui ponsel. Respons Renata menampilkan indikator mengetik.
- Perjalanan: daftar enam babak dengan nomor, judul, status terkunci/aktif/selesai; dapat dibuka sebagai kenangan setelah selesai.
- Bus: jalan samping tiga jalur dengan marka putus-putus. Bus maju otomatis, ↑↓ memindah jalur, hati dan lubang muncul acak. Gerbang dermaga tersembunyi sebelum lima hati. Setelah lima hati, gerbang masuk dari kanan pada sisi atas jalan dan bus melewati jalur atas hingga mencapai finis. Gerbang mengikuti referensi visual pengguna: atap miring krem-biru, papan GERBANG DERMAGA, pos jaga, pagar, lampu, rambu, marka kuning-hitam, dan palang merah-putih yang terbuka ketika bus mendekat. Jalur tengah/bawah tetap lega. Panel kedatangan di kiri agar bus dan gerbang di kanan tetap terlihat.
- Kapal: runner tiga jalur di laut, terinspirasi Subway Surfers. Kapal maju otomatis, ←→ memindah jalur, batu/pulau kecil bergerak dari atas ke bawah, dan hati menjadi bonus. Menjelang ujung rute, pulau dan dermaga muncul dari ujung atas, lalu kapal bersandar berdasarkan jarak, bukan jumlah hati.
- Ending: dua karakter dan kucing, rangkuman perjalanan, album dan kartu kenangan yang bisa diunduh.

## Broadcast Panel
- Halaman admin terpisah `broadcast.html` (tidak ditautkan dari undangan tamu), memakai token yang sama: kartu putih ber-border forest, aksen rose, judul font pixel, latar gradien krem–rose.
- Tiga kartu: **Buat Pesan Tamu** (nama + WA + link personal + template `{NAMA}`/`{LINK}` + preview + aksi simpan/salin/kirim), **Tambah Banyak Tamu** (format `Nama | Nomor` per baris), **Daftar Tamu** (chip hitung, Kirim WA/Salin/Ubah/Hapus, Ekspor CSV).
- Logika murni di `game-logic.js` (`toWaNumber`, `renderTemplate`, `parseBulkGuests`, `defaultBroadcastTemplate`) agar teruji unit; `broadcast.js` hanya UI + `localStorage`.
- Personalisasi `?to=`: `index.html` membaca parameter, menampilkan sapaan “Kepada Yth. …” pada sampul undangan (maks 40 karakter, dirender `textContent`) dan mengisi awal nama RSVP.
- Kontras: tombol WA latar `#25D366` + teks `#0B2E1A` (≈9:1); semua target sentuh ≥44px.

## Image Style
- Semua background, sprite, potret, dan properti adalah pixel art orisinal.
- Dunia canvas: 640 × 360 piksel, ditampilkan tanpa blur dengan image-rendering: pixelated.
- Sprite manusia: 32 × 40 piksel, jangkar di tengah bawah. Semua scene memakai tampilan depan; arah atas/belakang/samping pada API bukan arah gerak permainan. Animasi jalan kepiting mempunyai empat frame dengan kaki menyamping dan goyangan ringan.
- Potret: 64 × 64 piksel dengan fitur wajah dan pakaian yang sama dengan sprite.
- Rahmad: rambut pendek gelap, kemeja biru, celana krem, ransel cokelat.
- Renata: rambut gelap panjang, atasan merah muda, bawahan krem.
- Boku: bulu dominan putih dengan totol hitam. Momo: abu-abu seluruhnya dengan detail grayscale. Tidak memakai kalung biru/merah muda yang sebelumnya hanya usulan.
- Tidak ada aset yang diambil dari Stardew Valley atau hotlink foto eksternal.

## Invitation Screen
- Layar undangan pernikahan tampil pertama kali saat game dibuka: latar gradien rose, kartu krem bergaris putus-putus, amplop pixel art (tertutup → terbuka), dan judul “Rahmad & Renata”. Seluruh data pernikahan (nama, orang tua, jadwal, hadiah, WhatsApp, label) dibaca dari `config.js`; foto tidak dipakai (filenya tidak ada di proyek) dan musik config dilewati agar tetap offline. Sampul dijaga ringkas: hanya eyebrow, amplop, judul, kalimat undangan singkat, dan dua tombol — paragraf deskripsi panjang serta teks petunjuk dihapus agar tidak serame halaman utama.
- Setelah **Buka Undangan**, kartu menampilkan enam bagian: **Mempelai** (potret `drawPortrait` + nama/orang tua dari config), **Waktu & Tempat** (dua kartu jadwal dari config: akad & resepsi 29 Desember 2026 — tanggal memakai font normal/Nunito bold agar jelas — alamat Gresik, tautan peta), **Hitung Mundur** (empat kotak hari/jam/menit/detik dari `meta.premiereDate`, angka pixel + animasi pop saat detik berganti, catatan hashtag config; mati saat reduced-motion), **Kisah Kita** (judul tetap tampil) berisi tombol **Mainkan Game** (CTA beranimasi: kilau melintas `cta-shine`, ikon meluncur `cta-arrow`, hati melayang; label dari `config.ui.buttons.trailer`; catatan “Mainkan game untuk mengetahui kisah cinta Rahmad dan Renata” memakai nama dari config; klik langsung mulai game — resume bila ada save), **Galeri Kenangan** (bingkai polaroid polos tanpa keterangan; slot foto asli dari `js/photos-data.js` — dibuat `npm run export:assets` — dengan fallback thumbnail `drawBackground` lewat `onerror`; jumlah slot mengikuti jumlah foto, Ken Burns pada foto dan mati saat reduced-motion), **RSVP & Ucapan** (kehadiran Hadir/Masih Ragu/Tidak Hadir + nama + pesan; tersimpan ke Realtime Database (path `rsvp`) saat online dengan fallback `localStorage`, dirender `textContent` agar aman dari HTML; daftar jadi buku tamu gabungan cloud + lokal), dan **Amplop Digital** (tiga rekening dari config — BCA/BRI/BNI dengan `accountNumber` + logo bank — tombol salin; tombol WhatsApp hadiah dihapus). Ornamen bergerak: amplop mengangguk (`envelope-bob`), deretan `♥ ♥ ♥` di bagian Sepatah Kata ikut bergoyang (`invitation-float`), dan hati kecil di samping judul — semuanya berhenti saat reduced-motion.
- Alur: **Buka Undangan** → baca undangan, salin rekening / tulis ucapan → **Mainkan Game** (satu-satunya tombol main di undangan; tombol Mainkan Kisahnya di akhir halaman dihapus) langsung memulai game; tombol **Kembali** (tampil kapan saja: menu, permainan, ending) membuka undangan lagi — dari permainan, game dibekukan di belakang lalu klik Mainkan Game untuk melanjutkan; **Lewati Intro** / Esc ke menu. Undangan tampil pada setiap pembukaan game.
- Aksesibilitas: `role="dialog"` + `aria-modal`, fokus terkurung (Tab berputar di antara tombol dan input RSVP), Esc menutup, elemen di belakang memakai `inert`, dan judul memakai `h2` agar halaman tetap memiliki satu `h1`.
- Gerak: hati melayang mengikuti `prefers-reduced-motion`; tanpa internet, tanpa server, dan tanpa aset eksternal.

## Accessibility
- Tombol dan target sentuh minimal 44 × 44px.
- Fokus keyboard terlihat dengan outline forest 3px dan offset 4px.
- Satu h1, landmark header/main/aside/footer, dialog menggunakan elemen dialog dan pengembalian fokus.
- Semua pilihan chat adalah tombol, dapat dipilih dengan keyboard.
- Canvas memiliki label deskriptif; instruksi dan teks cerita tersedia sebagai HTML.
- Kontrol sentuh tersedia untuk berjalan dan berinteraksi di kamar/tempat pertemuan. Bus memakai Naik/Turun; kapal memakai Kiri/Kanan. Masing-masing runner juga dapat dipilih jalurnya dengan sentuhan langsung, bukan memakai tombol lompat.
- Preferensi reduced motion dihormati. Suara tidak berbunyi sebelum diaktifkan pengguna.
