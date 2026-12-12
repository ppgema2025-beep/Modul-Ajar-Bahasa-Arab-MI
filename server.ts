import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const moduleResponseSchema = {
  type: Type.OBJECT,
  properties: {
    identitas: {
      type: Type.OBJECT,
      properties: {
        profilPelajarPancasila: { type: Type.ARRAY, items: { type: Type.STRING } },
        profilRahmatanLilAlamin: { type: Type.ARRAY, items: { type: Type.STRING } },
        dimensiProfilLulusanDetail: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dimensi: { type: Type.STRING },
              deskripsi: { type: Type.STRING },
            },
            required: ['dimensi', 'deskripsi'],
          },
        },
        modelPembelajaran: { type: Type.STRING },
      },
      required: [
        'profilPelajarPancasila',
        'profilRahmatanLilAlamin',
        'dimensiProfilLulusanDetail',
        'modelPembelajaran',
      ],
    },
    desainPembelajaran: {
      type: Type.OBJECT,
      properties: {
        capaianPembelajaran: { type: Type.STRING },
        tujuanPembelajaran: { type: Type.ARRAY, items: { type: Type.STRING } },
        alurTujuanPembelajaran: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tahap: { type: Type.STRING },
              deskripsi: { type: Type.STRING },
            },
            required: ['tahap', 'deskripsi'],
          },
        },
        pemahamanBermakna: { type: Type.STRING },
        pertanyaanPemantik: { type: Type.ARRAY, items: { type: Type.STRING } },
        kemitraanLingkungan: { type: Type.STRING },
        pemanfaatanDigital: { type: Type.STRING },
      },
      required: [
        'capaianPembelajaran',
        'tujuanPembelajaran',
        'alurTujuanPembelajaran',
        'pemahamanBermakna',
        'pertanyaanPemantik',
        'kemitraanLingkungan',
        'pemanfaatanDigital',
      ],
    },
    pengalamanBelajar: {
      type: Type.OBJECT,
      properties: {
        pertemuan: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              judul: { type: Type.STRING },
              durasi: { type: Type.STRING },
              tujuanKhusus: { type: Type.STRING },
              pendahuluan: { type: Type.ARRAY, items: { type: Type.STRING } },
              intiMemahami: { type: Type.ARRAY, items: { type: Type.STRING } },
              intiMengaplikasikan: { type: Type.ARRAY, items: { type: Type.STRING } },
              intiRefleksi: { type: Type.ARRAY, items: { type: Type.STRING } },
              penutup: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'nomor',
              'judul',
              'durasi',
              'tujuanKhusus',
              'pendahuluan',
              'intiMemahami',
              'intiMengaplikasikan',
              'intiRefleksi',
              'penutup',
            ],
          },
        },
      },
      required: ['pertemuan'],
    },
    asesmenPembelajaran: {
      type: Type.OBJECT,
      properties: {
        diagnostik: { type: Type.STRING },
        formatif: { type: Type.STRING },
        sumatif: { type: Type.STRING },
      },
      required: ['diagnostik', 'formatif', 'sumatif'],
    },
    penutupModul: {
      type: Type.OBJECT,
      properties: {
        glosarium: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              istilah: { type: Type.STRING },
              penjelasan: { type: Type.STRING },
            },
            required: ['istilah', 'penjelasan'],
          },
        },
        daftarPustaka: { type: Type.ARRAY, items: { type: Type.STRING } },
        catatanPengesahan: { type: Type.STRING },
      },
      required: ['glosarium', 'daftarPustaka', 'catatanPengesahan'],
    },
    lampiran1Diagnostik: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        nonKognitif: { type: Type.ARRAY, items: { type: Type.STRING } },
        kognitif: { type: Type.ARRAY, items: { type: Type.STRING } },
        tindakLanjutDiferensiasi: { type: Type.STRING },
      },
      required: ['pengantar', 'nonKognitif', 'kognitif', 'tindakLanjutDiferensiasi'],
    },
    lampiran2ObservasiSikap: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        aspek: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nama: { type: Type.STRING },
              indikator: { type: Type.STRING },
              sangatBaik: { type: Type.STRING },
              baik: { type: Type.STRING },
              cukup: { type: Type.STRING },
              bimbingan: { type: Type.STRING },
            },
            required: ['nama', 'indikator', 'sangatBaik', 'baik', 'cukup', 'bimbingan'],
          },
        },
        keteranganJurnal: { type: Type.STRING },
      },
      required: ['pengantar', 'aspek', 'keteranganJurnal'],
    },
    lampiran3Formatif: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        kriteria: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nama: { type: Type.STRING },
              sangatBaik: { type: Type.STRING },
              baik: { type: Type.STRING },
              cukup: { type: Type.STRING },
              perluBimbingan: { type: Type.STRING },
            },
            required: ['nama', 'sangatBaik', 'baik', 'cukup', 'perluBimbingan'],
          },
        },
        panduanPenskoran: { type: Type.STRING },
      },
      required: ['pengantar', 'kriteria', 'panduanPenskoran'],
    },
    lampiran4Sumatif: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        kisiKisi: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              no: { type: Type.INTEGER },
              indikator: { type: Type.STRING },
              levelKognitif: { type: Type.STRING },
              bentukNomor: { type: Type.STRING },
            },
            required: ['no', 'indikator', 'levelKognitif', 'bentukNomor'],
          },
        },
        pilihanGanda: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              soal: { type: Type.STRING },
              opsi: { type: Type.ARRAY, items: { type: Type.STRING } },
              kunci: { type: Type.STRING },
            },
            required: ['soal', 'opsi', 'kunci'],
          },
        },
        uraianHots: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              soal: { type: Type.STRING },
              skorMaks: { type: Type.INTEGER },
              pedoman: { type: Type.STRING },
            },
            required: ['soal', 'skorMaks', 'pedoman'],
          },
        },
        rumusPengolahan: { type: Type.STRING },
      },
      required: ['pengantar', 'kisiKisi', 'pilihanGanda', 'uraianHots', 'rumusPengolahan'],
    },
    lampiran5Refleksi: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        refleksiMurid: { type: Type.ARRAY, items: { type: Type.STRING } },
        refleksiGuru: { type: Type.ARRAY, items: { type: Type.STRING } },
        umpanBalikTeman: { type: Type.ARRAY, items: { type: Type.STRING } },
        catatanPerbaikanGuru: { type: Type.STRING },
      },
      required: [
        'pengantar',
        'refleksiMurid',
        'refleksiGuru',
        'umpanBalikTeman',
        'catatanPerbaikanGuru',
      ],
    },
    lampiran6Materi: {
      type: Type.OBJECT,
      properties: {
        subJudul: { type: Type.STRING },
        dalilJudul: { type: Type.STRING },
        dalilArab: { type: Type.STRING },
        dalilLatin: { type: Type.STRING },
        dalilArti: { type: Type.STRING },
        uraianMateri: { type: Type.ARRAY, items: { type: Type.STRING } },
        kaidahKunci: { type: Type.ARRAY, items: { type: Type.STRING } },
        implementasiSehariHari: { type: Type.ARRAY, items: { type: Type.STRING } },
        intisari: { type: Type.STRING },
      },
      required: [
        'subJudul',
        'dalilJudul',
        'dalilArab',
        'dalilLatin',
        'dalilArti',
        'uraianMateri',
        'kaidahKunci',
        'implementasiSehariHari',
        'intisari',
      ],
    },
    lampiran7Media: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        tabelMedia: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nama: { type: Type.STRING },
              jenis: { type: Type.STRING },
              kegunaan: { type: Type.STRING },
              sumber: { type: Type.STRING },
            },
            required: ['nama', 'jenis', 'kegunaan', 'sumber'],
          },
        },
        skenarioTpack: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tahap: { type: Type.STRING },
              langkah: { type: Type.STRING },
            },
            required: ['tahap', 'langkah'],
          },
        },
        panduanAman: { type: Type.STRING },
        ringkasanTeknologi: {
          type: Type.OBJECT,
          properties: {
            pendampinganAktif: { type: Type.STRING },
            keseimbanganLayar: { type: Type.STRING },
            cadanganLuring: { type: Type.STRING },
          },
          required: ['pendampinganAktif', 'keseimbanganLayar', 'cadanganLuring'],
        },
      },
      required: ['pengantar', 'tabelMedia', 'skenarioTpack', 'panduanAman', 'ringkasanTeknologi'],
    },
    lampiran8Lkpd: {
      type: Type.OBJECT,
      properties: {
        judul: { type: Type.STRING },
        pengantar: { type: Type.STRING },
        petunjuk: { type: Type.ARRAY, items: { type: Type.STRING } },
        aktivitas1Judul: { type: Type.STRING },
        aktivitas1Instruksi: { type: Type.STRING },
        aktivitas1Item: { type: Type.ARRAY, items: { type: Type.STRING } },
        aktivitas1Catatan: { type: Type.STRING },
        aktivitas2Judul: { type: Type.STRING },
        aktivitas2Instruksi: { type: Type.STRING },
        aktivitas2Kasus: { type: Type.ARRAY, items: { type: Type.STRING } },
        aktivitas2Catatan: { type: Type.STRING },
        rubrikLkpd: { type: Type.STRING },
      },
      required: [
        'judul',
        'pengantar',
        'petunjuk',
        'aktivitas1Judul',
        'aktivitas1Instruksi',
        'aktivitas1Item',
        'aktivitas1Catatan',
        'aktivitas2Judul',
        'aktivitas2Instruksi',
        'aktivitas2Kasus',
        'aktivitas2Catatan',
        'rubrikLkpd',
      ],
    },
    lampiran9PengayaanRemedial: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        pengayaanSasaran: { type: Type.STRING },
        pengayaanTujuan: { type: Type.STRING },
        pengayaanKegiatan: { type: Type.ARRAY, items: { type: Type.STRING } },
        pengayaanCatatan: { type: Type.STRING },
        remedialSasaran: { type: Type.STRING },
        remedialTujuan: { type: Type.STRING },
        remedialKegiatan: { type: Type.ARRAY, items: { type: Type.STRING } },
        remedialCatatan: { type: Type.STRING },
        prosedurKetuntasan: { type: Type.STRING },
      },
      required: [
        'pengantar',
        'pengayaanSasaran',
        'pengayaanTujuan',
        'pengayaanKegiatan',
        'pengayaanCatatan',
        'remedialSasaran',
        'remedialTujuan',
        'remedialKegiatan',
        'remedialCatatan',
        'prosedurKetuntasan',
      ],
    },
  },
  required: [
    'identitas',
    'desainPembelajaran',
    'pengalamanBelajar',
    'asesmenPembelajaran',
    'penutupModul',
    'lampiran1Diagnostik',
    'lampiran2ObservasiSikap',
    'lampiran3Formatif',
    'lampiran4Sumatif',
    'lampiran5Refleksi',
    'lampiran6Materi',
    'lampiran7Media',
    'lampiran8Lkpd',
    'lampiran9PengayaanRemedial',
  ],
};

