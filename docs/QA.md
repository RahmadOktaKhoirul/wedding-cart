# QA prototipe — Seberang Cerita Kita

## Pemeriksaan terakhir

Lingkungan pengujian: Windows, Node.js 22.20.0, Chrome headless.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | 77 test lulus |
| `npm run test:browser` | 33 pemeriksaan lulus |
| `npm run export:assets` | 33 PNG diekspor, ukuran dan rasterisasi diperiksa, daftar foto galeri diperbarui |
| Alur desktop 1280px | Keenam babak dimainkan sampai lamaran diterima dan ending |
| Alur ponsel 375px | Keenam babak dimainkan dengan sentuhan, tanpa scroll horizontal |
| Tablet 768px | Layout responsif tanpa scroll horizontal |
| Dibuka langsung `index.html` | Berjalan melalui `file://`, font dan aset lokal tersedia |
| Error browser | Tidak ada JavaScript error atau file runtime yang hilang |

## Cakupan yang diverifikasi

- Kuis kucing menyediakan dua pilihan dengan respons Renata yang berbeda. Kedua cabang diuji.
- Bus maju otomatis pada jalan samping tiga jalur dan dapat dijeda. Kontrol ↑↓ memindahkan jalur; progres dipulihkan setelah reload.
- Hati dan lubang muncul acak pada jalur yang sah. Hati dapat dikumpulkan dengan memilih jalur yang tepat; lubang hanya memperlambat bus tanpa mengurangi hati.
- Sebelum lima hati, gerbang dermaga tetap tersembunyi pada desktop dan ponsel. Setelah lima hati, gerbang masuk bertahap dari kanan pada sisi atas jalan, bus melewati jalur atas dan tiba. Jalur tengah/bawah tetap lapang.
- Gerbang sesuai referensi visual pengguna memiliki atap krem-biru, pos jaga, pagar, lampu, rambu, marka kuning-hitam, dan palang merah-putih. Palang terbuka selama pendekatan dan penuh terbuka saat bus tiba.
- Save mekanik lompat lama memulai mini-game tiga jalur dengan aman, sementara progres cerita sebelumnya tetap tersimpan.
- Kapal berjalan otomatis melalui tiga jalur laut. Kontrol ←→/Kiri/Kanan menghindari batu dan pulau kecil, serta mengambil hati bonus.
- Daratan kapal belum terlihat pada awal rute, lalu muncul bertahap dari ujung. Kapal bersandar di pulau berdasarkan jarak tempuh, bukan jumlah hati.
- Save kapal lama diarahkan ke intro runner baru tanpa menghapus babak cerita yang sudah selesai.
- Pulau tujuan terlihat utuh dengan pepohonan dan dermaga saat kapal merapat, pada desktop maupun ponsel.
- Renata terlihat dari kejauhan pada awal babak pertemuan. Rahmad berjalan mendekat sebelum dialog terbuka.
- Semua pilihan lamaran pada prototipe menghasilkan respons Renata yang menerima.
- Pada babak lamaran, panel percakapan berada di sisi kiri desktop, sedangkan Rahmad dan Renata berdiri di sisi kanan tanpa tertutup. Di ponsel panel berada di bawah gambar. Posisi ini diperiksa pada intro, pilihan, dan respons lamaran.
- Album berisi enam kenangan setelah cerita selesai.
- Kartu kenangan berhasil diunduh sebagai PNG.
- Mulai ulang meminta konfirmasi dan tidak menghapus progres jika dibatalkan.
- Save rusak dipulihkan ke awal cerita yang aman, bukan langsung ke ending atau fase babak lain.
- Audio dapat dinyalakan dan dimatikan.
- Undangan pernikahan tampil setiap kali game dibuka dan memakai data dari `config.js`: nama & orang tua mempelai (Rahmad Okta Khoirul & Renata Putri Andriani), jadwal akad 13.00–14.00 dan resepsi 15.00–21.00 WIB pada Selasa, 29 Desember 2026 di Gresik beserta tautan peta, label RSVP config, tiga rekening amplop digital (BCA/BRI/BNI, logo + tombol salin; tombol WhatsApp hadiah dihapus), dan label gerbang (Buka Undangan / Lewati Intro); eyebrow tetap “UNDANGAN PERNIKAHAN”. **Lewati Intro** atau Esc langsung ke menu.
- Judul bagian **Kisah Kita** tetap tampil; di bawahnya tombol **Mainkan Game** beranimasi (kilau melintas + ikon meluncur + hati melayang, hormati reduced-motion) dan catatan “Mainkan game untuk mengetahui kisah cinta Rahmad dan Renata” dengan nama dari config. Klik tombol menutup undangan lalu langsung memulai game: resume bila ada save, babak baru bila tidak. Label tombol diambil dari `config.ui.buttons.trailer`.
- Kartu mempelai memakai label **Pengantin Pria** dan **Pengantin Wanita** — label “Pemeran Utama” dari `config.ui.sections` tidak dipakai karena tidak sesuai tema undangan; nama, orang tua, jadwal, alamat, dan no rekening tetap dibaca langsung dari config.
- Tombol **Mainkan Kisahnya** di akhir undangan dihapus — hanya ada satu tombol main. Tombol **Kembali** (toolbar, tampil kapan saja di menu/permainan/ending) membuka undangan kembali; dari permainan, game dibekukan di belakang lalu **Mainkan Game** melanjutkan fase yang sama; Esc menutup undangan dan kembali ke tampilan sebelumnya (fokus ke canvas/menu).
- Audit deploy: semua referensi file relatif dan huruf besar-kecilnya cocok untuk server Linux (uji di `npm test`), serta `dist/` diuji disajikan di subpath `/preview/` (gaya GitHub Pages) tanpa 404 dan tanpa request eksternal.
- Form RSVP punya tiga pilihan kehadiran yang wajib; payload tervalidasi (`buildRsvpDoc`) dan buku tamu menggabungkan Realtime Database + lokal tanpa duplikat (`mergeWishes`). Mode cloud dipaksa `off` saat pengujian agar deterministik tanpa jaringan; degradasi graceful (config ada, rules gagal → tetap lokal) terverifikasi tanpa error JS.
- Panel `broadcast.html` teruji: template default dari config (nama mempelai + tanggal 29.12.2026), link personal `?to=`, normalisasi nomor WA ke format 62, simpan/bulk/salin/hapus tamu, serta sapaan “Kepada Yth. …” + prefill RSVP di undangan. `broadcast.html` ikut ter-build, bisa dibuka `file://`, dan lolos uji subpath.
- Sinkron RSVP ke **Realtime Database** teruji live: listener tersambung, ucapan masuk ke path `rsvp` (region `asia-southeast1`), terbaca ulang setelah localStorage dibersihkan, dan data uji dihapus kembali — tanpa error. Tampilan babak: overlay `overflow:auto` + `safe center` (konten panjang menggulir, tidak terpotong) dan tips **Putar HP** hanya muncul di ponsel potret saat bermain, bisa ditutup dan diingat. Tampilan anti-scroll: saat bermain di ponsel header & panel perjalanan disembunyikan, chat dibatasi `46dvh`, frame mengikuti tinggi viewport, dan anchor babak menjaga game tetap terlihat.
- Ornamen undangan bergerak teruji (`animationName ≠ none`): amplop `envelope-bob`, deretan hati di Sepatah Kata `invitation-float`, dan hati di samping judul; tombol WhatsApp pada Amplop Digital dihapus sehingga hadiah hanya berisi rekening + Salin.
- Backsound undangan teruji: setelah amplop dibuka, konteks audio berstatus `running` dan melodi berjalan (`clock > 0.5`); ada upaya start langsung saat halaman dimuat plus unlock pada sentuhan pertama, dan melodi/bass dinaikkan (0.12/0.06) agar terdengar jelas. Harapan jumlah rekening hadiah kini dibaca dari `config.js` sehingga tidak basi saat daftar rekening diubah.
- Hitung mundur menuju hari-H hadir di undangan: empat satuan (hari/jam/menit/detik) dari `meta.premiereDate`, angka pixel + animasi pop (mati saat reduced-motion), catatan hashtag config; dan tanggal akad/resepsi kini memakai font normal (Nunito) agar jelas.
- Galeri polaroid: tanpa keterangan (judul config tetap dipakai sebagai `alt`),7 foto asli dari `assets/foto/` tampil dengan bingkai miring + Ken Burns, jumlah slot mengikuti jumlah foto, dan `npm test` memvalidasi setiap file di `js/photos-data.js` ada dengan huruf tepat.
- Nama tampilan diganti dari “Tata” menjadi “Rahmad” di seluruh game dan dokumen sesuai config; id internal karakter (`tata`) dan `story.md` tidak diubah.
- RSVP menyimpan ucapan di `browser ini saja` (tanpa server). Ucapan dirender sebagai teks biasa — pengujian memastikan pesan berisi tag HTML tidak membuat elemen baru dan tidak mengeksekusi skrip. Form dikosongkan setelah kirim dan daftar ucapan tampil kembali setelah muat ulang.
- Fokus keyboard terkurung di dalam dialog undangan dan halaman di belakang menjadi inert. Alur ini diperiksa pada desktop, ponsel, reduced motion, dan pembukaan langsung `file://`.
- Skip link dapat digunakan melalui keyboard.
- Tombol sentuh dan tombol pilihan memiliki target minimal 44 × 44px.
- Reduced motion aktif, panel tetap langsung terbaca, dan karakter kucing pada scene identik dengan aset ekspornya.
- Rahmad terlihat di kamar kiri dan Renata di kamar kanan pada kedua babak chat. Area tokoh tidak tertutup panel percakapan pada desktop, dan kedua kamar tampil utuh di atas chat pada ponsel.
- Pesan pertama Renata terbaca utuh sebelum tombol balasan, tanpa terpotong panel.
- Momo mempunyai pixel grayscale pada seluruh sprite, termasuk telinga, ekor, outline dan bayangan. Boku dominan putih dan memiliki totol hitam di luar mata, tanpa kalung berwarna.
- Notifikasi audio yang dimatikan sesuai dengan status tombol suara.
- Rahmad dapat berjalan di kamarnya pada kedua babak chat. Boku bisa dielus dengan hati kecil dan feedback suara.
- Kembali ke ponsel memulihkan tahap chat sebelumnya, termasuk chat-response dan pilihan yang sudah diambil.
- Posisi kamar dan returnPhase tersimpan saat reload. Checkpoint dibersihkan ketika babak selesai.
- Eksplorasi kamar diuji lewat keyboard desktop dan sentuhan ponsel. Batas gerak menjaga Rahmad tetap di kamarnya.
- Renata menampilkan indikator sedang membalas, lalu pesan baru masuk dengan translateY ringan. Reduced motion menampilkan respons langsung tanpa indikator bergerak.
- Pesan terbaru tetap terlihat dengan area pesan yang dapat di-scroll, sementara header serta tombol tetap terbaca.
- Rahmad tetap menghadap layar ketika bergerak ke berbagai arah. Frame kepiting memakai kaki menyamping dan goyangan ringan, bukan sprite samping/belakang.
- Renata juga menghadap layar pada kamar, pertemuan, lamaran, album, dan kartu kenangan.
- Regresi pixel membuktikan Rahmad dan Renata menghadap depan pada direction left/right/up/down, serta langkah kiri/kanan bergantian. Reduced motion memakai frame diam tanpa goyangan.

