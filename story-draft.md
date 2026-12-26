# Seberang Cerita Kita

**Draf cerita game — diperbarui mengikuti informasi tambahan Anda.**

Prototipe browser telah dibuat di `index.html` dan keenam babaknya sudah diuji. Nama, dialog, visual, serta mekanik tertentu yang belum terkonfirmasi tetap merupakan rancangan sementara dan dapat direvisi. Naskah asli di `story.md` tetap dipertahankan.

Judul di atas adalah usulan. Sumber dasar cerita: `story.md`, yang tetap disimpan tanpa diubah. Informasi baru diambil dari revisi Anda pada `story-draft.md` serta arahan terbaru: percakapan dalam kamar masing-masing, Momo abu-abu, dan Boku putih dengan totol hitam.

## Dasar cerita dan tambahan permainan

- Tokoh pria bernama **Rahmad** dan tokoh wanita bernama **Renata**; keduanya pertama kali berkenalan melalui media sosial.
- Obrolan awal tentang kucing peliharaan masing-masing membuat percakapan berlanjut. Kucing milik Rahmad bernama **Boku**, sedangkan kucing milik Renata bernama **Momo**.
- **Informasi kucing dari Anda:** Boku dominan putih dengan totol hitam; Momo berwarna abu-abu seluruhnya.
- **Arahan scene dari Anda:** percakapan dilakukan dari kamar masing-masing. Rahmad berada di kamarnya sendiri dan Renata di kamarnya sendiri, dengan dua kamar berdampingan pada game.
- Rahmad memberanikan diri untuk menemui Renata untuk pertama kalinya.
- Rahmad menempuh perjalanan jauh menggunakan bus dan kapal untuk menyeberangi sebuah selat.
- Saat tiba, Rahmad melihat dari kejauhan Renata, wanita yang selama ini diharapkannya.
- Setelah pertemuan tersebut, Rahmad menyatakan cinta dan melamar Renata.
- Renata memberikan respons dan menerima lamaran, sesuai tambahan Anda.
- Permainan menggunakan pixel art sederhana dan karakter yang konsisten.
- **Mekanik tambahan:** kuis percakapan dengan dua pilihan bubble chat pada babak kucing; bus maju otomatis di tiga jalur, menghindari lubang, mengambil hati acak, lalu gerbang dermaga masuk dari kanan setelah lima hati dan bus bergerak ke kanan hingga tiba; pilihan bubble kata untuk menyampaikan lamaran dan menerima respons Renata.
- **Revisi bus terbaru dari Anda:** jalan samping tiga jalur. Bus bergerak naik/turun untuk menghindari lubang; love muncul acak di tiga jalur. **Gerbang dermaga tidak terlihat sebelum lima hati.** Setelah lima love, gerbang masuk sedikit demi sedikit dari sisi kanan pada **sisi atas jalan**, dan bus bergerak ke kanan melewati jalur atas hingga tiba, layaknya garis finis Super Mario.
- **Revisi kapal terbaru dari Anda:** gameplay seperti Subway Surfers. Kapal berjalan otomatis melalui tiga jalur laut, menghindari batu dan pulau kecil sambil mengambil hati. Finis berdasarkan jarak tempuh; hati adalah bonus. Menjelang ujung rute, daratan terlihat dari kejauhan dan kapal bersandar di pulau.
- **Referensi visual gerbang dari Anda:** atap miring krem-biru, papan GERBANG DERMAGA, pos jaga, pagar, lampu, rambu, marka kuning-hitam, dan palang merah-putih yang terbuka ketika bus mendekat. Referensi: `D:\Code\wedflixku\docs\3.jpeg`.
- **Revisi tata letak babak terakhir dari Anda:** percakapan lamaran menutupi karakter dan diminta dipindahkan. Panel percakapan diletakkan di sisi kiri desktop dan di bawah gambar pada ponsel, sehingga Rahmad serta Renata tetap terlihat.
- **Revisi pembungkus dari Anda:** game dibungkus undangan digital pernikahan bertema sama — amplop pixel art dengan tombol Buka Undangan dan Lewati. Undangan berisi mempelai, jadwal akad & resepsi, judul **Kisah Kita** dengan tombol **Mainkan Game** beranimasi dan catatan “Mainkan game untuk mengetahui kisah cinta Rahmad dan Renata” yang langsung membawa ke permainan (daftar kisah cinta diganti), galeri kenangan, RSVP & ucapan (lokal), serta amplop digital (tombol WhatsApp hadiah dihapus); tombol **Kembali** di toolbar game membuka halaman undangan lagi. Undangan kini berornamen bergerak: amplop mengangguk dan hati bergoyang. Ditambah bagian **Hitung Mundur** menuju hari-H dari `meta.premiereDate` dan font tanggal akad/resepsi dibuat normal agar jelas.
- **Sumber data dari Anda:** file `config.js` menjadi rujukan undangan: nama mempelai **Rahmad Okta Khoirul & Renata Putri Andriani** (menggantikan nama sementara “Tata”), orang tua, jadwal Selasa 29 Desember 2026 (akad 13.00–14.00, resepsi 15.00–21.00 WIB) di Jl. Giok 2 Blok DC No. 08, Gresik, tiga rekening hadiah (BCA/BRI/BNI dengan logo), serta label teks undangan. Nama tampilan game juga diganti menjadi Rahmad; id internal karakter dan `story.md` tidak diubah. Foto tidak dipakai (filenya tidak ada di proyek) dan musik config tidak dipakai (dari luar jaringan).
- **Revisi RSVP dari Anda:** formulir memakai konfirmasi kehadiran (Hadir / Masih Ragu / Tidak Hadir, label dari config) + nama + ucapan; data masuk ke Firebase Realtime Database (project `wedding-cart-15ec7`, path `rsvp`) dan daftar ucapan menjadi buku tamu bersama. Tanpa internet atau sebelum rules terpasang, ucapan tetap tersimpan lokal di browser.
- **Revisi tampilan dari Anda:** tampilan babak yang kadang memanjang/kadang terpotong dibuat dinamis — konten panjang menggulir di dalam stage 16:9 (tidak terpotong), ditambah tips **Putar HP** di ponsel potret agar tampilan lebih lega.
- **Revisi broadcast dari Anda:** undangan dibantu panel `broadcast.html` (template chat `{NAMA}`/`{LINK}` dari config, link personal `?to=` yang menyapa tamu dan mengisi awal RSVP, daftar tamu + kirim WA, ekspor CSV) — meniru `BroadcastPanel.jsx` milik Anda dengan penyimpanan lokal agar nomor HP tamu tidak diunggah.
- **Revisi galeri dari Anda:** galeri memakai bingkai polaroid polos tanpa keterangan;7 foto asli dari `assets/foto/` tampil otomatis (manifest dibuat `npm run export:assets`) dengan fallback scene game.

