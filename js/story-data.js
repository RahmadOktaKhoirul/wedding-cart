/* Semua dialog dan isi cerita bisa diubah di file ini.
   Dialog di bawah adalah draf fiktif untuk prototipe, bukan kutipan kejadian asli. */
(function (root) {
  'use strict';
  const story = {
    title: 'Seberang Cerita Kita',
    subtitle: 'Kisah Rahmad & Renata',
    opening: {
      headline: 'Dari layar,\nmenuju bersama.',
      description: 'Berawal dari obrolan tentang kucing. Berlanjut dengan keberanian untuk menyeberang.',
      startButton: 'Mulai cerita',
      resumeButton: 'Lanjutkan cerita',
      note: 'Enam babak. Satu perjalanan yang berarti.'
    },
    prototypeNote: 'Percakapan dilakukan dari kamar masing-masing. Dekorasi kamar, visual tokoh, dan dialog dalam prototipe adalah rancangan fiktif, bukan foto, lokasi, atau kutipan kejadian asli.',
    characters: {
      tata: { id: 'tata', name: 'Rahmad', role: 'Tokoh yang kamu mainkan', color: '#537D9C' },
      renata: { id: 'renata', name: 'Renata', role: 'Wanita yang ditemui Rahmad', color: '#C77974' },
      boku: { id: 'boku', name: 'Boku', role: 'Kucing putih bertotol hitam milik Rahmad', color: '#F5F5F5' },
      momo: { id: 'momo', name: 'Momo', role: 'Kucing abu-abu milik Renata', color: '#999999' }
    },
    chapters: [
      {
        id: 'sapaan',
        title: 'Sapaan pertama',
        shortTitle: 'Sapaan pertama',
        subtitle: 'Satu pesan memulainya',
        objective: 'Baca sapaan pertama Rahmad dan Renata.',
        intro: 'Namaku Rahmad. Dari kamarku, aku mengirim pesan pertama kepada Renata. Kami berbicara melalui media sosial dari kamar masing-masing.',
        scene: 'chat',
        portrait: 'message',
        messages: [
          { speaker: 'tata', text: 'Halo, Renata. Senang akhirnya kita bisa berkenalan.' },
          { speaker: 'renata', text: 'Halo juga, Rahmad. Senang berkenalan denganmu.' }
        ],
        reply: {
          speaker: 'tata',
          text: 'Dari sebuah sapaan sederhana, aku ingin mengenalmu lebih jauh.'
        },
        replyResponse: {
          speaker: 'renata',
          text: 'Aku juga ingin mengenalmu lebih jauh. Cerita tentang kucing kita bisa menjadi awalnya.'
        },
        memoryTitle: 'Sapaan yang menjadi awal',
        memory: 'Rahmad dan Renata mulai berkenalan melalui media sosial. Percakapan sederhana menjadi awal perjalanan mereka.',
        complete: 'Satu sapaan telah membuka cerita.'
      },
      {
        id: 'kucing',
        title: 'Tentang Boku & Momo',
        shortTitle: 'Boku & Momo',
        subtitle: 'Kucing memperdekat',
        objective: 'Pilih balasan tentang kucing. Setiap pilihan mendapat respons Renata.',
        intro: 'Dari kamar masing-masing, kami saling bercerita tentang Boku dan Momo. Obrolan tentang kucing membuat percakapan kami terus berlanjut.',
        scene: 'chat',
        portrait: 'cat-photo',
        choices: [
          {
            id: 'cerita-momo',
            text: 'Momo lucu sekali. Aku ingin mendengar cerita tentangnya.',
            response: 'Ini Momo. Senang kamu ingin mendengar cerita tentangnya. Seperti apa Boku?'
          },
          {
            id: 'cerita-boku',
            text: 'Aku juga punya kucing. Namanya Boku.',
            response: 'Kamu punya kucing juga? Aku ingin tahu lebih banyak tentang Boku.'
          }
        ],
        afterChat: {
          speaker: 'tata',
          text: 'Aku ingin membawa percakapan ini menjadi pertemuan nyata.'
        },
        memoryTitle: 'Satu cerita, dua kucing',
        memory: 'Boku, kucing Rahmad, dan Momo, kucing Renata, menjadi bagian dari obrolan yang membuat hubungan mereka berlanjut.',
        complete: 'Dari cerita tentang kucing, kedekatan itu tumbuh.'
      },
      {
        id: 'bus',
        title: 'Berani menemuimu',
        shortTitle: 'Perjalanan bus',
        subtitle: 'Kumpulkan lima hati',
        objective: 'Bus maju otomatis. Gunakan ↑↓ untuk pindah jalur, menghindari lubang, dan mengambil hati yang muncul acak.',
        intro: 'Aku memberanikan diri menemui Renata untuk pertama kali. Perjalanan jauh dengan bus menantiku.',
        scene: 'bus',
        portrait: 'heart',
        instruction: '↑↓ pindah di antara tiga jalur. Di ponsel, gunakan tombol Naik dan Turun.',
        goal: 'Kumpulkan 5 hati. Setelah itu gerbang masuk dari kanan dan bus bergerak ke arahnya.',
        memoryTitle: 'Tiba di gerbang dermaga',
        memory: 'Dalam mini-game, bus maju melalui tiga jalur, menghindari lubang, dan mengumpulkan hati acak. Setelah lima hati, gerbang dermaga masuk perlahan dari sisi kanan. Bus bergerak ke kanan hingga mencapai gerbang, seperti melewati garis finis.',
        complete: 'Lima hati terkumpul. Bus tiba di gerbang dermaga, dan perjalanan berlanjut.'
      },
      {
        id: 'kapal',
        title: 'Menyeberangi selat',
        shortTitle: 'Di atas kapal',
        subtitle: 'Tiga jalur menuju pulau',
        objective: 'Kapal maju otomatis. Gunakan ←→ untuk berpindah tiga jalur, menghindari batu dan pulau kecil, serta mengambil hati bonus.',
        intro: 'Perjalanan berlanjut dengan kapal. Selat ini memisahkan kami, tetapi aku terus menuju tempat Renata. Di laut, aku harus melewati batu dan pulau kecil.',
        scene: 'ferry-runner',
        portrait: 'boat-runner',
        instruction: '←→ atau A/D pindah jalur. Di ponsel gunakan Kiri dan Kanan. Hati adalah bonus; daratan muncul menjelang ujung rute, lalu kapal bersandar di pulau.',
        goal: 'Capai ujung rute dan bersandar di pulau, tanpa target jumlah hati.',
        memoryTitle: 'Bersandar di pulau tujuan',
        memory: 'Dalam mini-game, kapal berjalan melalui tiga jalur, menghindari batu dan pulau kecil, sambil mengumpulkan hati bonus. Menjelang ujung rute daratan terlihat dari kejauhan, lalu kapal bergerak bersandar di pulau sebelum pertemuan pertama.',
        complete: 'Kapal telah bersandar di pulau. Pertemuan yang dinanti semakin dekat.'
      },
      {
        id: 'pertemuan',
        title: 'Dari jauh, akhirnya dekat',
        shortTitle: 'Pertemuan pertama',
        subtitle: 'Akhirnya, kamu',
        objective: 'Berjalan mendekati Renata, atau ketuk tempatnya untuk menuju ke sana.',
        intro: 'Setibanya di tujuan, aku melihat sosok yang selama ini kuharap. Renata berada di kejauhan.',
        scene: 'meeting',
        portrait: 'flowerpot',
        walkPrompt: 'Renata ada di sebelah kanan. Berjalanlah mendekatinya.',
        dialog: [
          { speaker: 'tata', text: 'Renata. Akhirnya kita bertemu.' },
          { speaker: 'renata', text: 'Rahmad. Senang akhirnya kamu benar-benar ada di sini.' }
        ],
        afterMeeting: 'Bukan lagi nama di layar. Sekarang, aku berada di hadapannya.',
        memoryTitle: 'Dari kejauhan, akhirnya kamu',
        memory: 'Rahmad melihat Renata dari kejauhan. Ia berjalan mendekat, dan keduanya akhirnya bertemu untuk pertama kali.',
        complete: 'Perjalanan panjang itu menjadi sebuah pertemuan nyata.'
      },
      {
        id: 'lamaran',
        title: 'Janji untuk esok',
        shortTitle: 'Cinta dan lamaran',
        subtitle: 'Sebuah “ya” untuk bersama',
        objective: 'Sampaikan perasaan Rahmad melalui pilihan kata yang kamu pilih.',
        intro: 'Setelah pertemuan itu, aku ingin melanjutkan kisah kami lebih jauh. Aku ingin menyatakan cinta dan melamar Renata.',
        scene: 'village-evening',
        portrait: 'heart',
        choices: [
          {
            id: 'menjadi-pasangan',
            text: 'Aku mencintaimu. Maukah kamu menjadi pasanganku, Renata?',
            response: 'Aku mau, Rahmad. Aku juga mencintaimu.'
          },
          {
            id: 'menikah',
            text: 'Aku ingin menua bersamamu. Maukah kamu menikah denganku?',
            response: 'Ya, aku mau. Aku ingin menua bersamamu.'
          }
        ],
        endingTitle: 'Satu sapaan menuju sebuah janji',
        endingDescription: 'Renata menerima lamaran Rahmad. Dari percakapan tentang kucing, melewati jarak, hingga pertemuan pertama, kisah ini sampai pada sebuah “ya”.',
        memoryTitle: 'Sebuah “ya” untuk bersama',
        memory: 'Rahmad menyatakan cinta dan melamar Renata. Renata menerima lamarannya, dan cerita ditutup dengan kebersamaan mereka.',
        complete: 'Kisah ini berakhir dengan lamaran yang diterima.'
      }
    ],
    memoryAlbumTitle: 'Album kenangan kita',
    emptyAlbum: 'Kenangan perjalanan akan tersimpan di sini. Selesaikan sebuah babak untuk mulai mengisinya.',
    ending: {
      eyebrow: 'Rahmad & Renata',
      title: 'Kisah ini baru dimulai.',
      description: 'Dari seberang layar, menjadi sebuah janji untuk bersama.',
      albumButton: 'Buka album kenangan',
      replayButton: 'Main lagi',
      downloadButton: 'Unduh kartu kenangan'
    }
  };
  root.GameStory = story;
  if (typeof module !== 'undefined' && module.exports) module.exports = story;
})(typeof globalThis !== 'undefined' ? globalThis : window);