## Perbaikan yang dikonfirmasi dan diuji ulang

1. Mekanik lompat sebelumnya pernah disesuaikan dari hasil browser. Aturan terbaru pengguna menggantinya dengan bus tiga jalur dan kontrol naik/turun; seluruh tes lompat yang tidak lagi relevan diganti dengan regresi jalur.
2. Interaksi otomatis sudah mendekati penanda kapal tetapi belum membuka dialog; pemicu kedatangan diperbaiki.
3. Selector canvas mobile kalah oleh aturan berbasis ID; rasio dan posisi canvas diperbaiki agar gambar tampil utuh di atas dialog.
4. Fade panel dapat membuat teks tampak transparan pada hasil browser; masuk panel memakai transform tanpa fade.
5. Validasi save memeriksa nama fase global tanpa kesesuaian babaknya; checkpoint kini divalidasi secara koheren.
6. Enter pada skip link dicegat handler permainan; tautan kini menjalankan fokusnya sendiri.
7. Fungsi karakter tidak membedakan kucing pada scene, walaupun ekspor PNG sudah benar; dispatcher karakter kucing diperbaiki dan diberi regresi rasterisasi.
8. Panel finis bus menutupi bus dan plang; panel kedatangan dipindahkan agar kedua aset terlihat.
9. Scene chat yang sebelumnya wallpaper kini menjadi dua kamar berdampingan sesuai permintaan pengguna. Kedua kamar serta kedua tokoh diperiksa lewat pixel canvas dan bounding panel.
10. Warna kucing diganti sesuai informasi pengguna. Regresi ekspor memeriksa Momo grayscale, Boku dominan putih, dot hitam, serta konsistensi pada potret dan foto.
11. Pesan awal Renata terpotong dan notifikasi suara lama masih tampak setelah audio dimatikan; keduanya diperbaiki dan diuji ulang.
12. Progres kamar perlu menyimpan tahap chat sebelumnya serta membersihkan checkpoint ketika selesai; validasi dan regresi checkpoint kamar ditambahkan.
13. Petunjuk interaksi dan tombol kembali berpotensi bertumpuk pada eksplorasi kamar; petunjuk dirapikan dan label tombol sentuh diperbarui sesuai interaksi terdekat.
14. Animasi balasan Renata ditambahkan dengan penanda mengetik dan masuk pesan tanpa fade; reduced motion diuji menampilkan respons langsung.
15. Tampilan samping dinilai aneh oleh pengguna; semua karakter kini memakai wajah depan, dan gerakan jalan kepiting diterapkan pada kamar serta perjalanan dengan regresi pixel dan arah gerak.
16. Gameplay bus dirombak sesuai arahan terbaru: tiga jalur, hati/lubang acak, kontrol naik/turun, serta perjalanan menuju dermaga. Gerbang tetap tersembunyi sebelum lima hati, lalu masuk bertahap dari kanan dan bus bergerak ke kanan hingga tiba; aturan finis terbaru diuji di desktop dan ponsel.
17. Panel kedatangan dipindahkan ke kiri agar bus dan gerbang di kanan tidak tertutup. Save mekanik lama diuji agar tidak menyebabkan crash atau menghapus babak yang sudah selesai.
18. Dermaga bus dipindahkan ke sisi atas jalan sesuai permintaan, dan bus mencapai finis lewat jalur atas tanpa menutupi jalur bawah.
19. Gameplay kapal diubah dari berjalan di dek menjadi runner tiga jalur. Regresi mencakup batu, pulau kecil, hati bonus, daratan yang muncul dari ujung, penyandaran berdasarkan jarak, serta save lama.
20. Pulau tujuan diperbesar dan posisi dermaga diselaraskan agar pulau terlihat utuh ketika kapal bersandar.
21. Gerbang dermaga dibuat ulang mengikuti referensi `D:\Code\wedflixku\docs\3.jpeg`: pos jaga, atap, pagar, lampu, rambu, dan marka. Palang merah-putih dianimasikan terbuka. Teks pixel ditambah agar GERBANG DERMAGA, HATI-HATI, dan JALUR MASUK terbaca lengkap.