Detail mini-game dan pilihan dialog di atas adalah mekanik permainan yang Anda inginkan, bukan tambahan klaim tentang kejadian asli.

## Arahan game

Game cerita romantis 2D bergaya cozy, dengan inspirasi suasana pixel art dan eksplorasi yang hangat seperti Stardew Valley. Eksplorasi utama menggunakan tampilan top-down, percakapan memperlihatkan Rahmad dan Renata di kamar masing-masing, perjalanan bus menggunakan jalan samping tiga jalur, dan kapal menggunakan runner tiga jalur laut. Fokusnya adalah kisah Rahmad dan Renata, bukan pertanian wajib, pertarungan, orang ketiga, atau konflik keluarga. Lubang dan hati adalah mekanik permainan, bukan peristiwa yang ditambahkan ke kisah nyata.

Gunakan karakter dan aset orisinal, tanpa menyalin karakter maupun aset dari Stardew Valley. **Karakter selalu menghadap layar saat bergerak, dengan kaki bergantian menyamping dan goyangan kecil seperti berjalan kepiting. Tampilan samping dan belakang tidak dipakai dalam scene permainan.**

## Cerita — draf pertama

Rahmad adalah tokoh pria dan Renata adalah tokoh wanita. Pemain mengendalikan Rahmad. Narasi menggunakan kata **Aku** untuk Rahmad dan **Kamu** untuk Renata; nama lengkap keduanya tetap digunakan pada antarmuka dan identitas karakter. Keduanya ditampilkan sebagai karakter dewasa dalam draf; usia asli belum diberikan.

Kalimat emosional dan suasana merupakan pengembangan naratif, bukan kutipan kejadian asli. **Urutan bus, lalu kapal, masih merupakan asumsi draf.** Dialog percakapan asli belum diberikan. Respons Renata yang menerima lamaran sudah ditetapkan berdasarkan tambahan Anda.

### 1. Sapaan yang menjadi awal