async function generateWithRetry(ai: GoogleGenAI, prompt: string, maxRetries = 2) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Anda adalah pakar kurikulum Bahasa Arab Madrasah Ibtidaiyah (MI) Kementerian Agama RI (KMA 347) dan penyusun Modul Ajar Pembelajaran Mendalam (Deep Learning) Kurikulum Merdeka. Susun perangkat ajar Bahasa Arab MI lengkap berbahasa Indonesia baku ramah murid MI dengan istilah "murid", mengintegrasikan 4 Maharah (Istima\', Kalam, Qira\'ah, Kitabah), mufradat dan teks hiwar/qira\'ah berbahasa Arab berharakat lengkap yang sahih, tarkib sederhana sesuai fase, 8 Dimensi Profil Lulusan, pendekatan Deep Learning (Mindful, Meaningful, Joyful), serta 9 Lampiran lengkap sesuai format resmi.',
          responseMimeType: 'application/json',
          responseSchema: moduleResponseSchema,
        },
      });
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-module', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum tersedia di server. Silakan atur kunci API Gemini pada panel Settings > Secrets.',
      });
    }

    const {
      subject = 'Bahasa Arab (MI)',
      fase = 'Fase B',
      kelas = 'Kelas 4',
      semester = 'Ganjil',
      academicYear = '2026/2027',
      topic = '',
      learningModel = 'Problem Based Learning (PBL) & Deep Learning',
      duration = '6 JP × 35 Menit = 210 Menit (Pertemuan 1, 2 & 3)',
      schoolName = 'MIS Nurul Ulum',
      pertemuanMode = '1-3',
      pertemuanNumbers,
      selectedValues = [],
      notes = '',
    } = req.body || {};

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return res.status(400).json({ error: 'Topik / Materi Pokok wajib diisi.' });
    }

    const validNumbers = Array.isArray(pertemuanNumbers)
      ? pertemuanNumbers
          .map((n) => Number(n))
          .filter((n) => n === 1 || n === 2 || n === 3)
      : [];
    const targetPertemuan =
      validNumbers.length > 0
        ? Array.from(new Set(validNumbers)).sort((a, b) => a - b)
        : [1, 2, 3];

    const pertemuanInstruction =
      targetPertemuan.length === 1
        ? `Wajib berisi TEPAT 1 objek pertemuan dengan nomor: ${targetPertemuan[0]} (Pertemuan Ke-${targetPertemuan[0]}) yang berfokus khusus pada tahapan pembelajaran Pertemuan Ke-${targetPertemuan[0]} (${
            targetPertemuan[0] === 1
              ? "fokus pengenalan mufradat berharakat, istima' & pelafalan awal"
              : targetPertemuan[0] === 2
                ? "fokus pendalaman hiwar (percakapan), qira'ah (membaca teks Arab berharakat), dan pengenalan tarkib dasar"
                : 'fokus kitabah (menulis Arab bersambung), proyek/praktik komunikatif terpadu, refleksi mendalam, dan penguatan materi'
          })`
        : `Wajib berisi TEPAT ${targetPertemuan.length} objek pertemuan berurutan dengan nomor ${targetPertemuan.join(', ')} (Pertemuan Ke-1: mufradat & istima'/kalam awal; Pertemuan Ke-2: hiwar, qira'ah & tarkib dasar; Pertemuan Ke-3: kitabah, proyek komunikatif & evaluasi)`;

    const valuesText =
      Array.isArray(selectedValues) && selectedValues.length > 0
        ? selectedValues.join(', ')
        : 'Keimanan dan Ketakwaan kepada Tuhan YME, Kewargaan, Penalaran Kritis, Kreativitas, Kolaborasi, Kemandirian, Kesehatan, Komunikasi';

    const prompt = `
Susun paket lengkap MODUL AJAR PEMBELAJARAN (DEEP LEARNING) MATA PELAJARAN BAHASA ARAB JENJANG MI Kurikulum Merdeka beserta 9 LAMPIRAN LENGKAP sesuai format resmi madrasah:
- Mata Pelajaran: ${subject}
- Satuan Pendidikan / Madrasah: ${schoolName}
- Fase & Kelas: ${fase} (${kelas})
- Semester & Tahun Pelajaran: ${semester} (${academicYear})
- Materi Pelajaran / Topik Bahasa Arab: ${topic.trim()}
- Model Pembelajaran: ${learningModel}
- Fokus Pertemuan (${String(pertemuanMode)}): Pertemuan Ke-${targetPertemuan.join(', Ke-')}
- Alokasi Waktu: ${duration}
- Dimensi Profil Lulusan: ${valuesText}
- Catatan Khusus: ${notes || 'Integrasikan 4 Maharah Bahasa Arab (Istima\', Kalam, Qira\'ah, Kitabah), pembelajaran mendalam (Mindful, Meaningful, Joyful), mufradat, hiwar, dan tarkib dasar berharakat lengkap.'}

Ketentuan Struktur & Kedalaman Penjelasan Wajib (agar setiap halaman modul dan setiap lampiran padat, rinci, dan penuh 1 halaman penuh A4):
1. Bagian A (Identitas Modul Ajar) & Bagian B (Dimensi Profil Lulusan): Isi dimensiProfilLulusanDetail untuk semua dimensi yang dipilih dengan deskripsi operasional 2–3 kalimat konkret perilaku murid MI.
2. Bagian C (Desain Pembelajaran):
   - capaianPembelajaran (CP) lengkap 1 paragraf padat (4–5 kalimat utuh mencakup keempat maharah Bahasa Arab dan penerapannya).
   - 5 tujuanPembelajaran (TP) operasional dan terukur (masing-masing 1–2 kalimat lengkap memuat materi Arab berharakat, aktivitas, dan target penguasaan).
   - 4 tahap alurTujuanPembelajaran (ATP) yang selaras dari Pertemuan 1, Pertemuan 2, hingga Pertemuan 3 dengan uraian lengkap (masing-masing 2–3 kalimat rinci).
   - pemahamanBermakna (3–4 kalimat mendalam), 3 pertanyaanPemantik, kemitraanLingkungan (3–4 kalimat), & pemanfaatanDigital (3 kalimat).
3. Bagian D (Pengalaman Belajar — Pertemuan Ke-${targetPertemuan.join(', Ke-')}): ${pertemuanInstruction}. Setiap objek pertemuan wajib memuat nomor, judul, durasi, tujuanKhusus (2 kalimat), pendahuluan (wajib 8 langkah berurutan: 1. Guru memasuki kelas dan mengucapkan salam; 2. Guru menyapa peserta didik dan menanyakan kabar; 3. Guru mengajak peserta didik berdoa sebelum pembelajaran; 4. Guru memeriksa kehadiran dan kesiapan belajar peserta didik; 5. Guru mengondisikan kelas agar siap mengikuti pembelajaran; 6. Guru melakukan apersepsi yang relevan dengan topik; 7. Guru menyampaikan materi yang akan dipelajari; 8. Guru menyampaikan tujuan pembelajaran dan kegiatan yang akan dilaksanakan), intiMemahami (Mindful & Meaningful, 3 langkah rinci masing-masing 2 kalimat), intiMengaplikasikan (Deep & Differentiated, 3 langkah rinci masing-masing 2 kalimat), intiRefleksi (Joyful Learning, 2–3 langkah rinci), penutup (3 langkah rinci).
4. Bagian E (Asesmen Pembelajaran): Jelaskan diagnostik, formatif, dan sumatif masing-masing dalam 3–4 kalimat lengkap (teknik, instrumen, waktu, dan tindak lanjut).
5. Bagian F (Penutup Modul): glosarium (10 istilah lengkap termasuk kata Arab/kunci berharakat dengan penjelasan 1–2 kalimat utuh), daftarPustaka (5 rujukan resmi Kemenag/Kemendikbud/KMA 347), dan catatanPengesahan diisi string kosong "" (jangan menuliskan nama/NIP/titik-titik tanda tangan karena blok pengesahan resmi sudah dirender otomatis).
6. LAMPIRAN 1 (Asesmen Diagnostik): pengantar mendalam (4–5 kalimat), 6 pertanyaan nonKognitif, 6 pertanyaan kognitif (sertakan lafaz Arab berharakat), dan tindakLanjutDiferensiasi yang rinci untuk Kelompok A, B, dan C (5–6 kalimat).
7. LAMPIRAN 2 (Penilaian Non-Tes Observasi Sikap & Karakter): pengantar (4 kalimat), 4 aspek sikap lengkap (nama, indikator rinci, sangatBaik, baik, cukup, bimbingan), dan keteranganJurnal sangat lengkap termasuk rumus (Jumlah Skor ÷ 16 × 100), kategori predikat, serta koordinasi wali murid (4–5 kalimat).
8. LAMPIRAN 3 (Asesmen Formatif & Rubrik Praktik/Membaca): pengantar (4 kalimat), 4 kriteria penilaian mendalam dan panduanPenskoran lengkap berisi rumus (Total Skor ÷ 16 × 100), batas KKTP 75, dan langkah umpan balik langsung (4–5 kalimat).
9. LAMPIRAN 4 (Asesmen Sumatif): pengantar (4 kalimat), 5 baris kisiKisi (C1–C4 HOTS), 5 soal pilihanGanda (4 opsi A–D + kunci huruf misalnya "B"), 3 soal uraianHots (skorMaks: 10 + pedoman penskoran rinci per poin), dan rumusPengolahan lengkap KKTP ≥ 75 (4–5 kalimat).
10. LAMPIRAN 5 (Lembar Refleksi & Umpan Balik): pengantar mendalam (4–5 kalimat), 6 refleksiMurid, 6 refleksiGuru, 5 pernyataan umpanBalikTeman, dan catatanPerbaikanGuru komprehensif (5 kalimat).
11. LAMPIRAN 6 (Materi Pembelajaran Lengkap, Dalil/Hiwar, Tajwid/Tarkib & Implementasi): dalilArab berharakat lengkap, dalilLatin, dalilArti, uraianMateri (5 paragraf mendalam masing-masing 3–4 kalimat), 5 kaidahKunci (tajwid/tarkib/konsep berharakat), 6 implementasiSehariHari, dan intisari (3–4 kalimat).
12. LAMPIRAN 7 (Media Pembelajaran Digital & Tautan Relevan): pengantar (4 kalimat), 4 baris tabelMedia (nama, jenis, kegunaan 2 kalimat, sumber), 3 tahap skenarioTpack (masing-masing 3 kalimat rinci durasi & langkah guru-murid), panduanAman (4–5 kalimat), dan ringkasanTeknologi (masing-masing 2 kalimat).
13. LAMPIRAN 8 (LKPD Terstruktur & Rubrik): pengantar (3–4 kalimat), petunjuk (5 poin rinci), aktivitas1Item (5 item latihan mencocokkan/menulis Arab berharakat dengan titik-titik jawaban) + aktivitas1Catatan (2–3 kalimat), aktivitas2Kasus (3 studi kasus rinci + 1 proyek mini) + aktivitas2Catatan (2–3 kalimat), dan rubrikLkpd sangat rinci (40% Ketepatan, 30% Kerapian, 30% Kolaborasi, 4–5 kalimat).
14. LAMPIRAN 9 (Program Pengayaan & Remedial Berkelanjutan): pengantar (4 kalimat), pengayaanSasaran, pengayaanTujuan, 5 pengayaanKegiatan rinci, pengayaanCatatan; remedialSasaran, remedialTujuan, 5 remedialKegiatan rinci, remedialCatatan; dan prosedurKetuntasan komprehensif (4 langkah rinci termasuk komunikasi wali murid).
`.trim();

    try {
      const response = await generateWithRetry(ai, prompt);
      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Respons model kosong. Silakan coba lagi.' });
      }
      const parsed = JSON.parse(rawText);
      if (
        parsed?.pengalamanBelajar &&
        Array.isArray(parsed.pengalamanBelajar.pertemuan)
      ) {
        parsed.pengalamanBelajar.pertemuan = parsed.pengalamanBelajar.pertemuan
          .slice(0, targetPertemuan.length)
          .map((item: Record<string, unknown>, idx: number) => ({
            ...item,
            nomor: targetPertemuan[idx] ?? idx + 1,
          }));
      }
      return res.json({ data: parsed });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Gagal menghasilkan Modul Ajar.';
      console.error('Gemini module generation error:', message);
      return res.status(500).json({
        error: `Gagal menghasilkan Modul Ajar dengan Gemini: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
