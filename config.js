/* ============================================================================
 * WeddFlix — Data Undangan
 * ----------------------------------------------------------------------------
 * SEMUA isi undangan ada di file ini. Ubah teks, tanggal, foto, dan rekening
 * di sini saja — tidak perlu menyentuh index.html / style.css / main.js.
 * ==========================================================================*/

window.WEDDFLIX = {
  /* -----------------------------------------------------------------------
   * 0. Identitas umum & teks antarmuka
   *    Ganti bagian ini untuk membuat undangan atau merek lain.
   * -------------------------------------------------------------------- */
  ui: {
    brandName: "Wedd",
    brandSuffix: "Flix",
    gateTag: "WeddFlix Original · Undangan Digital",
    gateHint: "Ketuk tombol untuk membuka undangan",
    gateButton: "Buka Undangan",
    gateSkip: "Lewati Intro",
    gateSoundOn: "Matikan suara intro",
    gateSoundOff: "Nyalakan suara intro",
    gatePlay: "Putar Intro",
    navigation: {
      home: "Beranda",
      catalog: "Katalog",
      premiere: "Segera Tayang",
      cast: "Pemeran",
      events: "Acara",
      rsvp: "RSVP",
      gift: "Hadiah",
    },
    heroEyebrowSuffix: "ORIGINAL · TAYANG PERDANA",
    heroMatchLabel: "Cocok",
    heroRatingLabel: "Semua Umur",
    heroGuestPrefix: "Kepada Yth.",
    heroGuestSuffix: "— kami menantikan kehadiran Anda.",
    buttons: {
      trailer: "Mainkan Game",
      calendar: "Simpan Tanggal",
      confirm: "Konfirmasi Hadir",
      catalog: "Jelajahi Katalog",
      saveCalendar: "Simpan ke Kalender",
      eventDetails: "Lihat Detail Acara",
      navigation: "Buka Navigasi",
      copyAddress: "Salin Alamat",
      submitRsvp: "Kirim Konfirmasi",
      whatsapp: "Kirim via WhatsApp",
    },
    rsvpForm: {
      nameLabel: "Nama",
      namePlaceholder: "Tulis nama Anda",
      attendanceLabel: "Konfirmasi Kehadiran",
      present: "Hadir",
      unsure: "Masih Ragu",
      absent: "Tidak Hadir",
      guestCountLabel: "Jumlah Tamu",
      guestCounts: ["1 orang", "2 orang", "3 orang", "4 orang"],
      messageLabel: "Ucapan & Doa",
      messagePlaceholder: "Tuliskan ucapan dan doa untuk kedua mempelai...",
    },
    sections: {
      catalogAria: "Katalog tayangan",
      premiereTag: "Segera Tayang",
      premiereTitleBefore: "Hitung Mundur",
      premiereTitleEmphasis: "Tayang Perdana",
      castTag: "Pemeran Utama",
      castTitleBefore: "Dua Hati",
      castTitleEmphasis: "Satu Cerita",
      groomRole: "Pemeran Utama · Pria",
      brideRole: "Pemeran Utama · Wanita",
      eventTag: "Jadwal Tayang",
      eventTitleBefore: "Rangkaian",
      eventTitleEmphasis: "Acara",
      eventIntro: "Kami berharap kehadiran dan doa restu Anda akan menyempurnakan hari bahagia ini.",
      rsvpTag: "Buku Tamu",
      rsvpTitleBefore: "Konfirmasi &",
      rsvpTitleEmphasis: "Ucapan",
      rsvpIntro: "Bantu kami mempersiapkan yang terbaik untuk Anda dengan mengisi konfirmasi kehadiran.",
      giftTag: "Bonus Episode",
      giftTitleBefore: "Amplop",
      giftTitleEmphasis: "Digital",
      guestbookTitle: "Apa Kata Mereka",
      mapTitle: "Lokasi Resepsi",
      openingTitle: "Sepatah Kata",
      openingText: "Terima kasih telah membuka undangan ini. Dengan penuh sukacita, kami mengundang Anda untuk hadir dan merayakan awal perjalanan kami. Semoga kisah singkat ini menghangatkan hati sebelum hari bahagia tiba.",
      closingTitle: "Terima Kasih",
      closingText: "Terima kasih atas waktu, doa, dan cinta yang Anda berikan. Kehadiran Anda adalah hadiah terindah bagi kami. Sampai bertemu di hari bahagia kami!",
      closingLead: "Dengan cinta,",
    },
  },

  /* -----------------------------------------------------------------------
   * 1. Pengantin
   * -------------------------------------------------------------------- */
  couple: {
    bride: {
      name: "Renata Putri Andriani",
      short: "Renata",
      parents: "Putri dari Bpk. Aris Haryono & Ibu. Indri Yuniastuti",
      photo: "assets/foto/IMG_20251115_190141.jpg",
      instagram: "https://www.instagram.com/andrianirenataaa/",
    },
    groom: {
      name: "Rahmad Okta Khoirul",
      short: "Rahmad",
      parents: "Putra dari Bpk. Wakijo (Alm.) & Ibu. Waginem",
      photo: "assets/foto/IMG_20251115_190448.jpg",
      instagram: "https://www.instagram.com/rahmad_khoirul/",
    },
    hashtag: "#RahmadDanRenata",
  },

  /* -----------------------------------------------------------------------
   * 2. Mini game cerita cinta
   *    Semua nama, kucing, dialog, tempat, dan teks babak ada di sini.
   * -------------------------------------------------------------------- */
  loveGame: {
    title: "KISAH KITA",
    subtitle: "Perjalanan Cinta 16-Bit",
    url: "docs/kisah_kita_pixel_art_love_story_game.html",
    coverImage: "assets/poster.webp",
    catEmoji: "🐱",
    catNames: {
      groom: "kucing Rahmad",
      bride: "kucing Renata",
    },
    stageNames: [
      "Perjalanan Cinta 16-Bit",
      "Bab 1: Awal Chat Tentang Kucing",
      "Bab 2: Perjalanan Bus Jauh",
      "Bab 3: Menyeberang Selat",
      "Bab 4: Pertemuan Pertama",
      "Bab 5: Menyatakan Cinta & Melamar",
      "Bab 6: Kita & Dua Kucing Kita",
    ],
    bab1: {
      hud: "Pilih 3 balasan chat lucu tentang kucing untuk memenuhi meteran hati!",
      steps: [
        {
          prompt: "Dia mengunggah foto kucing putih-hitamnya. Balasan pertama kamu?",
          choices: [
            { text: "🐱 \"Eh kucingnya lucu banget! Mirip kucing aku juga!\"", reply: "Wah iya? Kok bisa kembar gitu!", love: 34 },
            { text: "😺 \"Corak hitam-putihnya kayak sapi mini yang gemes!\"", reply: "Haha bener, suka banget manja!", love: 34 },
          ],
        },
        {
          prompt: "Obrolan makin seru! Kucing kalian sama-sama suka tidur siang.",
          choices: [
            { text: "😸 \"Kucing aku juga kerjaannya tidur sama minta makan.\"", reply: "Sama persis! Kayaknya mereka bestie.", love: 33 },
            { text: "💤 \"Kalau difoto pasti pose-nya nggak pernah bener.\"", reply: "Iyaaa, selalu gerak-gerak terus!", love: 33 },
          ],
        },
        {
          prompt: "Hati terasa hangat. Waktunya kirim pesan manis terakhir:",
          choices: [
            { text: "💌 \"Kapan-kapan kenalin kucing kita langsung yuk!\"", reply: "Lucu banget kucingnya! Ayo!", love: 35 },
            { text: "✨ \"Aku senang banget bisa ngobrol sama kamu hari ini.\"", reply: "Lucu banget kucingnya! Aku juga!", love: 35 },
          ],
        },
      ],
      completeText: "Obrolan tentang kucing menyatukan kalian! Saatnya berangkat naik bus.",
    },
    bab2: {
      hud: "Tekan Atas / Bawah untuk menghindari lubang & kumpulkan hati menuju pelabuhan!",
      panel: "Perjalanan panjang dari pagi hingga sore menuju terminal pelabuhan.",
      completeTitle: "TIBA DI PELABUHAN!",
      completeText: "Perjalanan bus selesai. Saatnya naik kapal feri!",
    },
    bab3: {
      hud: "Gerakkan kapal feri Naik / Turun menghindari ombak & kumpulkan bintang senja!",
      panel: "Menyeberangi selat senja oranye keemasan menuju pulau tujuan.",
      completeTitle: "SELESAI MENYEBERANG!",
      completeText: "Siluet pulau sudah dekat. Waktunya turun di dermaga!",
    },
    bab4: {
      hud: "Tekan Kanan (▶) untuk berjalan menemui dia di dermaga!",
      panel: "Kapal feri telah sandar. Di kejauhan dekat tiang dermaga, dia melambaikan tangan padamu...",
      metText: "Akhirnya kita bertemu langsung!",
      completeTitle: "PERTEMUAN PERTAMA ♥",
      completeText: "Akhirnya kita bertemu langsung di dermaga!",
    },
    bab5: {
      hud: "Tekan tombol \"Berlutut & Melamar\" atau Spasi untuk membuka kotak cincin!",
      scene: "Gazebo kayu tepi laut diterangi lampion hangat dan bintang berkelip...",
      proposal: "Maukah kamu menempuh kisah ini lebih jauh bersamaku?",
      answers: [
        "Iya, aku mau selamanya! ♥",
        "Tentu saja, mari kita jalani bersama! ♥",
      ],
      completeTitle: "SHE SAID YES! ♥",
    },
    bab6: {
      ending: "Dari obrolan kucing di media sosial, perjalanan bus & kapal feri menyeberangi selat, hingga akhirnya melangkah bersama selamanya.",
    },
  },

  /* -----------------------------------------------------------------------
   * 2. Info utama (judul, tanggal tayang, rating)
   * -------------------------------------------------------------------- */
  meta: {
    appTitle: "WeddFlix",
    // Tanggal & jam akad dalam format ISO (pakai offset +07:00 untuk WIB)
    premiereDate: "2026-12-29T13:00:00+07:00",
    premiereLabel: "Selasa, 29 Desember 2026",
    year: "2026",
    rating: "SU",
    duration: "1 Hari Bahagia",
    quality: "4K HDR",
    tagline: "Kisah dua hati yang akhirnya tayang perdana.",
    description:
      "Setelah bertahun-tahun berjalan di lorong waktu yang sama, Rahmad dan Renata memutuskan untuk menulis episode terbaik mereka: sebuah pernikahan. Dengan penuh syukur, kami mengundang Anda untuk menjadi saksi langsung penayangan perdananya.",
    quote: {
      text: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
      source: "QS. Ar-Rum: 21",
    },
  },

  /* -----------------------------------------------------------------------
   * 3. Hero (foto latar halaman utama) & video intro
   * -------------------------------------------------------------------- */
  hero: {
    image: "assets/poster.webp",       // latar halaman utama (idealnya foto landscape)
    video: "assets/video/intro.mp4",  // video intro pembuka & trailer
    poster: "assets/poster.webp",
  },

  /* -----------------------------------------------------------------------
   * 4. Acara (akad & resepsi)
   * -------------------------------------------------------------------- */
  events: [
    {
      id: "akad",
      type: "Akad Nikah",
      dateLabel: "Selasa, 29 Desember 2026",
      start: "2026-12-29T13:00:00+07:00",
      end: "2026-12-29T14:00:00+07:00",
      time: "13.00 — 14.00 WIB",
      venue: "Rumah Mempelai Wanita",
      address: "Jl. Giok 2 Blok DC No. 08, Kota Baru Driyorejo, Gresik",
      mapsUrl: "https://maps.app.goo.gl/8DSRNBVvfB6PRJ179",
      mapEmbedUrl: "https://www.google.com/maps?q=-7.3372264,112.6465489&z=20&output=embed",
    },
    {
      id: "resepsi",
      type: "Resepsi",
      dateLabel: "Selasa, 29 Desember 2026",
      start: "2026-12-29T15:00:00+07:00",
      end: "2026-12-29T21:00:00+07:00",
      time: "15.00 — 21.00 WIB",
      venue: "Rumah Mempelai Wanita",
      address: "Jl. Giok 2 Blok DC No. 08, Kota Baru Driyorejo, Gresik",
      mapsUrl: "https://maps.app.goo.gl/8DSRNBVvfB6PRJ179",
      mapEmbedUrl: "https://www.google.com/maps?q=-7.3372264,112.6465489&z=20&output=embed",
    },
  ],

  /* -----------------------------------------------------------------------
   * 5. Katalog "tayangan" (sumber data untuk baris + modal detail)
   *    - layout "wide"   -> thumbnail 16:9 (seperti baris Netflix)
   *    - layout "poster" -> thumbnail 2:3
   *    - badge           -> "Baru" | "Top 10" | "Segera" (opsional)
   * -------------------------------------------------------------------- */
  titles: {
    /* --- Momen kami --- */
    "momen-1": {
      title: "Senyum Pertama",
      subtitle: "Momen Kami · Bagian 1",
      image: "assets/foto/IMG_0778.JPG",
      match: 98, year: "2025", duration: "3 mnt", rating: "SU",
      badge: "Baru",
      genres: ["Romantis", "Dokumenter"],
      synopsis: "Semua bermula dari satu sapa sederhana. Bab pertama dari kisah yang tidak pernah kami rencanakan, tapi selalu kami syukuri.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "momen-2": {
      title: "Tawa Berdua",
      subtitle: "Momen Kami · Bagian 2",
      image: "assets/foto/IMG_0802.JPG",
      match: 97, year: "2025", duration: "4 mnt", rating: "SU",
      genres: ["Romantis", "Komedu Ringan"],
      synopsis: "Tawa yang tidak pernah habis topik. Alasan kenapa kami memilih untuk berjalan bersama selamanya.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "momen-3": {
      title: "Genggam Erat",
      subtitle: "Momen Kami · Bagian 3",
      image: "assets/foto/IMG_0811.JPG",
      match: 99, year: "2025", duration: "2 mnt", rating: "SU",
      badge: "Top 10",
      genres: ["Romantis", "Drama"],
      synopsis: "Satu genggaman yang menguatkan sejuta janji. Sebuah janji untuk saling menjaga di setiap musim kehidupan.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "momen-4": {
      title: "Langkah Baru",
      subtitle: "Momen Kami · Bagian 4",
      image: "assets/foto/IMG_20251113_210855.jpg",
      match: 96, year: "2025", duration: "5 mnt", rating: "SU",
      genres: ["Petualangan", "Romantis"],
      synopsis: "Menuju awal dari segala awal. Perjalanan dua keluarga yang kini menjadi satu.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "momen-5": {
      title: "Untuk Selamanya",
      subtitle: "Momen Kami · Bagian 5",
      image: "assets/foto/IMG_20251115_191010.jpg",
      match: 100, year: "2026", duration: "6 mnt", rating: "SU",
      badge: "Segera",
      genres: ["Romantis", "Keluarga"],
      synopsis: "Episode penutup dari masa pacaran, dan pembuka dari seumur hidup petualangan kami bersama Anda.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },

    /* --- Love Story: Season 1 --- */
    "cerita-1": {
      title: "Awal Mula",
      subtitle: "Love Story · Season 1",
      image: "assets/foto/IMG_0778.JPG",
      match: 95, year: "2022", duration: "48 mnt", rating: "SU",
      episode: "Eps. 1",
      genres: ["Serial", "Romantis"],
      synopsis: "Pertemuan pertama di sebuah sore yang biasa, dan berubah menjadi cerita yang tidak pernah kami sangka. Diperankan oleh dua orang yang saat itu belum tahu akan menjadi pasangan hidup.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "cerita-2": {
      title: "Pendekatan",
      subtitle: "Love Story · Season 1",
      image: "assets/foto/IMG_20251115_190448.jpg",
      match: 96, year: "2023", duration: "52 mnt", rating: "SU",
      episode: "Eps. 2",
      genres: ["Serial", "Romantis"],
      synopsis: "Chat yang tidak pernah selesai, kopi yang selalu berdua, dan perjalanan pulang yang terasa terlalu cepat. Musim ketertarikan yang pelan-pelan menjadi kepastian.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "cerita-3": {
      title: "Restu",
      subtitle: "Love Story · Season 1",
      image: "assets/foto/IMG_20251115_191113.jpg",
      match: 99, year: "2025", duration: "55 mnt", rating: "SU",
      episode: "Eps. 3",
      genres: ["Serial", "Keluarga"],
      synopsis: "Dua keluarga bertemu, doa-doa dipanjatkan, dan restu menjadi fondasi terkuat untuk melangkah ke bab berikutnya.",
      cast: ["Keluarga Rahmad", "Keluarga Renata"],
    },
    "cerita-4": {
      title: "Lamaran",
      subtitle: "Love Story · Season 1",
      image: "assets/foto/IMG_20251115_190141.jpg",
      match: 100, year: "2025", duration: "1 jam", rating: "SU",
      episode: "Eps. 4",
      badge: "Top 10",
      genres: ["Serial", "Spesial"],
      synopsis: "Satu pertanyaan besar, satu jawaban yang mengubah segalanya. Episode paling dinanti sepanjang musim ini.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"],
    },
    "cerita-5": {
      title: "Hari H",
      subtitle: "Love Story · Season 1",
      image: "assets/poster.png",
      match: 100, year: "2026", duration: "1 hari", rating: "SU",
      episode: "Eps. 5",
      badge: "Segera",
      genres: ["Serial", "Puncak Cerita"],
      synopsis: "Season finale. Akad, resepsi, dan awal dari kisah yang sesungguhnya. Tayang perdana 29 Desember 2026 — hanya di WeddFlix.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani", "Dan seluruh tamu undangan"],
    },

    /* --- Acara spesial --- */
    "acara-1": {
      title: "Akad Nikah",
      subtitle: "Acara Spesial · Tayang Perdana",
      image: "assets/foto/IMG_20251115_191042~2.jpg",
      match: 100, year: "2026", duration: "2 jam", rating: "SU",
      badge: "Segera",
      genres: ["Live", "Sakral"],
      synopsis: "Momen ijab kabul yang menjadi inti dari seluruh rangkaian acara. Mohon doa restu Anda agar segalanya berjalan lancar dan penuh berkah.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani", "Kedua Keluarga"],
      event: {
        dateLabel: "Selasa, 29 Desember 2026",
        time: "13.00 — 14.00 WIB",
        venue: "Rumah Mempelai Wanita",
        mapsUrl: "https://maps.app.goo.gl/8DSRNBVvfB6PRJ179",
      },
    },
    "acara-2": {
      title: "Resepsi",
      subtitle: "Acara Spesial · Pesta Perdana",
      image: "assets/foto/IMG_20251115_191010.jpg",
      match: 100, year: "2026", duration: "3 jam", rating: "SU",
      badge: "Segera",
      genres: ["Live", "Perayaan"],
      synopsis: "Perayaan penuh kebahagiaan bersama keluarga, sahabat, dan tamu undangan. Datang, makan, dan berbahagialah bersama kami.",
      cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani", "Dan seluruh tamu undangan"],
      event: {
        dateLabel: "Selasa, 29 Desember 2026",
        time: "15.00 — 21.00 WIB",
        venue: "Rumah Mempelai Wanita",
        mapsUrl: "https://maps.app.goo.gl/8DSRNBVvfB6PRJ179",
      },
    },
    

    /* --- Galeri (poster) --- */
    "galeri-1": { title: "Prewedding: Senja", subtitle: "Galeri", image: "assets/foto/IMG_20251115_190141.jpg", match: 97, year: "2025", duration: "Foto", rating: "SU", genres: ["Prewedding"], synopsis: "Sesi foto prewedding Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-2": { title: "Prewedding: Kota", subtitle: "Galeri", image: "assets/foto/IMG_20251115_190448.jpg", match: 96, year: "2025", duration: "Foto", rating: "SU", genres: ["Prewedding"], synopsis: "Sesi foto prewedding Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-3": { title: "Prewedding: Formal", subtitle: "Galeri", image: "assets/foto/IMG_20251115_191010.jpg", match: 98, year: "2025", duration: "Foto", rating: "SU", genres: ["Prewedding"], synopsis: "Sesi foto prewedding Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-4": { title: "Prewedding: Kasual", subtitle: "Galeri", image: "assets/foto/IMG_20251115_191042~2.jpg", match: 95, year: "2025", duration: "Foto", rating: "SU", genres: ["Prewedding"], synopsis: "Sesi foto prewedding Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-5": { title: "Prewedding: Hangat", subtitle: "Galeri", image: "assets/foto/IMG_20251115_191113.jpg", match: 97, year: "2025", duration: "Foto", rating: "SU", genres: ["Prewedding"], synopsis: "Sesi foto prewedding Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-6": { title: "Behind The Scenes", subtitle: "Galeri", image: "assets/foto/IMG_20251113_210855.jpg", match: 92, year: "2025", duration: "Foto", rating: "SU", genres: ["Dokumenter"], synopsis: "Cerita di balik layar sesi foto kami.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-7": { title: "Potret Berdua", subtitle: "Galeri", image: "assets/foto/IMG_0778.JPG", match: 94, year: "2025", duration: "Foto", rating: "SU", genres: ["Potret"], synopsis: "Potret sederhana penuh makna.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-8": { title: "Cerita di Balik Senyum", subtitle: "Galeri", image: "assets/foto/IMG_0802.JPG", match: 93, year: "2025", duration: "Foto", rating: "SU", genres: ["Potret"], synopsis: "Senyum yang tidak pernah dibuat-buat.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-9": { title: "Selamanya Dimulai", subtitle: "Galeri", image: "assets/foto/IMG_0811.JPG", match: 99, year: "2025", duration: "Foto", rating: "SU", genres: ["Potret"], synopsis: "Awal dari selamanya.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
    "galeri-10": { title: "Poster Resmi", subtitle: "Galeri", image: "assets/poster.png", match: 100, year: "2026", duration: "Poster", rating: "SU", badge: "Baru", genres: ["Poster"], synopsis: "Poster resmi pernikahan Rahmad & Renata.", cast: ["Rahmad Okta Khoirul", "Renata Putri Andriani"] },
  },

  /* -----------------------------------------------------------------------
   * 6. Baris tayangan (urutan tampil di halaman)
   * -------------------------------------------------------------------- */
  rows: [
    {
      id: "momen",
      title: "5 Besar di Indonesia Minggu Ini",
      layout: "wide",
      rank: true, // menampilkan angka peringkat ala "Top 10" Netflix
      items: ["momen-1", "momen-2", "momen-3", "momen-4", "momen-5"],
    },
    {
      id: "cerita",
      title: "Love Story: Season 1",
      layout: "wide",
      items: ["cerita-1", "cerita-2", "cerita-3", "cerita-4", "cerita-5"],
    },
    {
      id: "acara",
      title: "Acara Spesial",
      layout: "wide",
      items: ["acara-1", "acara-2", "acara-3"],
    },
    {
      id: "galeri",
      title: "Galeri Foto Prewedding",
      layout: "photo",
      items: ["galeri-1", "galeri-2", "galeri-3", "galeri-4", "galeri-5", "galeri-6", "galeri-7", "galeri-8", "galeri-9", "galeri-10"],
    },
  ],

  /* -----------------------------------------------------------------------
   * 7. Amplop digital (hadiah)
   * -------------------------------------------------------------------- */
  gift: {
    note: "Doa restu Anda adalah hadiah terindah. Namun jika ingin memberi tanda kasih, Anda dapat mengirimkannya melalui:",
    accounts: [
      { bank: "BCA", accountNumber: "0640842571", holder: "RENATA", logo: "/assets/bank-bca.png" },
      { bank: "BRI", accountNumber: "035701183764500", holder: "RAHMAD", logo: "/assets/bank-bri.png" },
      { bank: "BNI", accountNumber: "227444687", holder: "ARIS HARYONO", logo: "/assets/bank-bni.png" },
    ],
    ewallet: [],
  },

  /* -----------------------------------------------------------------------
   * 8. RSVP & WhatsApp
   * -------------------------------------------------------------------- */
  rsvp: {
    whatsapp: "6281234567890", // format internasional tanpa "+"
    firebase: {
      apiKey: "AIzaSyCe1CsLCLQU0fj1hpB8s3p4kY7xPZgCXIo",
      authDomain: "wedding-cart-15ec7.firebaseapp.com",
      projectId: "wedding-cart-15ec7",
      databaseURL: "https://wedding-cart-15ec7-default-rtdb.asia-southeast1.firebasedatabase.app",
      storageBucket: "wedding-cart-15ec7.firebasestorage.app",
      messagingSenderId: "273182207813",
      appId: "1:273182207813:web:9abc343cb4a5a25556d82c",
    },
    seedGuests: [
      { name: "Dimas & Keluarga", status: "hadir", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.", time: "2 jam lalu" },
      { name: "Anisa Putri", status: "hadir", message: "Akhirnya!! Bahagia selalu untuk kalian berdua. Sampai jumpa di hari H!", time: "5 jam lalu" },
      { name: "Bagas Prakoso", status: "ragu", message: "Semoga lancar sampai hari H ya. Doa terbaik dari jauh untuk kalian.", time: "1 hari lalu" },
    ],
  },

  /* -----------------------------------------------------------------------
   * 9. Musik latar — otomatis menyala setelah video intro selesai
   *    `src` bisa berupa:
   *      - URL online (streaming), contoh lagu di bawah
   *      - file lokal, contoh: "assets/audio/musik.mp3"
   *    Catatan: pastikan lagu yang dipakai bebas hak cipta / berlisensi bebas.
   * -------------------------------------------------------------------- */
  music: {
    enabled: true,
    src: "https://soundcloud.com/muhamadfaisalkahfi09/spontan-tanpa-uhuy-deabdil?si=91c905a46fa648a08e992e7045bbc955&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing",
    volume: 0.7,
    credit: "Musik: \"Spontan Tanpa Uhuy\" — Deabdil (SoundCloud)",
  },

  /* -----------------------------------------------------------------------
   * 10. Footer
   * -------------------------------------------------------------------- */
  footer: {
    tagline: "Sebuah pernikahan yang tayang perdana di hadapan orang-orang terkasih.",
    copyrightPrefix: "Dibuat dengan cinta, bukan dengan template.",
    socials: [
      { label: "Instagram", url: "https://instagram.com/" },
      { label: "TikTok", url: "https://tiktok.com/" },
      { label: "YouTube", url: "https://youtube.com/" },
    ],
    credit: "Dibuat dengan sepenuh hati oleh Rahmad & Renata",
  },
};
