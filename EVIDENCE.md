# EVIDENCE.md

| Klaim | Sumber | Kepercayaan | Wording yang diizinkan | Penggunaan |
| --- | --- | --- | --- | --- |
| Perkenalan lewat media sosial dan kucing peliharaan | `story.md` | tinggi | Sesuai brief pengguna | Cerita |
| Rahmad dan Renata sebagai nama tokoh | Revisi pengguna di `story-draft.md` | tinggi | Rahmad dan Renata | Karakter dan cerita |
| Boku dan Momo sebagai nama kucing | Revisi pengguna di `story-draft.md` | tinggi | Boku milik Rahmad, Momo milik Renata | Percakapan dan aset |
| Momo full abu-abu; Boku dominan putih dengan dot hitam | Arahan pengguna terbaru | tinggi | Sesuai warna dan pola yang diberikan | Sprite, potret, foto, kartu kenangan |
| Percakapan dalam kamar masing-masing | Arahan pengguna terbaru | tinggi | Rahmad di kamarnya, Renata di kamarnya | Scene chat pertama dan kucing |
| Karakter selalu menghadap layar saat bergerak, berjalan seperti kepiting | Arahan pengguna terbaru | tinggi | Wajah depan dan langkah menyamping | Animasi seluruh scene |
| Lima hati dan perjalanan bus menuju dermaga | Revisi pengguna di `story-draft.md` | tinggi | Lima hati dan dermaga | Mini-game bus |
| Bus maju otomatis, ↑↓ pindah tiga jalur, hati acak di tiga jalur | Arahan dan pilihan pengguna terbaru | tinggi | Sesuai mekanik tiga jalur | Babak bus |
| Gerbang masuk dari kanan setelah lima hati, bus bergerak ke kanan hingga tiba | Arahan pengguna terbaru | tinggi | Gerbang masuk bertahap dan bus mencapai finis | Animasi dermaga |
| Gerbang berada di sisi atas jalan, bus melewati jalur atas | Arahan pengguna terbaru | tinggi | Dermaga sisi atas jalan | Bus dan jalan |
| Kapal runner tiga jalur menghindari batu/pulau kecil dan mengambil hati | Arahan pengguna terbaru | tinggi | Seperti Subway Surfers, tiga jalur laut | Babak kapal |
| Finis kapal berdasarkan jarak, hati bonus, daratan tampil dari ujung lalu bersandar di pulau | Pilihan pengguna terbaru | tinggi | Sesuai pilihan jarak tempuh | Akhir perjalanan kapal |
| Gaya pendekatan finis seperti Super Mario | Referensi pengguna terbaru | tinggi | Seperti melewati garis finis, tanpa menyalin aset | Animasi kedatangan bus |
| Visual gerbang beratap, pos jaga, pagar, lampu, rambu, palang merah-putih | Referensi pengguna `D:\Code\wedflixku\docs\3.jpeg` | tinggi | Detail sesuai referensi, aset pixel art orisinal | Scene gerbang dan kedatangan bus |
| Percakapan lamaran menutupi karakter dan diminta dipindahkan | Permintaan terbaru pengguna | tinggi | Tata letak baru agar Rahmad dan Renata tetap terlihat | Babak lamaran |
| Game dibungkus undangan digital pernikahan bertema sama | Permintaan pengguna | tinggi | Wrapper fiktif; mempelai, tombol game, galeri, RSVP lokal | Layar pembuka game |
| Nama mempelai Rahmad & Renata, orang tua, jadwal akad/resepsi, alamat, rekening hadiah, label undangan | File `config.js` yang diberikan pengguna | tinggi | Data asli dari config; foto tidak ada di proyek dan musik luar jaringan sehingga tidak dipakai | Undangan digital |
| Ornamen bergerak (amplop mengangguk, hati bergoyang) + penghapusan tombol WhatsApp hadiah | Permintaan terbaru pengguna | tinggi | reduced-motion menghormati; hadiah kini rekening + Salin saja | Undangan |
| Hitung mundur menuju hari-H + tanggal akad/resepsi memakai font normal agar jelas | Permintaan terbaru pengguna | tinggi | `meta.premiereDate`; animasi pop dimatikan saat reduced-motion | Undangan |
| Dua pilihan chat dengan respons Renata | Revisi pengguna di `story-draft.md` | tinggi | Dua pilihan chat, respons berbeda | Babak kucing |
| Lamaran diterima Renata | Revisi pengguna di `story-draft.md` | tinggi | Renata menerima lamaran | Akhir cerita |
| Urutan bus lalu kapal | Urutan babak draf | asumsi | Rancangan sementara | Adegan perjalanan |
| Desa tepi selat sebagai tempat pertemuan | Belum diberikan | asumsi visual | Lokasi fiktif dalam prototipe | Background dan pertemuan |
| Wajah tokoh, dekorasi kamar, detail wajah kucing | Belum diberikan | asumsi visual | Dekorasi fiktif dan stilasi pixel art | Background kamar dan potret |
| Dialog chat, pertemuan, dan lamaran | Belum diberikan | fiktif | Dialog draf untuk prototipe | Percakapan game |
| RSVP kehadiran + ucapan tersimpan di Firebase Realtime Database (project `wedding-cart-15ec7`, path `rsvp`, region `asia-southeast1`) dengan fallback lokal | Konfigurasi Firebase dari pengguna | tinggi | SDK dimuat lazy saat online; offline atau rules gagal tetap jalan | Database RSVP |
| Tampilan babak dinamis (overlay menggulir, tidak terpotong) + tips Putar HP di ponsel potret | Permintaan terbaru pengguna | tinggi | `overflow:auto` + `safe center`; tips bisa ditutup dan diingat | Tampilan game |
| Foto asli dari `assets/foto/` dengan bingkai polaroid polos & Ken Burns | Pilihan pengguna (foto & polaroid) | tinggi |7 foto terdeteksi otomatis; tanpa file galeri tetap scene | Galeri kenangan |
| Fitur broadcast & template chat ditiru dari `D:\Code\undanganku\src\components\BroadcastPanel.jsx` milik pengguna | Referensi kode pengguna | tinggi | Disesuaikan ke vanilla JS + tema undangan; data tamu lokal, tanpa unggah nomor HP | Panel broadcast |
| Rating, jumlah pengguna, testimoni, harga | Tidak diberikan | tidak ada | Tidak digunakan | Tidak digunakan |