Namaku Rahmad. Dari kamarku, aku mulai berbicara dengan Renata melalui media sosial. Kami berada di kamar masing-masing dan belum saling mengenal dengan dekat. Dari percakapan sederhana di balik layar, ada sesuatu yang membuat kami ingin terus mengenal satu sama lain. Belum ada janji besar saat itu. Kami hanya belum tahu bahwa obrolan tersebut akan membawa Aku menempuh perjalanan sejauh ini.

**Adegan game:** Rahmad terlihat di kamar kiri dan Renata di kamar kanan, dengan ponsel serta bubble percakapan. Kamar ditampilkan berdampingan, bukan satu kamar yang sama. Pemain dapat memilih **Jelajahi kamar**, berjalan sebagai Rahmad, mengelus Boku, dan kembali ke percakapan melalui ponsel. Renata menampilkan indikator sedang membalas sebelum pesannya muncul. Eksplorasi serta dialog merupakan mekanik dan pengembangan fiktif; dekorasi kamar asli belum diberikan.

### 2. Cerita tentang kucing kami

Obrolan tentang kucing peliharaan kami membuat percakapan terus berlanjut. Dari kamar masing-masing, kami saling bercerita tentang Boku dan Momo. Boku memiliki bulu putih dominan dengan totol hitam, sedangkan Momo berwarna abu-abu. Yang bermula dari obrolan tentang peliharaan menjadi awal kedekatan kami. Aku merasa percakapan ini tidak cukup hanya tinggal di layar.

**Adegan game:** Rahmad dan Renata tetap terlihat di kamar masing-masing. Ilustrasi Boku putih bertotol hitam dan Momo abu-abu muncul pada percakapan, lalu pemain memilih salah satu dari **dua pilihan bubble chat**. Setiap pilihan mendapat indikator balasan dan respons Renata. Pemain juga dapat menjelajahi kamar serta mengelus Boku tanpa kehilangan pilihan chat sebelumnya. Redaksi chat belum ditetapkan sebagai percakapan asli.

### 3. Memberanikan diri untuk bertemu

Aku memberanikan diri untuk menemui Renata untuk pertama kalinya. Aku ingin membawa kedekatan yang selama ini tumbuh melalui percakapan menjadi sebuah pertemuan nyata. Aku pun menempuh perjalanan jauh menggunakan bus. Setiap bagian perjalanan membawaku semakin dekat ke tempat Renata berada.

**Adegan game:** Perjalanan bus menggunakan jalan samping dengan tiga jalur atas, tengah, dan bawah. Bus maju otomatis. Pemain menggunakan **↑↓** atau tombol Naik/Turun untuk berpindah jalur dan menghindari lubang. **Hati muncul acak pada ketiga jalur.** Lubang hanya memperlambat bus, tanpa mengurangi hati. **Sebelum lima hati, gerbang dermaga belum terlihat.** Setelah **lima hati** terkumpul, gerbang masuk sedikit demi sedikit dari sisi kanan pada **sisi atas jalan**. Bus bergerak ke kanan melalui jalur atas menuju gerbang hingga tiba, layaknya melewati garis finis di Super Mario. Jalur tengah dan bawah tetap lapang. Kontrol tiga jalur dan gaya finis mengikuti arahan Anda; elemen ini merupakan mekanik game, bukan klaim kejadian asli.

### 4. Menyeberangi selat

Perjalanan berlanjut dengan kapal. Aku menyeberangi selat yang memisahkan kami. Di atas kapal, daratan dan percakapan di layar terasa berganti menjadi jarak yang benar-benar sedang aku lewati. Aku membayangkan pertemuan yang selama ini kuharapkan.

**Adegan game:** Perjalanan kapal dibuat seperti runner tiga jalur di laut, terinspirasi Subway Surfers. Kapal berada di bagian bawah dan maju otomatis; pemandangan bergerak dari atas ke bawah. Pemain memakai **←→** atau tombol Kiri/Kanan untuk berpindah jalur, menghindari batu dan pulau kecil, serta mengambil hati bonus. **Finis berdasarkan jarak tempuh, bukan jumlah hati.** Menjelang ujung rute, daratan terlihat dari kejauhan dan kapal bergerak bersandar di pulau. Nama selat, bentuk pulau, waktu, dan cuaca adalah rancangan fiktif.

### 5. Dari kejauhan, akhirnya Kamu