## Batas pemeriksaan

Tampilan ponsel dan sentuhan diuji pada emulasi Chrome, bukan perangkat fisik atau iOS Safari. Audio diverifikasi aktif/nonaktif melalui browser, bukan didengarkan lewat speaker fisik. Warna dan pola kucing mengikuti informasi pengguna; dekorasi kamar, wajah, serta dialog merupakan rancangan fiktif, bukan representasi lokasi atau percakapan asli.

## Screenshot

- `screenshots/menu-desktop.png`
- `screenshots/menu-mobile.png`
- `screenshots/menu-tablet.png`
- `screenshots/chat-desktop.png`
- `screenshots/chat-mobile.png`
- `screenshots/chat-kucing-desktop.png`
- `screenshots/chat-kucing-mobile.png`
- `screenshots/chat-mengetik-desktop.png`
- `screenshots/kamar-jelajah-desktop.png`
- `screenshots/kamar-jelajah-mobile.png`
- `screenshots/gerak-kepiting.png`
- `screenshots/bus-desktop.png`
- `screenshots/bus-mobile.png`
- `screenshots/dermaga-approach-desktop.png`
- `screenshots/dermaga-approach-mobile.png`
- `screenshots/dermaga-finish.png`
- `screenshots/pertemuan-awal-desktop.png`
- `screenshots/pertemuan-mobile.png`
- `screenshots/ending-desktop.png`
- `screenshots/ending-mobile.png`
- `screenshots/kartu-kenangan.png`
- `screenshots/asset-sheet.png`
- `screenshots/kapal-runner-desktop.png`
- `screenshots/kapal-runner-mobile.png`
- `screenshots/pulau-muncul-desktop.png`
- `screenshots/pulau-muncul-mobile.png`
- `screenshots/kapal-bersandar-desktop.png`
- `screenshots/kapal-bersandar-mobile.png`
- `screenshots/kapal-bersandar-finish.png`
- `screenshots/kapal-bersandar-finish-mobile.png`

## Build

`npm run build` menghasilkan situs statis di `dist/`. `npm run test:build` membuka `dist/index.html` langsung melalui `file://`, memeriksa menu, awal cerita, font lokal, serta memastikan tidak ada request internet atau error browser.
