import type { SavedModuleRecord } from '../types';

export const SAMPLE_MODULE: SavedModuleRecord = {
  id: 'sample_arab_mi_deep_learning_v2',
  ownerId: 'local_preview',
  authorName: 'Yahya, S.Pd.I',
  schoolName: 'MIS Nurul Ulum',
  subject: 'Bahasa Arab (MI)',
  fase: 'Fase B',
  kelas: 'Kelas 4',
  semester: 'Ganjil',
  academicYear: '2026/2027',
  topic: 'Al-‘Unwan (العُنْوَانُ — Alamat Rumahku & Angka 1–30)',
  learningModel: 'Problem Based Learning (PBL) & Deep Learning',
  duration: '8 JP × 35 Menit = 280 Menit (2x Pertemuan)',
  status: 'draft',
  modulData: {
    identitas: {
      profilPelajarPancasila: [
        'Keimanan dan Ketakwaan kepada Tuhan YME',
        'Kewargaan',
        'Penalaran Kritis',
        'Kreativitas',
        'Kolaborasi',
        'Kemandirian',
        'Kesehatan',
        'Komunikasi',
      ],
      profilRahmatanLilAlamin: [],
      dimensiProfilLulusanDetail: [
        {
          dimensi: 'Keimanan dan Ketakwaan terhadap Tuhan YME',
          deskripsi:
            'Murid memahami pentingnya mempelajari bahasa Arab sebagai bahasa Al-Qur’an, membiasakan berdoa sebelum dan sesudah belajar, bersikap jujur saat menyebutkan alamat dan nomor rumah, serta santun kepada orang tua, guru, dan tamu.',
        },
        {
          dimensi: 'Kewargaan',
          deskripsi:
            'Murid menghargai keberagaman asal tempat tinggal teman di kelas serta masyarakat, menjaga kerukunan bertetangga, serta mengamalkan adab bertamu dan menyapa dengan santun dalam kehidupan berbangsa.',
        },
        {
          dimensi: 'Penalaran Kritis',
          deskripsi:
            'Murid mampu membedakan penggunaan kata ganti kepemilikan (ـيْ / ـكَ / ـكِ) dan kata tanya (مَا / أَيْنَ / كَمْ) secara objektif, serta menganalisis informasi alamat dalam teks hiwar dan qira’ah sederhana.',
        },
        {
          dimensi: 'Kreativitas',
          deskripsi:
            'Murid mengekspresikan pemahaman kosakata Al-‘Unwan melalui karya kreatif berupa kartu identitas alamat berharakat, poster mini denah rumah berbahasa Arab, atau simulasi bermain peran di depan kelas.',
        },
        {
          dimensi: 'Kolaborasi',
          deskripsi:
            'Murid aktif bekerja sama dalam diskusi kelompok dan berpasangan saat mempraktikkan hiwar, saling menyimak pelafalan makhraj teman, membagi tugas secara adil, dan menjaga kebersihan kelas.',
        },
        {
          dimensi: 'Kemandirian',
          deskripsi:
            'Murid menunjukkan tanggung jawab dalam menyelesaikan tugas LKPD, asesmen, dan hafalan mufradat serta angka Arab 1–30 secara jujur dan berinisiatif berlatih menulis huruf sambung secara mandiri.',
        },
        {
          dimensi: 'Kesehatan',
          deskripsi:
            'Murid membiasakan perilaku hidup bersih dan sehat di rumah dan lingkungan madrasah serta menjaga ketenangan dan kesehatan jiwa melalui pembiasaan dzikir, doa, dan pengelolaan emosi.',
        },
        {
          dimensi: 'Komunikasi',
          deskripsi:
            'Murid mampu melafalkan mufradat dan kalimat hiwar Al-‘Unwan dengan makhraj yang fasih, menanyakan dan menjawab alamat rumah secara santun, serta menyimak tanggapan teman dengan sikap empati.',
        },
      ],
      modelPembelajaran: 'Problem Based Learning (PBL) & Deep Learning',
      targetPesertaDidik: 'Murid Reguler Kelas 4 Madrasah Ibtidaiyah (MI)',
    },
    desainPembelajaran: {
      capaianPembelajaran:
        'Murid memahami ide pokok dan informasi rinci dari teks lisan serta tulisan sangat sederhana terkait topik Al-‘Unwan (العُنْوَانُ), melafalkan dan menghafalkan mufradat serta angka 1–30 beserta artinya secara fasih, mempraktikkan percakapan menanyakan alamat menggunakan kata tanya مَا، أَيْنَ، كَمْ, serta menyusun kalimat alamat sederhana berharakat dengan tepat sesuai kaidah huruf sambung Arab dalam konteks komunikasi sehari-hari yang santun.',
      tujuanPembelajaran: [
        'Murid dapat melafalkan dan menjelaskan arti delapan mufradat pokok Al-‘Unwan (عُنْوَانٌ، شَارِعٌ، رَقْمٌ، بَيْتٌ، مَدْرَسَةٌ، هَاتِفٌ، قَرِيْبٌ، بَعِيْدٌ) dengan makhraj yang tepat melalui diskusi kelompok dan latihan berulang.',
        'Murid dapat membaca, membedakan, dan menghafalkan angka Arab 1–30 beserta pasangan mufradat alamat secara tartil dan fasih (Maharah Istima’ & Kalam).',
        'Murid dapat mengidentifikasi serta menerapkan perbedaan kata ganti kepemilikan ـيْ (rumahku), ـكَ (rumahmu lk), dan ـكِ (rumahmu pr) secara akurat pada kalimat hiwar.',
        'Murid dapat membaca teks qira’ah pendek tentang alamat rumah serta merancang karya kreatif berupa kartu alamat pribadi dan poster denah rumah berharakat lengkap secara berkelompok.',
        'Murid dapat membiasakan sikap jujur saat menyebutkan alamat, bertutur kata santun saat bertanya kepada teman atau tamu, tertib, dan saling membantu dalam kerja kelompok.',
      ],
      alurTujuanPembelajaran: [
        {
          tahap: 'Tahap 1 (Pertemuan 1 — Pemahaman Konsep & Istima’)',
          deskripsi:
            'Murid mengenal lafaz dan arti delapan mufradat Al-‘Unwan serta bilangan Arab 1–15 melalui kegiatan menyimak audio pelafalan guru dan menirukan bacaan teks hiwar sederhana secara klasikal maupun berkelompok. Guru membimbing kepekaan murid membedakan bunyi huruf Hijaiyah dan panjang-pendek harakat sejak awal pertemuan.',
        },
        {
          tahap: 'Tahap 2 (Pertemuan 1 — Eksplorasi & Pelafalan Kalam)',
          deskripsi:
            'Murid berlatih melafalkan mufradat dan memperagakan dialog tanya jawab alamat secara berpasangan (Think-Pair-Share) sambil memasangkan kartu kata Arab dengan arti serta gambar denah. Murid juga menganalisis perubahan akhiran dhamir ـيْ، ـكَ، ـكِ sesuai jenis kelamin lawan bicara.',
        },
        {
          tahap: 'Tahap 3 (Pertemuan 2 — Aplikasi Qira’ah & Karya Kreatif Kitabah)',
          deskripsi:
            'Murid membaca teks qira’ah pendek tentang alamat rumah dengan harakat benar, memecahkan studi kasus denah alamat kelas secara kritis, serta membuat proyek kartu identitas alamat dan poster denah mini berharakat lengkap.',
        },
        {
          tahap: 'Tahap 4 (Pertemuan 2 — Pembiasaan & Refleksi)',
          deskripsi:
            'Murid mempresentasikan karya poster denah melalui kegiatan Gallery Walk sambil saling memberi apresiasi santun, melakukan simulasi dialog spontan menggunakan angka 1–30, dan menuntaskan evaluasi sumatif serta refleksi pembelajaran.',
        },
      ],
      pemahamanBermakna:
        'Mengenal dan menguasai ungkapan alamat serta angka 1–30 dalam bahasa Arab menumbuhkan keberanian berkomunikasi secara santun, ketelitian membaca keterangan tempat dan nomor identitas penting, kepekaan sosial saat bertamu atau membantu orang lain mencari arah, serta kecintaan terhadap bahasa Arab sebagai bahasa Al-Qur’an dan peradaban Islam.',
      pertanyaanPemantik: [
        'Mengapa kita perlu mengetahui alamat rumah lengkap beserta nomor rumah dan dapat menyampaikannya dengan jelas dalam bahasa Arab?',
        'Bagaimana cara menanyakan alamat rumah teman laki-laki dan teman perempuan dengan ungkapan bahasa Arab yang tepat, fasih, dan santun?',
        'Apa manfaat menguasai angka 1–30 dalam bahasa Arab ketika menyebutkan nomor rumah, nomor kelas, atau nomor telepon keluarga dalam situasi sehari-hari?',
      ],
      kemitraanLingkungan:
        'Murid berkolaborasi aktif dalam kelompok belajar heterogen dan berpasangan dengan sistem tutor sebaya (peer tutoring) serta melibatkan orang tua untuk mendampingi latihan menyebutkan alamat rumah dalam bahasa Arab di rumah melalui buku penghubung. Ruang kelas MI ditata bersih, bernuansa Islami, inklusif, dilengkapi pojok baca Arab dan pajangan kartu mufradat dinding agar mudah diamati murid.',
      pemanfaatanDigital:
        'Audio pelafalan native mufradat Al-‘Unwan untuk latihan Istima’, tayangan video percakapan (hiwar) anak MI yang relevan dan bebas iklan, kartu flash digital atau poster denah Canva sederhana, Buku Digital Bahasa Arab Kemenag RI, serta kuis interaktif kelas dengan pendampingan penuh guru dan rencana cadangan luring.',
    },
    pengalamanBelajar: {
      pertemuan: [
        {
          nomor: 1,
          judul: 'Mengenal Mufradat Al-‘Unwan, Angka Arab & Praktik Hiwar Dasar',
          durasi: '4 JP × 35 Menit (140 Menit)',
          tujuanKhusus:
            'Murid memahami arti delapan mufradat pokok Al-‘Unwan dan angka Arab 1–15, mampu membedakan kata ganti kepemilikan (ـيْ / ـكَ / ـكِ), serta mampu melafalkan tanya jawab alamat sederhana secara berpasangan dengan makhraj yang jelas dan sikap santun.',
          pendahuluan: [
            'Guru memasuki kelas dan mengucapkan salam.',
            'Guru menyapa peserta didik dan menanyakan kabar.',
            'Guru mengajak peserta didik berdoa sebelum pembelajaran.',
            'Guru memeriksa kehadiran dan kesiapan belajar peserta didik.',
            'Guru mengondisikan kelas agar siap mengikuti pembelajaran.',
            'Guru melakukan apersepsi dengan bertanya tentang pengalaman peserta didik dalam berkata jujur.',
            'Guru menyampaikan materi yang akan dipelajari, yaitu meneladani sifat shiddiq Rasulullah saw.',
            'Guru menyampaikan tujuan pembelajaran dan kegiatan yang akan dilaksanakan.',
          ],
          intiMemahami: [
            'Murid menyimak secara saksama (Mindful Learning) pelafalan delapan mufradat Al-‘Unwan (عُنْوَانٌ، شَارِعٌ، رَقْمٌ، بَيْتٌ، مَدْرَسَةٌ، هَاتِفٌ، قَرِيْبٌ، بَعِيْدٌ) dan angka Arab 1–15 yang dicontohkan guru dengan intonasi jelas maupun melalui pemutaran media audio pembelajaran.',
            'Murid menirukan pelafalan bersama-sama secara klasikal, per kelompok, dan berpasangan dengan teman sebangku sambil mencermati perbedaan panjang-pendek harakat (mad dan qashar) serta makharijul huruf seperti ‘ain pada عُنْوَانٌ dan qaf pada رَقْمٌ dan قَرِيْبٌ.',
            'Murid membaca teks hiwar inti pada buku ajar dan menganalisis secara kritis (Meaningful Learning) perbedaan penggunaan kata tanya مَا، أَيْنَ، كَمْ serta perubahan akhiran kata ganti kepemilikan بَيْتِيْ (rumahku), بَيْتُكَ (rumahmu laki-laki), dan بَيْتُكِ (rumahmu perempuan).',
          ],
          intiMengaplikasikan: [
            'Murid berdiskusi aktif dalam kelompok kecil heterogen (3–4 orang) untuk memasangkan kartu lafaz mufradat Arab berharakat dengan kartu arti bahasa Indonesia, angka Arab 1–15, dan gambar ilustrasi simbol alamat pada papan kerja LKPD.',
            'Murid secara berkolaborasi memecahkan studi kasus singkat tentang tamu baru yang menanyakan nomor rumah, nama jalan, serta jarak rumah dari madrasah menggunakan ungkapan قَرِيْبٌ مِنْ (dekat dari) atau بَعِيْدٌ عَنْ (jauh dari) dalam dialog tertulis.',
            'Murid berlatih tanya jawab alamat secara berpasangan (Think-Pair-Share) dengan saling menyimak bacaan pasangan dan memberi masukan pelafalan yang lembut dan santun.',
          ],
          intiRefleksi: [
            'Murid mempresentasikan hasil pemasangan kartu dan memperagakan dialog singkat tanya jawab alamat di depan kelas secara percaya diri dengan ekspresi yang ramah.',
            'Murid bersama teman memberikan apresiasi santun, menyimpulkan poin perbedaan بَيْتُكَ dan بَيْتُكِ, serta mencatat kata yang masih perlu dilatih kembali.',
          ],
          penutup: [
            'Murid bersama guru menyimpulkan kembali arti delapan mufradat Al-‘Unwan dan angka 1–15 melalui tepuk edukatif atau lagu kosakata Arab agar pembelajaran terasa menggembirakan (Joyful Learning).',
            'Murid mengisi refleksi singkat perasaan belajar hari ini dan menerima tugas pembiasaan menghafalkan alamat rumah sendiri dalam bahasa Arab bersama orang tua di rumah.',
            'Murid merapikan buku, membaca doa kafaratul majelis bersama-sama dengan khusyuk, dan menjawab salam penutup dari guru.',
          ],
        },
        {
          nomor: 2,
          judul: 'Membaca Qira’ah Al-‘Unwan & Proyek Kartu Alamat Berharakat',
          durasi: '4 JP × 35 Menit (140 Menit)',
          tujuanKhusus:
            'Murid mampu membaca teks qira’ah pendek tentang alamat dengan harakat benar, menyusun kalimat alamat berharakat sesuai kaidah penulisan huruf sambung (Kitabah), serta menghasilkan karya kreatif kartu identitas alamat dan poster mini denah.',
          pendahuluan: [
            'Guru memasuki kelas dan mengucapkan salam.',
            'Guru menyapa peserta didik dan menanyakan kabar.',
            'Guru mengajak peserta didik berdoa sebelum pembelajaran.',
            'Guru memeriksa kehadiran dan kesiapan belajar peserta didik.',
            'Guru mengondisikan kelas agar siap mengikuti pembelajaran.',
            'Guru melakukan apersepsi dengan bertanya tentang pengalaman peserta didik membaca teks alamat dan menyebutkan nomor rumah.',
            'Guru menyampaikan materi yang akan dipelajari pada pertemuan kedua, yaitu membaca qira’ah Al-‘Unwan dan menyusun proyek kartu alamat berharakat.',
            'Guru menyampaikan tujuan pembelajaran dan kegiatan yang akan dilaksanakan.',
          ],
          intiMemahami: [
            'Murid mencermati teks qira’ah sederhana tentang alamat rumah Ahmad dan Fatimah serta menggarisbawahi informasi penting berupa nama jalan, nomor rumah (angka 1–30), nomor telepon, dan keterangan jarak rumah ke madrasah.',
            'Murid mengidentifikasi pola penyusunan kalimat alamat lengkap (عُنْوَانُ بَيْتِيْ فِيْ شَارِعِ ... رَقْمُ ...) serta mencermati kaidah penyambungan huruf Hijaiyah dan peletakan harakat kasrah setelah kata depan فِيْ.',
          ],
          intiMengaplikasikan: [
            'Murid secara berkelompok merancang karya kreatif berupa kartu identitas alamat pribadi dan poster mini denah perjalanan dari rumah menuju madrasah lengkap dengan keterangan tulisan Arab berharakat yang jelas dan estetis.',
            'Murid mendemonstrasikan sikap gotong royong, menghargai pendapat anggota kelompok, membagi peran menulis, menggambar denah, dan mewarnai secara adil, serta menjaga kerapian dan kebersihan meja kerja.',
          ],
          intiRefleksi: [
            'Murid memajang dan mempresentasikan karya poster denah alamat di sudut galeri kelas melalui kegiatan Gallery Walk sambil saling memberi komentar apresiatif menggunakan bahasa yang santun.',
            'Murid menulis satu paragraf pendek (2–3 kalimat) tentang alamat rumahnya sendiri dalam bahasa Arab berharakat sebagai penguatan keterampilan Kitabah sekaligus refleksi kemandirian.',
          ],
          penutup: [
            'Murid mengerjakan soal evaluasi akhir (asesmen sumatif) yang meliputi Pilihan Ganda dan Uraian HOTS secara jujur, teliti, dan mandiri.',
            'Murid menyimak penguatan pesan moral dan tindak lanjut program pengayaan/remedial dari guru, lalu membaca hamdalah, doa penutup majelis, dan mengucap salam.',
          ],
        },
      ],
    },
    asesmenPembelajaran: {
      diagnostik:
        'Dilaksanakan pada awal pembelajaran melalui kuesioner singkat non-kognitif (kesiapan emosi, minat, dan gaya belajar visual/auditori/kinestetik) serta tes lisan/tulis diagnostik kognitif untuk memetakan kelancaran membaca huruf Arab bersambung berharakat dan penguasaan kosakata dasar sebelum pembentukan kelompok diferensiasi.',
      formatif:
        'Dilaksanakan sepanjang proses pembelajaran melalui lembar observasi sikap religius, santun berkomunikasi, kolaborasi, dan kemandirian; unjuk kerja pelafalan mufradat dan praktik hiwar berpasangan (Istima’ & Kalam); pemahaman isi bacaan qira’ah; serta penilaian proses pembuatan kartu alamat dan poster denah pada LKPD disertai umpan balik langsung.',
      sumatif:
        'Dilaksanakan pada akhir lingkup materi Pertemuan ke-2 melalui tes tertulis terstandar (5 soal Pilihan Ganda dan 3 soal Uraian HOTS berharakat) serta penilaian produk akhir penulisan kalimat alamat berharakat (Kitabah) pada kartu identitas alamat dengan acuan Kriteria Ketercapaian Tujuan Pembelajaran (KKTP ≥ 75).',
    },
    penutupModul: {
      glosarium: [
        {
          istilah: 'Al-‘Unwan (العُنْوَانُ)',
          penjelasan: 'Alamat tempat tinggal, rumah, atau lokasi madrasah.',
        },
        {
          istilah: 'Syari‘un (شَارِعٌ)',
          penjelasan: 'Jalan raya atau nama jalan pada suatu alamat.',
        },
        {
          istilah: 'Raqmun (رَقْمٌ)',
          penjelasan: 'Nomor atau angka penunjuk rumah dan telepon.',
        },
        {
          istilah: 'Baitun (بَيْتٌ)',
          penjelasan: 'Rumah atau tempat tinggal keluarga.',
        },
        {
          istilah: 'Hatifun (هَاتِفٌ)',
          penjelasan: 'Telepon atau nomor kontak yang dapat dihubungi.',
        },
        {
          istilah: 'Qaribun / Ba‘idun (قَرِيْبٌ / بَعِيْدٌ)',
          penjelasan: 'Kata sifat berlawanan yang berarti dekat (qaribun) dan jauh (ba‘idun).',
        },
        {
          istilah: 'Istima’ & Kalam',
          penjelasan: 'Keterampilan menyimak bunyi bahasa Arab (Istima’) dan keterampilan berbicara/berdialog (Kalam).',
        },
        {
          istilah: 'Qira’ah & Kitabah',
          penjelasan: 'Keterampilan membaca teks Arab berharakat (Qira’ah) dan menulis huruf sambung Arab (Kitabah).',
        },
        {
          istilah: 'Deep Learning',
          penjelasan: 'Pendekatan pembelajaran mendalam yang memadukan kesadaran penuh (mindful), kebermaknaan (meaningful), dan kegembiraan (joyful).',
        },
        {
          istilah: 'KKTP',
          penjelasan: 'Kriteria Ketercapaian Tujuan Pembelajaran sebagai tolok ukur ketuntasan kompetensi murid pada Kurikulum Merdeka.',
        },
      ],
      daftarPustaka: [
        'Kementerian Agama Republik Indonesia. (2020). Buku Siswa Bahasa Arab Kelas IV Madrasah Ibtidaiyah (MI). Jakarta: Direktorat KSKK Madrasah Direktorat Jenderal Pendidikan Islam.',
        'Kementerian Agama Republik Indonesia. (2022). Keputusan Menteri Agama (KMA) Nomor 347 Tahun 2022 tentang Pedoman Implementasi Kurikulum Merdeka pada Madrasah.',
        'Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Panduan Pembelajaran dan Asesmen Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Menengah. Jakarta: Kemendikbudristek.',
        'Munawwir, A. W. (2018). Kamus Al-Munawwir Arab–Indonesia Terlengkap. Yogyakarta: Pustaka Progressif.',
        'Hermawan, Acep. (2019). Metodologi Pembelajaran Bahasa Arab di Madrasah. Bandung: Remaja Rosdakarya.',
      ],
      catatanPengesahan:
        'Modul Ajar, LKPD terstruktur, dan sembilan perangkat lampiran asesmen, refleksi, materi, media TPACK, serta program pengayaan/remedial ini telah disusun secara komprehensif sesuai capaian pembelajaran Kurikulum Merdeka jenjang MI (KMA 347) dan disahkan untuk digunakan sebagai pedoman resmi pelaksanaan pembelajaran di kelas.',
    },
    lampiran1Diagnostik: {
      pengantar:
        'Asesmen diagnostik dilaksanakan selama 15 menit pertama pada awal pertemuan pertama sebagai langkah awal pembelajaran berdiferensiasi. Kegiatan ini bertujuan memetakan kondisi sosial-emosional murid, kecenderungan gaya belajar (visual, auditori, kinestetik), keterampilan dasar membaca huruf Hijaiyah bersambung berharakat, serta pengetahuan awal murid mengenai kosakata Al-‘Unwan dan bilangan Arab. Hasil pemetaan ini menjadi dasar utama guru dalam menyusun kelompok belajar dan menentukan tingkat pendampingan yang sesuai kebutuhan tiap individu.',
      nonKognitif: [
        'Bagaimana perasaanmu saat mengikuti pelajaran Bahasa Arab hari ini? (Sangat Senang / Tenang / Masih Ragu / Butuh Semangat)',
        'Kegiatan belajar apa yang paling kamu sukai di kelas Bahasa Arab? (Menyimak audio dialog, bernyanyi lagu mufradat, membuat kartu bergambar, atau bermain peran)',
        'Apakah kamu terbiasa membaca huruf Arab atau Iqra’/Al-Qur’an di rumah bersama orang tua atau guru mengaji setiap sore?',
        'Apakah kamu sudah menghafal alamat lengkap rumahmu (nama jalan dan nomor rumah) dalam bahasa Indonesia?',
        'Bagaimana suasana belajar kelompok yang paling membuatmu nyaman agar berani berbicara bahasa Arab di depan teman?',
        'Siapa teman di kelas yang paling nyaman diajak berpasangan untuk berlatih percakapan bahasa Arab?',
      ],
      kognitif: [
        'Pernahkah kamu mendengar kata “عُنْوَانٌ” atau “بَيْتٌ”? Jelaskan arti kedua kata tersebut menurut pemahamanmu!',
        'Bacalah lafaz Arab berikut secara perlahan: عُنْوَانُ بَيْتِيْ فِيْ شَارِعِ مَرْدِيْكَا. Huruf atau harakat mana yang menurutmu paling mudah atau sulit dibaca?',
        'Sebutkan minimal 4 angka dalam bahasa Arab yang sudah kamu hafal beserta artinya (contohnya dari angka 1 sampai 10)!',
        'Jika teman barumu pindah rumah dan kamu ingin tahu alamatnya, kalimat pertanyaan sopan apa yang sebaiknya kamu ucapkan?',
        'Bagaimana perubahan makna dan bunyi kata بَيْتٌ apabila ditambahkan huruf ya’ sukun di akhirnya menjadi بَيْتِيْ?',
        'Tuliskan kembali kata شَارِعٌ dan رَقْمٌ dengan memperhatikan huruf yang dapat disambung dan huruf yang tidak dapat disambung ke kiri!',
      ],
      tindakLanjutDiferensiasi:
        'Berdasarkan hasil pemetaan awal non-kognitif dan kognitif, guru mengelompokkan pendampingan belajar menjadi tiga kategori terarah: (1) Kelompok A — Perlu Bimbingan: murid yang belum lancar membaca huruf Arab bersambung diberikan kartu mufradat berukuran besar berharakat lengkap dengan warna pembeda, bimbingan talqin kata per kata dari guru, serta dipasangkan dengan tutor sebaya; (2) Kelompok B — Berkembang: murid yang sudah mengenal arti sebagian mufradat dilatih menyusun kalimat hiwar pendek berpasangan menggunakan pola baku dan latihan angka 1–15; (3) Kelompok C — Siap/Mahir: murid yang fasih membaca dan cepat memahami pola kalimat diberi peran menjadi pemimpin diskusi kelompok kecil, menyusun dialog alamat bervariasi menggunakan angka 11–30, serta mendampingi teman di kelompoknya.',
    },
    lampiran2ObservasiSikap: {
      pengantar:
        'Penilaian non-tes dilakukan melalui observasi langsung secara berkesinambungan terhadap sikap spiritual dan sosial murid selama seluruh rangkaian pembelajaran Bahasa Arab berlangsung—mulai dari pembiasaan doa di awal pelajaran, kesantunan saat mempraktikkan hiwar berpasangan, kerja sama dalam pembuatan poster denah alamat, hingga kejujuran menyelesaikan evaluasi. Rubrik ini selaras dengan 8 Dimensi Profil Lulusan agar pembinaan karakter murid berlangsung objektif, adil, dan terdokumentasi dengan rapi.',
      aspek: [
        {
          nama: 'Religius & Adab Berbahasa',
          indikator: 'Berdoa dengan khusyuk sebelum dan sesudah belajar, menyapa guru dan teman dengan salam santun, serta menjaga adab dalam berbahasa Arab.',
          sangatBaik: 'Selalu berdoa dengan khusyuk dan membiasakan salam serta tutur kata sangat santun tanpa perlu diingatkan.',
          baik: 'Sering berdoa dengan tertib dan bersikap sopan saat berdialog dengan guru maupun teman.',
          cukup: 'Berdoa dan bersikap sopan apabila sesekali diingatkan oleh guru atau teman.',
          bimbingan: 'Belum menunjukkan kekhusyukan berdoa dan masih perlu bimbingan adab belajar secara intensif.',
        },
        {
          nama: 'Santun Berkomunikasi (Hiwar)',
          indikator: 'Menjaga ucapan yang baik, menyimak pasangan berbicara dengan penuh empati, dan tidak menertawakan kekeliruan pelafalan teman.',
          sangatBaik: 'Aktif menyimak teman dengan penuh perhatian, mengoreksi bacaan secara lembut, dan sangat menghargai pasangan.',
          baik: 'Menjaga ucapan dengan baik, sabar menunggu giliran berdialog, dan tidak mengganggu teman.',
          cukup: 'Terkadang kurang fokus menyimak dialog teman namun segera memperbaiki sikap saat diingatkan.',
          bimbingan: 'Sering menyela atau mengganggu pasangan dialog dan memerlukan pendampingan guru.',
        },
        {
          nama: 'Kolaborasi & Kerapian Kelas',
          indikator: 'Bekerja sama aktif membuat karya poster denah alamat, berbagi peran secara adil, serta menjaga kebersihan meja dan alat belajar.',
          sangatBaik: 'Berinisiatif membagi tugas kelompok secara adil dan menjaga kebersihan meja kerja tanpa diminta.',
          baik: 'Ikut menjaga kebersihan lingkungan belajar dan menyelesaikan bagian tugas kelompoknya dengan baik.',
          cukup: 'Membersihkan meja atau berdiskusi kelompok hanya ketika diminta oleh teman atau guru.',
          bimbingan: 'Kurang peduli terhadap kerapian meja kerja dan enggan terlibat aktif dalam kerja kelompok.',
        },
        {
          nama: 'Kemandirian & Kejujuran',
          indikator: 'Menunjukkan inisiatif berlatih hafalan mufradat serta mengerjakan tugas LKPD dan asesmen sumatif secara jujur tanpa menyontek.',
          sangatBaik: 'Sangat mandiri menyelesaikan seluruh tugas menulis Arab dan hafalan secara jujur dan tepat waktu.',
          baik: 'Menyelesaikan tugas secara mandiri dan berani mempraktikkan dialog apabila ditunjuk.',
          cukup: 'Menyelesaikan sebagian tugas dan masih membutuhkan motivasi agar percaya diri tampil.',
          bimbingan: 'Belum menuntaskan tugas secara mandiri dan masih bergantung penuh pada bantuan teman.',
        },
      ],
      keteranganJurnal:
        'Guru mencatat skor 1–4 pada tiap aspek sekaligus menuliskan catatan anekdotal bagi perilaku keteladanan maupun sikap yang memerlukan pembinaan khusus. Rumus Nilai Akhir Sikap = (Jumlah Skor Perolehan ÷ 16) × 100 dengan konversi predikat: 86–100 = Sangat Baik (Membudaya), 75–85 = Baik (Mulai Berkembang), 60–74 = Cukup (Perlu Penguatan), dan < 60 = Perlu Bimbingan Intensif. Hasil catatan jurnal dibahas secara berkala bersama wali kelas dan orang tua melalui buku penghubung sebagai penguatan karakter berkelanjutan.',
    },
    lampiran3Formatif: {
      pengantar:
        'Asesmen formatif merupakan penilaian proses yang dirancang untuk memantau kemajuan penguasaan empat keterampilan berbahasa Arab murid (Maharah Istima’, Kalam, Qira’ah, dan Kitabah) selama pembelajaran topik Al-‘Unwan berlangsung. Melalui asesmen formatif ini, guru tidak hanya memberikan skor capaian, tetapi langsung menyampaikan umpan balik konstruktif secara lisan maupun tertulis agar murid segera memperbaiki ketepatan makhraj huruf, panjang-pendek harakat, penggunaan dhamir muttashil, serta kerapian penulisan huruf sambung Arab.',
      kriteria: [
        {
          nama: 'Ketepatan Pelafalan Mufradat (Istima’)',
          sangatBaik: 'Melafalkan seluruh 8 mufradat Al-‘Unwan dan angka Arab dengan makhraj, harakat, dan intonasi sangat fasih serta tepat tanpa ragu.',
          baik: 'Melafalkan 8 mufradat dengan benar, hanya terdapat 1 kekeliruan ringan panjang-pendek bacaan yang langsung diperbaiki.',
          cukup: 'Mampu melafalkan 5–6 mufradat dengan bimbingan dan contoh suara sesekali dari guru atau pasangan.',
          perluBimbingan: 'Masih kesulitan membedakan bunyi huruf Hijaiyah dan harakat; memerlukan latihan talqin bertahap.',
        },
        {
          nama: 'Kelancaran Dialog / Hiwar (Kalam)',
          sangatBaik: 'Mampu berdialog tanya jawab alamat dan nomor rumah secara spontan, lancar, santun, dan penuh percaya diri di depan kelas.',
          baik: 'Mampu berdialog berpasangan dengan runtut dan tepat penggunaan dhamir meski sesekali melihat catatan singkat.',
          cukup: 'Mampu mengucapkan kalimat tanya jawab dasar sambil membaca teks LKPD dengan jeda yang cukup panjang.',
          perluBimbingan: 'Belum lancar merangkai kalimat tanya jawab alamat dan memerlukan bimbingan langsung kalimat demi kalimat.',
        },
        {
          nama: 'Membaca Teks Alamat (Qira’ah)',
          sangatBaik: 'Membaca teks qira’ah pendek tentang alamat dengan harakat sangat tepat dan mampu menjawab seluruh informasi rinci bacaan.',
          baik: 'Membaca kalimat Arab pendek dengan benar dan dapat menjawab sebagian besar pertanyaan isi bacaan secara tepat.',
          cukup: 'Membaca dengan jeda pada beberapa huruf sambung dan masih memerlukan arahan guru pada beberapa harakat.',
          perluBimbingan: 'Masih mengeja huruf per huruf dan belum mampu menangkap makna kalimat alamat yang dibaca.',
        },
        {
          nama: 'Menulis & Karya Kartu Alamat (Kitabah)',
          sangatBaik: 'Menulis kalimat alamat berharakat sangat rapi sesuai kaidah huruf sambung serta tata letak poster denah kreatif dan informatif.',
          baik: 'Tulisan Arab rapi dan terbaca jelas, harakat lengkap, serta hiasan karya poster sesuai tema pembelajaran.',
          cukup: 'Tulisan cukup terbaca namun beberapa harakat atau penyambungan huruf masih kurang tepat dan perlu dirapikan.',
          perluBimbingan: 'Tulisan Arab belum tuntas atau bentuk huruf sambung masih terputus sehingga memerlukan contoh penulisan terbimbing.',
        },
      ],
      panduanPenskoran:
        'Setiap kriteria dinilai menggunakan skala rubrik 1 sampai 4. Perhitungan Nilai Formatif Keterampilan menggunakan rumus: Nilai Akhir = (Total Skor Perolehan 4 Kriteria ÷ 16) × 100. Konversi Predikat Keterampilan: 86–100 = Sangat Baik (Mahir / Tuntas), 75–85 = Baik (Cakap / Tuntas), 60–74 = Cukup (Layak / Remedial), dan < 60 = Perlu Bimbingan (Remedial Intensif). Murid dinyatakan tuntas pada keterampilan praktik apabila mencapai nilai minimal 75; bagi murid di bawah batas ketuntasan segera diberikan pendampingan praktik ulang pada sesi pembiasaan atau awal pertemuan berikutnya.',
    },
    lampiran4Sumatif: {
      pengantar:
        'Asesmen sumatif diselenggarakan pada bagian akhir Pertemuan ke-2 selama 35 menit untuk mengukur ketercapaian seluruh Tujuan Pembelajaran (TP) secara objektif, adil, dan menyeluruh. Soal disusun secara berjenjang mulai dari level kognitif pemahaman dasar mufradat dan angka (C1–C2), penerapan ungkapan tanya jawab dalam konteks kalimat (C3), hingga kemampuan menganalisis kaidah dhamir dan menyusun kalimat alamat berharakat secara logis (C4 / HOTS).',
      kisiKisi: [
        {
          no: 1,
          indikator: 'Menentukan arti mufradat pokok Al-‘Unwan (شَارِعٌ، عُنْوَانٌ، بَيْتٌ، رَقْمٌ) dalam konteks kalimat dengan tepat.',
          levelKognitif: 'C1 – C2 (Mengingat & Memahami)',
          bentukNomor: 'Pilihan Ganda (No. 1–2)',
        },
        {
          no: 2,
          indikator: 'Mengidentifikasi lambang dan lafaz bilangan angka Arab (1–30) dalam penyebutan nomor rumah.',
          levelKognitif: 'C2 (Memahami)',
          bentukNomor: 'Pilihan Ganda (No. 3)',
        },
        {
          no: 3,
          indikator: 'Menerapkan kata tanya (مَا / أَيْنَ / كَمْ) dan kata sifat penunjuk jarak (قَرِيْبٌ / بَعِيْدٌ) sesuai konteks.',
          levelKognitif: 'C3 (Menerapkan)',
          bentukNomor: 'Pilihan Ganda (No. 4–5)',
        },
        {
          no: 4,
          indikator: 'Menerjemahkan kalimat berita tentang alamat madrasah dari bahasa Arab ke bahasa Indonesia secara utuh.',
          levelKognitif: 'C3 (Menerapkan)',
          bentukNomor: 'Uraian Terbatas (No. 1)',
        },
        {
          no: 5,
          indikator: 'Menganalisis penggunaan dhamir muttashil (ـكَ / ـكِ) berdasarkan jenis kelamin lawan bicara serta menyusun kata acak menjadi kalimat alamat berharakat sempurna.',
          levelKognitif: 'C4 (Menganalisis / HOTS)',
          bentukNomor: 'Uraian HOTS (No. 2–3)',
        },
      ],
      pilihanGanda: [
        {
          soal: 'Arti dari mufradat شَارِعٌ (Syāri‘un) adalah ....',
          opsi: ['A. Nomor rumah', 'B. Jalan', 'C. Telepon', 'D. Madrasah'],
          kunci: 'B',
        },
        {
          soal: 'Kata bahasa Arab yang berarti "alamat" adalah ....',
          opsi: ['A. عُنْوَانٌ', 'B. بَيْتٌ', 'C. هَاتِفٌ', 'D. رَقْمٌ'],
          kunci: 'A',
        },
        {
          soal: 'Bilangan angka Arab تِسْعَةٌ (Tis‘atun) menunjukkan angka ....',
          opsi: ['A. 6', 'B. 7', 'C. 9', 'D. 10'],
          kunci: 'C',
        },
        {
          soal: 'Rumah Fatimah hanya berjarak 50 meter dari madrasah. Kalimat yang tepat untuk menggambarkan hal itu adalah ....',
          opsi: [
            'A. بَيْتُهَا بَعِيْدٌ مِنَ الْمَدْرَسَةِ',
            'B. بَيْتُهَا قَرِيْبٌ مِنَ الْمَدْرَسَةِ',
            'C. عُنْوَانُهَا كَبِيْرٌ جِدًّا',
            'D. رَقْمُ بَيْتِهَا صِفْرٌ',
          ],
          kunci: 'B',
        },
        {
          soal: 'Kata tanya yang tepat untuk melengkapi kalimat ".... عُنْوَانُ بَيْتِكَ يَا حَسَنُ؟" adalah ....',
          opsi: ['A. مَا', 'B. مَنْ', 'C. هَلْ', 'D. كَيْفَ'],
          kunci: 'A',
        },
      ],
      uraianHots: [
        {
          soal: 'Terjemahkan kalimat bahasa Arab berikut ke dalam bahasa Indonesia yang baik dan benar: عُنْوَانُ مَدْرَسَتِيْ فِيْ شَارِعِ مَرْدِيْكَا رَقْمُ سَبْعَةٍ.',
          skorMaks: 10,
          pedoman:
            'Kunci jawaban: "Alamat madrasahku di Jalan Merdeka nomor tujuh (7)." Penskoran: terjemahan tepat seluruh kata (10), kurang tepat 1 unsur seperti angka atau kepemilikan "-ku" (7), hanya mengartikan sebagian kata (4).',
        },
        {
          soal: 'Hasan ingin menanyakan nomor rumah Fatimah. Mengapa Hasan harus menggunakan kata بَيْتِكِ dan bukan بَيْتِكَ? Jelaskan alasannya lalu tuliskan contoh kalimat tanyanya secara lengkap berharakat!',
          skorMaks: 10,
          pedoman:
            'Alasan: Fatimah adalah lawan bicara perempuan tunggal (mukhathabah), sehingga memakai dhamir muttashil ـكِ (bukan ـكَ untuk laki-laki) dan huruf ت berharakat kasrah setelah kata رَقْمُ. Contoh kalimat: مَا رَقْمُ بَيْتِكِ يَا فَاطِمَةُ؟ (Skor 5 untuk alasan tepat + Skor 5 untuk kalimat berharakat lengkap).',
        },
        {
          soal: 'Susunlah kata-kata acak berikut menjadi kalimat alamat yang runtut lengkap dengan harakatnya: رَقْمُ / بَيْتِيْ / فِيْ / عُنْوَانُ / خَمْسَةٍ / شَارِعِ / أَحْمَدَ يَانِيْ.',
          skorMaks: 10,
          pedoman:
            'Susunan benar: عُنْوَانُ بَيْتِيْ فِيْ شَارِعِ أَحْمَدَ يَانِيْ رَقْمُ خَمْسَةٍ. (Skor 10 jika urutan kata dan harakat lengkap tepat; skor 6–8 jika urutan benar namun ada harakat yang terlewat).',
        },
      ],
      rumusPengolahan:
        'Skor Maksimal Pilihan Ganda = 5 soal × 10 = 50. Skor Maksimal Uraian HOTS = 3 soal × 10 = 30. Total Skor Maksimal = 80. Perhitungan Nilai Akhir Sumatif = (Total Skor Perolehan ÷ 80) × 100. Batas Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) ditetapkan pada nilai ≥ 75. Murid dengan nilai < 75 wajib mengikuti program bimbingan remedial hingga tuntas, nilai 75–79 memperoleh penguatan latihan mandiri, sedangkan murid dengan nilai ≥ 80 diarahkan mengikuti kegiatan pengayaan.',
    },
    lampiran5Refleksi: {
      pengantar:
        'Lembar refleksi dan umpan balik merupakan komponen esensial dalam pendekatan Pembelajaran Mendalam (Deep Learning) yang memadukan kesadaran belajar (Mindful), pemaknaan materi (Meaningful), dan pengalaman positif yang menggembirakan (Joyful). Melalui kegiatan refleksi tertulis dan umpan balik antarteman, murid diajak mengenali pencapaian dirinya, kesulitan yang masih dirasakan, serta sikap kolaborasinya; sementara guru memperoleh data autentik untuk menyempurnakan strategi pembelajaran pada pertemuan berikutnya.',
      refleksiMurid: [
        'Mufradat bahasa Arab tentang Al-‘Unwan mana yang paling mudah kamu ingat hari ini? Jelaskan alasanmu dan tuliskan artinya!',
        'Angka bahasa Arab dari 1 sampai berapa yang sudah berhasil kamu hafalkan dengan lancar tanpa melihat buku catatan?',
        'Kegiatan belajar apa (menyimak audio, memasangkan kartu, membuat poster denah, atau bermain peran hiwar) yang membuatmu paling bersemangat dan mudah paham?',
        'Apakah kamu sudah berani dan percaya diri menanyakan alamat temanmu dalam bahasa Arab dengan intonasi dan harakat yang tepat?',
        'Bagaimana perasaanmu bekerja sama dengan teman satu kelompok saat menyusun poster denah alamat dan berbagi tugas?',
        'Kata Arab, angka, atau aturan penulisan huruf sambung mana yang masih terasa sulit bagimu dan ingin kamu tanyakan kepada guru?',
      ],
      refleksiGuru: [
        'Apakah seluruh murid terlibat aktif dan antusias selama fase Memahami, Mengaplikasikan, dan Refleksi pada Pertemuan 1 maupun 2?',
        'Apakah alokasi waktu 2 × 140 menit sudah proporsional untuk melatih empat maharah (Istima’, Kalam, Qira’ah, Kitabah) secara merata?',
        'Media kartu mufradat, audio pelafalan, atau teks qira’ah mana yang paling efektif membantu murid memahami topik Al-‘Unwan?',
        'Apakah pembagian kelompok diferensiasi (Perlu Bimbingan, Berkembang, Siap/Mahir) berjalan efektif membantu murid sesuai kebutuhannya?',
        'Murid mana saja yang telah melampaui batas ketuntasan (KKTP ≥ 75) dan siapa yang masih memerlukan latihan talqin atau bimbingan menulis sambung?',
        'Perbaikan strategi, variasi permainan edukatif, atau penyesuaian media apa yang perlu disiapkan untuk materi Bahasa Arab bab berikutnya?',
      ],
      umpanBalikTeman: [
        'Teman pasangan/kelompok saya aktif membantu menyimak bacaan mufradat dan dialog hiwar saya dengan sabar.',
        'Teman saya berbicara dengan tutur kata yang santun dan tidak menertawakan ketika saya salah melafalkan kata Arab.',
        'Teman saya ikut berbagi tugas secara adil dan menjaga kebersihan meja saat membuat kartu serta poster denah alamat.',
        'Teman saya bersedia menjelaskan kembali cara menulis huruf Arab berharakat saat ada anggota kelompok yang kesulitan.',
        'Kami menyelesaikan seluruh aktivitas LKPD tepat waktu dengan suasana yang rukun, saling menghargai, dan menyenangkan.',
      ],
      catatanPerbaikanGuru:
        'Guru menghimpun hasil refleksi murid, umpan balik antarteman, dan evaluasi diri setiap selesai pembelajaran untuk memetakan kendala umum kelas—misalnya pelafalan huruf ‘ain dan qaf atau ketepatan penggunaan dhamir ـكَ/ـكِ. Temuan tersebut dijadikan rencana tindak lanjut langsung berupa pembiasaan pengulangan mufradat 5 menit pada awal jam pelajaran berikutnya, penyesuaian pasangan tutor sebaya, serta penguatan latihan menulis huruf sambung bagi murid yang memerlukan.',
    },
    lampiran6Materi: {
      subJudul: 'Mengenal & Mengungkapkan Alamat Rumah (Al-‘Unwan) Secara Santun & Fasih',
      dalilJudul: 'Teks Hiwar Inti (Percakapan Menanyakan & Menyebutkan Alamat)',
      dalilArab: 'مَا عُنْوَانُ بَيْتِكَ يَا أَحْمَدُ؟ عُنْوَانُ بَيْتِيْ فِيْ شَارِعِ مَرْدِيْكَا رَقْمُ خَمْسَةٍ، وَبَيْتِيْ قَرِيْبٌ مِنَ الْمَدْرَسَةِ.',
      dalilLatin:
        'Mā ‘unwānu baitika yā Aḥmad? ‘Unwānu baitī fī syāri‘i Mardīkā raqmu khamsah, wa baitī qarībun minal-madrasah.',
      dalilArti:
        '“Di mana alamat rumahmu wahai Ahmad? Alamat rumahku di Jalan Merdeka nomor lima, dan rumahku dekat dari madrasah.”',
      uraianMateri: [
        'Topik Al-‘Unwan (العُنْوَانُ) berarti alamat atau keterangan tempat tinggal. Dalam kehidupan sehari-hari, murid Madrasah Ibtidaiyah perlu mampu memperkenalkan alamat rumah, nama jalan, nomor rumah, serta lokasi madrasahnya menggunakan ungkapan bahasa Arab sederhana secara jelas, tepat, dan santun kepada guru, teman, maupun tamu.',
        'Delapan kosakata inti (mufradat) yang wajib dikuasai dan dihafalkan beserta harakatnya dalam bab ini meliputi: عُنْوَانٌ (alamat), شَارِعٌ (jalan), رَقْمٌ (nomor), بَيْتٌ (rumah), مَدْرَسَةٌ (madrasah/sekolah), هَاتِفٌ (telepon), قَرِيْبٌ (dekat), dan بَعِيْدٌ (jauh). Pengucapan huruf-hurufnya wajib memperhatikan makhraj yang jelas.',
        'Penyebutan alamat tidak dapat dipisahkan dari penguasaan bilangan angka Arab (الأَرْقَامُ). Pada jenjang Kelas 4 MI, murid menguasai angka dasar 1–10 (وَاحِدٌ، اِثْنَانِ، ثَلَاثَةٌ، أَرْبَعَةٌ، خَمْسَةٌ، سِتَّةٌ، سَبْعَةٌ، ثَمَانِيَةٌ، تِسْعَةٌ، عَشَرَةٌ) lalu mengembangkannya hingga bilangan 11–30 (seperti أَحَدَ عَشَرَ hingga ثَلَاثُوْنَ) untuk menyebutkan nomor rumah, nomor ruang kelas, serta angka satuan nomor telepon.',
        'Dalam penyusunan kalimat alamat lengkap, kata preposisi فِيْ (di) selalu membuat kata benda sesudahnya berharakat kasrah (majrur), sehingga ditulis dan dibaca فِيْ شَارِعِ ... (di Jalan ...). Setelah nama jalan, disebutkan kata رَقْمُ (nomor) diikuti lafaz bilangan dalam bahasa Arab, contohnya عُنْوَانُ بَيْتِيْ فِيْ شَارِعِ سُوْدِيْرْمَانْ رَقْمُ تِسْعَةٍ.',
        'Selain menyampaikan alamat sendiri, murid dilatih menanyakan alamat dan jarak rumah teman menggunakan kata tanya yang tepat: مَا عُنْوَانُ ...؟ untuk menanyakan alamat, مَا رَقْمُ ...؟ untuk menanyakan nomor rumah atau telepon, dan هَلْ بَيْتُكَ قَرِيْبٌ مِنَ الْمَدْرَسَةِ؟ untuk memastikan apakah rumah teman dekat atau jauh dari madrasah.',
      ],
      kaidahKunci: [
        'Kata Ganti Milik (Dhamir Muttashil): Akhiran ـيْ bermakna "milikku" (بَيْتِيْ = rumahku), akhiran ـكَ bermakna "milikmu laki-laki" (عُنْوَانُ بَيْتِكَ يَا حَسَنُ), dan akhiran ـكِ bermakna "milikmu perempuan" (عُنْوَانُ بَيْتِكِ يَا فَاطِمَةُ).',
        'Kata Tanya Alamat & Nomor: Gunakan مَا عُنْوَانُ ...؟ untuk menanyakan alamat rumah/madrasah, مَا رَقْمُ ...؟ untuk menanyakan nomor rumah atau telepon, dan أَيْنَ بَيْتُكَ؟ untuk menanyakan letak rumah secara umum.',
        'Kata Keterangan Jarak: Gunakan pasangan kata قَرِيْبٌ مِنْ (dekat dari) dan بَعِيْدٌ عَنْ (jauh dari) untuk menjelaskan jarak antara rumah dengan madrasah atau tempat umum lainnya.',
        'Hukum Bacaan Alif Lam: Pada kata الْمَدْرَسَةِ dan العُنْوَانُ berlaku hukum Alif Lam Qamariyah (huruf Lam dibaca terang/jelas dengan sukun), sedangkan pada kata الشَّارِعُ berlaku hukum Alif Lam Syamsiyah (huruf Lam melebur langsung ke huruf Syin bertasydid).',
        'Kaidah Kasrah Setelah Huruf Jar: Huruf فِيْ dan مِنْ termasuk huruf jar sehingga kata yang mengikuti sesudahnya dibaca kasrah di huruf akhirnya, misalnya فِيْ شَارِعِ dan مِنَ الْمَدْرَسَةِ.',
      ],
      implementasiSehariHari: [
        'Menghafalkan alamat lengkap rumah dan nomor telepon orang tua dalam bahasa Indonesia maupun bahasa Arab agar sigap saat keadaan darurat atau ditanya guru.',
        'Membiasakan mengucapkan salam (السَّلَامُ عَلَيْكُمْ) dengan wajah ramah ketika bertamu, memasuki kelas, atau bertemu tetangga di sekitar rumah.',
        'Menunjukkan arah jalan atau lokasi kelas kepada tamu maupun teman baru di madrasah dengan tutur kata lembut, jelas, dan penuh penghormatan.',
        'Berlatih menyapa teman sebangku menggunakan ungkapan tanya jawab bahasa Arab singkat selama 5 menit sebelum pelajaran inti dimulai.',
        'Menjaga kebersihan, kerapian, dan ketertiban lingkungan rumah (بَيْتٌ نَظِيْفٌ) serta ruang kelas madrasah sebagai cerminan akhlak mulia pelajar Muslim.',
        'Menghormati perbedaan latar belakang tempat tinggal antar-teman dan menumbuhkan sikap saling menolong antartetangga.',
      ],
      intisari:
        'Penguasaan materi “Al-‘Unwan (العُنْوَانُ — Alamat Rumahku & Angka 1–30)” bukan sekadar melatih hafalan kosakata dan bilangan Arab, melainkan membekali murid keterampilan komunikasi praktis lintas empat maharah (Istima’, Kalam, Qira’ah, Kitabah) sekaligus membudayakan adab bertutur santun, ketelitian membaca keterangan alamat, dan kejujuran dalam kehidupan sehari-hari.',
    },
    lampiran7Media: {
      pengantar:
        'Pemanfaatan media pembelajaran dalam modul ajar Bahasa Arab MI ini dirancang secara terencana berdasarkan kerangka TPACK (Technological Pedagogical Content Knowledge). Integrasi teknologi dilakukan secara proporsional agar mendukung gaya belajar visual, auditori, maupun kinestetik murid dalam kerangka Pembelajaran Mendalam (Deep Learning), namun tetap menjaga interaksi dialog tatap muka dan kebiasaan menulis huruf Arab secara manual sebagai fondasi utama di jenjang Madrasah Ibtidaiyah.',
      tabelMedia: [
        {
          nama: 'Audio Pelafalan Mufradat & Hiwar Al-‘Unwan',
          jenis: 'Media Audio Digital',
          kegunaan:
            'Memberikan contoh pelafalan makharijul huruf, panjang-pendek harakat, serta intonasi tanya jawab yang fasih untuk latihan menyimak (Istima’) secara berulang.',
          sumber: 'Rekaman Audio Guru & Perpustakaan Audio Bahasa Arab MI',
        },
        {
          nama: 'Kartu Flash Digital & Poster Denah (Canva)',
          jenis: 'Media Visual Grafis',
          kegunaan:
            'Menampilkan lafaz Arab berharakat berukuran besar, angka Arab 1–30, kode warna dhamir muttashil, serta ilustrasi denah jalan dan rumah untuk permainan tebak pasangan.',
          sumber: 'Slide Presentasi Guru & Galeri Kartu Kelas',
        },
        {
          nama: 'Buku Digital Bahasa Arab Kelas IV Kemenag RI',
          jenis: 'Aplikasi / PDF Resmi',
          kegunaan:
            'Menjadi sumber teks qira’ah dan dialog resmi Kurikulum Merdeka Madrasah (KMA 347) yang mudah ditampilkan melalui layar proyektor atau dicetak ulang oleh guru.',
          sumber: 'https://sikurma.kemenag.go.id',
        },
        {
          nama: 'Kuis Interaktif Tebak Alamat & Angka Arab',
          jenis: 'Evaluasi Gamifikasi Kelas',
          kegunaan:
            'Menyajikan latihan cepat mencocokkan mufradat, angka Arab, dan penggunaan kata tanya pada akhir pertemuan dalam suasana belajar yang ceria dan kolaboratif.',
          sumber: 'Portal Media Interaktif Terintegrasi Kelas',
        },
      ],
      skenarioTpack: [
        {
          tahap: 'Tahap 1 — Pendahuluan & Apersepsi Audiovisual (10 Menit)',
          langkah:
            'Guru menampilkan kartu visual ilustrasi jalan dan rumah melalui proyektor lalu memutar audio dialog Al-‘Unwan selama 5–7 menit. Murid diminta menutup buku sejenak untuk fokus menyimak (Istima’) bunyi lafaz Arab sebelum menirukan pelafalan bersama guru dengan intonasi yang tepat.',
        },
        {
          tahap: 'Tahap 2 — Eksplorasi Inti & Latihan Terpadu (50 Menit)',
          langkah:
            'Guru memadukan tayangan slide pola dhamir (ـيْ / ـكَ / ـكِ) dengan kartu cetak mufradat di meja kelompok serta teks buku digital Kemenag RI. Murid berpasangan mempraktikkan dialog secara lisan lalu merancang kartu identitas alamat serta poster denah mini pada lembar kerja fisik.',
        },
        {
          tahap: 'Tahap 3 — Penutup & Penguatan Gamifikasi (15 Menit)',
          langkah:
            'Guru memandu kuis tebak cepat mufradat Al-‘Unwan dan bilangan 1–30 menggunakan kartu interaktif atau permainan estafet lisan guna mengukur ketercapaian pemahaman secara cepat, menggembirakan, dan menyeluruh sebelum pemberian tugas di rumah.',
        },
      ],
      panduanAman:
        'Guru mendampingi penuh penggunaan seluruh perangkat digital di kelas sehingga tidak ada tautan bebas yang dibuka tanpa pengawasan, memastikan setiap tayangan bebas dari iklan maupun konten yang tidak sesuai usia MI, serta menjaga keseimbangan porsi tatap layar maksimal 20–30% dari total alokasi jam pelajaran. Sisa waktu belajar difokuskan pada komunikasi lisan tatap muka, gerak kolaboratif antarmurid, serta latihan menulis huruf Arab berharakat di buku dan LKPD.',
      ringkasanTeknologi: {
        pendampinganAktif:
          'Seluruh tautan materi, slide presentasi, dan audio diputar di bawah kendali langsung guru sehingga bebas iklan dan aman bagi murid MI.',
        keseimbanganLayar:
          'Durasi tatap layar dibatasi maksimal 20–30% jam pelajaran; selebihnya difokuskan pada praktik dialog lisan, permainan kartu, dan menulis Arab manual.',
        cadanganLuring:
          'Guru selalu menyiapkan paket kartu mufradat cetak, kartu angka 1–30, papan denah karton, dan LKPD fisik apabila listrik atau koneksi internet terkendala.',
      },
    },
    lampiran8Lkpd: {
      judul: 'Lembar Kerja Peserta Didik (LKPD): Al-‘Unwan (العُنْوَانُ — Alamat Rumahku)',
      pengantar:
        'Lembar Kerja Peserta Didik (LKPD) ini disusun berbasis pembelajaran aktif untuk membimbing murid Kelas 4 MI menguasai kosakata pokok Al-‘Unwan dan angka 1–30, memahami dialog tanya jawab alamat, menganalisis studi kasus kehidupan sehari-hari, serta menulis kalimat alamat berharakat dengan kaidah penyambungan huruf Arab yang benar.',
      petunjuk: [
        'Awali seluruh kegiatan belajar dengan membaca Basmalah (بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ) dan doa memohon kelancaran serta keberkahan ilmu.',
        'Tuliskan identitas nama lengkap, kelas, serta nama anggota kelompokmu pada tabel identitas LKPD dengan rapi.',
        'Bacalah setiap instruksi tugas secara teliti dan perhatikan bentuk huruf sambung serta harakat kata Arab sebelum menulis jawaban.',
        'Berdiskusilah secara santun bersama teman kelompok, saling menyimak bacaan pasangan, dan bagilah peran tugas proyek secara adil.',
        'Kerjakan soal refleksi dan penulisan alamat pribadi secara jujur, bersih, tanpa coretan berlebih, dan kumpulkan tepat waktu kepada guru.',
      ],
      aktivitas1Judul: 'Aktivitas 1: Pertemuan 1 — Mencocokkan Mufradat, Angka & Ungkapan Alamat',
      aktivitas1Instruksi:
        'Tuliskan arti bahasa Indonesia dari lima mufradat Al-‘Unwan berikut serta lengkapi contoh kalimat tanya atau jawabannya dalam bahasa Arab berharakat!',
      aktivitas1Item: [
        'عُنْوَانٌ (‘Unwānun) artinya .............................. | Contoh kalimat: مَا عُنْوَانُ ..............................',
        'شَارِعٌ (Syāri‘un) artinya .............................. | Contoh kalimat: بَيْتِيْ فِيْ شَارِعِ ..............................',
        'رَقْمٌ (Raqmun) artinya .............................. | Tuliskan angka 7 & 12 dalam bahasa Arab: .................... / ....................',
        'بَيْتٌ (Baitun) artinya .............................. | Bentuk kata "rumahku" dan "rumahmu (pr)": .................... / ....................',
        'قَرِيْبٌ / بَعِيْدٌ artinya .................... / .................... | Contoh kalimat jarak rumah: ..............................',
      ],
      aktivitas1Catatan:
        'Catatan Pengerjaan: Tuliskan seluruh jawaban dengan huruf Arab bersambung yang jelas dan harakat lengkap pada kolom jawaban yang tersedia atau buku tugas Bahasa Arab. Pastikan kamu dapat membacakan kembali seluruh jawabanmu secara lisan di hadapan pasangan!',
      aktivitas2Judul: 'Aktivitas 2: Pertemuan 2 — Studi Kasus Hiwar & Proyek Kartu Alamat',
      aktivitas2Instruksi:
        'Diskusikan permasalahan nyata berikut bersama kelompokmu secara kritis, tuliskan solusinya, lalu rancanglah poster mini denah alamat berharakat!',
      aktivitas2Kasus: [
        'Kasus 1: Teman barumu di kelas menanyakan alamat madrasah kita dalam bahasa Arab. Bagaimana bunyi pertanyaan dan jawaban lengkap menggunakan ungkapan عُنْوَانُ مَدْرَسَتِيْ?',
        'Kasus 2: Fatimah tinggal di Jalan Sudirman nomor 8, dan rumahnya dekat dari madrasah. Susunlah kalimat lengkap tentang alamat Fatimah dalam bahasa Arab berharakat!',
        'Kasus 3: Perhatikan kalimat salah berikut: "مَا عُنْوَانُ بَيْتِكَ يَا عَائِشَةُ؟". Jelaskan di mana letak kesalahannya lalu tuliskan perbaikan kalimatnya yang benar!',
        'Proyek Mini Karya Kelompok: Rancanglah 1 Kartu Identitas Alamat & Poster Denah Mini Madrasah pada kertas gambar lengkap dengan minimal 5 kata Arab berharakat, angka Arab, serta hiasan kaligrafi tepi yang rapi!',
      ],
      aktivitas2Catatan:
        'Hasil rancangan kartu alamat dan poster denah dipajang pada sesi Gallery Walk di kelas, dipresentasikan secara bergiliran, dan dinilai menggunakan rubrik ketepatan isi, kerapian tulisan, serta kolaborasi kelompok.',
      rubrikLkpd:
        'Rubrik Penilaian LKPD Terstruktur: (1) Ketepatan Isi & Kebahasaan (Bobot 40%): ketepatan arti mufradat, kesesuaian angka Arab, ketepatan analisis dhamir ـكَ/ـكِ, dan solusi kasus; (2) Kerapian & Ketepatan Harakat/Tulisan Arab (Bobot 30%): kelengkapan harakat, keterbacaan kaidah huruf sambung, dan estetika poster denah; (3) Kolaborasi & Kejujuran (Bobot 30%): kontribusi aktif seluruh anggota kelompok serta kemandirian menyelesaikan bagian individu. Nilai Akhir LKPD = Total Skor 0–100 (Batas Ketuntasan KKTP ≥ 75).',
    },
    lampiran9PengayaanRemedial: {
      pengantar:
        'Program pengayaan dan remedial merupakan layanan tindak lanjut pembelajaran berdiferensiasi setelah guru menganalisis hasil asesmen formatif empat maharah (Istima’, Kalam, Qira’ah, Kitabah), skor LKPD, dan evaluasi sumatif akhir bab. Layanan terstruktur ini menjamin murid yang belum mencapai batas ketuntasan (KKTP < 75) memperoleh pendampingan ramah dan bertahap, sementara murid yang telah melampaui ketuntasan (≥ 80) mendapatkan tantangan bermakna untuk memperdalam kemampuan berbahasa Arabnya.',
      pengayaanSasaran:
        'Murid yang telah mencapai atau melampaui Kriteria Ketercapaian Tujuan Pembelajaran (nilai akhir ≥ 80) dengan penguasaan mufradat dan harakat yang mantap.',
      pengayaanTujuan:
        'Memperluas perbendaharaan angka Arab 11–30 dan kosakata fasilitas umum di sekitar tempat tinggal, meningkatkan kelancaran dialog spontan (Kalam), serta melatih keindahan tulisan Arab (Kitabah).',
      pengayaanKegiatan: [
        'Menghafalkan dan mempraktikkan penyebutan bilangan bahasa Arab 11–30 secara lancar untuk menyebutkan nomor rumah dan deretan angka nomor telepon.',
        'Membuat buku saku mini bergambar berisi 10 kosakata tambahan lingkungan sekitar rumah (masjid, pasar, lapangan, kantor pos, apotek) lengkap dengan tulisan Arab berharakat.',
        'Bertindak sebagai tutor sebaya (peer tutor) mendampingi teman sekelompok yang masih berlatih membaca huruf sambung Arab dengan sikap sabar dan santun.',
        'Menyusun naskah dialog wawancara alamat (minimal 4 pasang tanya jawab berharakat) bersama teman menggunakan variasi kata tanya مَا، أَيْنَ، هَلْ.',
        'Menampilkan simulasi percakapan berpasangan terbaik pada kegiatan pembiasaan pagi Bahasa Arab atau majalah dinding kelas.',
      ],
      pengayaanCatatan:
        'Program pengayaan dilaksanakan melalui penugasan kreatif dan kolaboratif yang menyenangkan tanpa membebani jam belajar murid, disertai pemberian bintang prestasi dan apresiasi lisan di depan kelas.',
      remedialSasaran:
        'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran pada asesmen formatif maupun sumatif (nilai akhir < 75).',
      remedialTujuan:
        'Membantu murid menuntaskan kompetensi inti berupa ketepatan pelafalan dan penguasaan arti 8 mufradat dasar Al-‘Unwan, angka 1–15, serta penyalinan kalimat alamat pendek berharakat.',
      remedialKegiatan: [
        'Bimbingan individual atau kelompok kecil (3–5 murid) dengan metode talqin pelafalan perlahan kata demi kata disertai pengulangan langsung.',
        'Permainan kartu bergambar untuk memasangkan 8 lafaz Arab Al-‘Unwan dengan arti bahasa Indonesia dan kartu angka 1–15 secara bertahap.',
        'Latihan menebalkan dan menyalin kalimat alamat pendek menggunakan panduan huruf putus-putus berharakat yang jelas dan berukuran besar.',
        'Pendampingan mengerjakan ulang soal evaluasi inti menggunakan contoh petunjuk visual langkah demi langkah hingga murid memahami polanya.',
        'Pemberian umpan balik positif serta penguatan motivasi atas setiap kemajuan sekecil apa pun yang berhasil dicapai murid.',
      ],
      remedialCatatan:
        'Dilaksanakan pada jam bimbingan terfokus atau sesi pendampingan khusus selama 20–30 menit menggunakan strategi yang berbeda dari pembelajaran awal hingga murid mencapai kategori minimal Cakap (nilai ≥ 75).',
      prosedurKetuntasan:
        'Alur Tindak Lanjut Ketuntasan: (1) Guru mengidentifikasi murid dengan nilai < 75 pada lembar rekapitulasi dan memetakan letak kesulitannya (pelafalan, arti kosakata, atau penulisan huruf sambung); (2) Murid mengikuti bimbingan remedial maksimal 2 kali sesi sebelum menempuh penilaian ulang setara; (3) Nilai akhir hasil remedial dicatat sesuai batas tuntas KKTP (75) sebagai bentuk keadilan pembelajaran, sedangkan murid pada rentang 75–79 diberi penguatan latihan membaca mandiri; (4) Perkembangan hasil remedial dan pengayaan dikomunikasikan berkala kepada orang tua/wali murid melalui buku penghubung agar pendampingan di rumah berjalan selaras.',
    },
    daftarSiswa: [
      { no: 1, nama: '', jk: '' },
      { no: 2, nama: '', jk: '' },
      { no: 3, nama: '', jk: '' },
      { no: 4, nama: '', jk: '' },
      { no: 5, nama: '', jk: '' },
      { no: 6, nama: '', jk: '' },
      { no: 7, nama: '', jk: '' },
      { no: 8, nama: '', jk: '' },
      { no: 9, nama: '', jk: '' },
      { no: 10, nama: '', jk: '' },
    ],
  },
};