Setibanya di sana, aku melihat dari kejauhan seorang wanita yang selama ini aku harapkan. Itulah Renata. Kami akhirnya bertemu untuk pertama kalinya. Setelah perjalanan panjang dan percakapan melalui layar, sekarang aku bisa melihatnya ada di hadapanku. Aku berjalan mendekat. Pertemuan yang selama ini kami bayangkan akhirnya menjadi nyata.

**Adegan game:** Renata terlihat dari kejauhan dengan ciri visual yang sama seperti profilnya. Rahmad berjalan mendekat, lalu percakapan pertama mereka berlangsung.

### 6. Menyatakan cinta dan melamar

Setelah pertemuan itu, aku ingin melanjutkan kisah kami lebih jauh. Aku menyatakan cinta dan melamar Renata. Renata menerima lamaranku. Perjalanan yang bermula dari obrolan tentang kucing di media sosial kini sampai pada harapan untuk menjalani masa depan bersama.

**Adegan game:** Rahmad menyampaikan pernyataan cinta dan lamaran menggunakan **pilihan bubble kata**. Renata memberikan respons, dan lamaran diterima sesuai arahan Anda. Jumlah pilihan kata serta redaksi dialognya belum ditentukan.

**Penutup cerita:** Renata menerima lamaran Rahmad. Keduanya bersama saat cerita berakhir. Waktu antara pertemuan pertama, pernyataan cinta, dan lamaran belum ditentukan; draf ini tidak menetapkan apakah semuanya terjadi pada hari yang sama.

## Panduan karakter yang konsisten

Nama-nama di bawah mengikuti tambahan Anda. Ciri visualnya tetap **rancangan sementara**, bukan klaim tentang wajah atau peliharaan asli Anda. Setelah Anda memberikan foto atau deskripsi, rancangan ini perlu disesuaikan.

| Karakter | Identitas dan peran | Ciri visual sementara |
| --- | --- | --- |
| **Rahmad** | Pria, tokoh pemain. Berani menemui Renata, menempuh perjalanan jauh, lalu menyatakan cinta dan melamar. Draf menggunakan karakter dewasa; usia asli belum diberikan. | Rambut pendek gelap, kemeja biru, celana krem, dan ransel cokelat. Biru dan ransel menjadi penanda utama agar mudah dikenali. |
| **Renata** | Wanita yang ditemui Rahmad untuk pertama kali, lalu menerima lamarannya. Sifat dan ekspresi asli belum diketahui. Draf menggunakan karakter dewasa; usia asli belum diberikan. | Rambut gelap lebih panjang, atasan merah muda lembut, dan bawahan krem. Merah muda dan siluet rambut menjadi penanda utama. |
| **Boku** | Kucing peliharaan Rahmad. Membuka kedekatan melalui percakapan di media sosial. Warna bulu mengikuti informasi Anda; jenis kucing belum diberikan. | Dominan putih dengan totol hitam pada kepala, tubuh, dan ekor. Tidak memakai kalung biru yang sebelumnya hanya usulan. |
| **Momo** | Kucing peliharaan Renata. Menjadi bagian dari obrolan awal yang membuat hubungan berlanjut. Warna bulu mengikuti informasi Anda; jenis kucing belum diberikan. | Abu-abu seluruhnya dengan moncong dan bayangan abu muda serta detail gelap yang tetap grayscale. Tidak memakai bulu jaga/oranye atau kalung merah muda. |

### Aturan agar karakter tetap konsisten

1. Gunakan nama **Rahmad, Renata, Boku, dan Momo** secara konsisten pada antarmuka dan identitas karakter. Kata aku/kamu dapat digunakan dalam narasi dan dialog.
2. Pertahankan bentuk wajah, rambut, proporsi tubuh, dan palet warna yang sudah disetujui pada potret serta sprite.
3. Rahmad tetap memakai penanda visual biru dan ransel saat perjalanan, pertemuan, dan lamaran. Jika pakaian diganti secara sengaja, identitasnya tetap dikenali dari wajah dan rambut.
4. Renata tetap memiliki siluet rambut dan warna pakaian yang sama ketika terlihat dari jauh maupun dekat. Orang di kejauhan harus jelas merupakan tokoh yang sama dengan di profil percakapan.
5. Boku dominan putih dengan totol hitam, sedangkan Momo abu-abu seluruhnya. Kedua pola dipertahankan konsisten pada seluruh foto, ikon, dan ilustrasi. Kalung yang sebelumnya hanya usulan tidak lagi menjadi penanda visual kucing.
6. Ekspresi boleh berubah sesuai adegan, tetapi bentuk dasar wajah dan ciri khas tidak berubah.
7. Boku dan Momo muncul sebagai bagian dari percakapan dan kenangan. Mereka tidak otomatis ikut dalam perjalanan bus atau kapal, karena hal tersebut belum Anda tentukan.
8. Lubang, hati, tiga jalur, dan perjalanan menuju gerbang dermaga pada babak bus adalah mekanik game, bukan peristiwa yang ditambahkan sebagai kejadian nyata.
9. Setiap pilihan chat pada babak kucing menampilkan respons Renata. Respons akhir lamaran tetap menerima lamaran sesuai arahan Anda; tidak perlu menambahkan penolakan yang bertentangan dengan cerita tersebut.
10. Pada babak chat, Rahmad berada di kamar kiri dan Renata di kamar kanan. Mereka mengobrol dari kamar masing-masing, bukan berada di kamar yang sama. Dekorasi kamar merupakan desain fiktif.
11. Rahmad dan Renata selalu memakai wajah dan badan depan. Gerakan berjalan memakai langkah kaki menyamping serta goyangan ringan seperti kepiting, tanpa sprite samping atau belakang.

## Informasi yang sudah masuk

- [x] Nama tokoh: Rahmad dan Renata. Nama kucing: Boku dan Momo, mengikuti tambahan Anda.
- [x] Babak kucing: mini kuis dengan dua pilihan bubble chat, masing-masing mendapat respons Renata.
- [x] Babak bus: tiga jalur, kontrol ↑↓, hati acak, lubang yang dihindari. Sebelum lima hati gerbang belum tampil; sesudahnya gerbang masuk dari kanan dan bus bergerak ke kanan hingga tiba.
- [x] Babak lamaran: pilihan bubble kata, respons Renata, dan lamaran diterima.
- [x] Penulisan **5hari** dirapikan menjadi **5 hati**, mengikuti konteks hati sebagai target.
- [x] Warna kucing: Boku dominan putih dengan totol hitam; Momo abu-abu seluruhnya, mengikuti informasi terbaru Anda.
- [x] Scene chat: Rahmad dan Renata berada di kamar masing-masing, ditampilkan berdampingan sesuai arahan Anda.

## Bagian yang masih perlu dilengkapi

- [ ] **Status nama:** Saya memakai Rahmad, Renata, Boku, dan Momo sebagai nama tokoh. Jika ada yang hanya nama sementara atau contoh, mohon koreksi.
- [ ] **Kucing:** Jenis kucing dan foto acuan untuk detail wajah Boku serta Momo. Warna dan pola bulunya sudah diberikan.
- [ ] **Media sosial:** Nama platform fiktif atau detail platform yang ingin digunakan.
- [ ] **Perjalanan:** Benarkah urutannya bus, lalu kapal menyeberangi selat? Jika rute berbeda, babak dapat ditukar.
- [ ] **Pertemuan:** Lokasi pertama Rahmad dan Renata bertemu, beserta objek atau suasana yang diingat.
- [ ] **Waktu lamaran:** Apakah pernyataan cinta dan lamaran terjadi pada pertemuan pertama atau setelahnya?
- [ ] **Kuis babak 2:** Apakah kedua pilihan tetap melanjutkan cerita, atau ada jawaban benar dan salah? Mana jawaban yang benar jika menggunakan aturan tersebut?
- [ ] **Kontrol bus:** Sudah ditetapkan sesuai pilihan Anda: bus maju otomatis dan ↑↓ memindahkan tiga jalur. Checkpoint mekanik lompat lama akan memulai mini-game baru dengan aman, tanpa menghapus progres babak sebelumnya.
- [ ] **Dialog pilihan:** Apakah kata-kata chat dan responsnya boleh dibuat sebagai dialog fiktif, atau ada percakapan asli yang ingin dimasukkan?
- [ ] **Lamaran:** Berapa pilihan kata yang ingin disediakan dan bagaimana bentuk dialog yang diinginkan? Respons akhir menerima lamaran sudah ditetapkan.
- [ ] **Penampilan:** Ciri wajah, rambut, dan pakaian asli Rahmad serta Renata, agar desain sementara dapat disesuaikan.

Rencana background dan objek pendukung dalam `babak-plan.md` diselaraskan dengan informasi terbaru. Prototipe, aset, dan build tersedia di `index.html`, `assets/exported/`, dan `dist/` serta telah diuji. Detail wajah dan dekorasi kamar masih dapat direvisi; naskah asli tetap utuh.
