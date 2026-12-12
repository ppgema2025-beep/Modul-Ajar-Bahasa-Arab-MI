import { SAMPLE_MODULE } from '../data/sampleModule';
import type { SavedModuleRecord, SignatureAssetsState, TeacherProfile } from '../types';
import { compositeKepsekStampForWord } from './imageProcessing';

const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s،؛؟\-/]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*[؟،؛]?)/g;

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeRichHtml(text: string): string {
  return escapeHtml(text).replace(
    ARABIC_RUN_RE,
    '<span dir="rtl" lang="ar" style="font-family:\'Traditional Arabic\',\'Amiri\',serif;font-size:14pt;unicode-bidi:isolate;">$1</span>'
  );
}

export async function exportModuleToWord(
  record: SavedModuleRecord,
  profile: TeacherProfile,
  assets: SignatureAssetsState,
  studentScores: Record<number, number> = {}
) {
  const fallback = SAMPLE_MODULE.modulData;
  const raw = record.modulData;
  const m = {
    identitas: raw.identitas || fallback.identitas,
    desainPembelajaran: raw.desainPembelajaran || fallback.desainPembelajaran,
    pengalamanBelajar: raw.pengalamanBelajar || fallback.pengalamanBelajar,
    asesmenPembelajaran: raw.asesmenPembelajaran || fallback.asesmenPembelajaran,
    penutupModul: raw.penutupModul || fallback.penutupModul,
    lampiran1Diagnostik: raw.lampiran1Diagnostik || fallback.lampiran1Diagnostik,
    lampiran2ObservasiSikap: raw.lampiran2ObservasiSikap || fallback.lampiran2ObservasiSikap,
    lampiran3Formatif: raw.lampiran3Formatif || fallback.lampiran3Formatif,
    lampiran4Sumatif: raw.lampiran4Sumatif || fallback.lampiran4Sumatif,
    lampiran5Refleksi: raw.lampiran5Refleksi || fallback.lampiran5Refleksi,
    lampiran6Materi: raw.lampiran6Materi || fallback.lampiran6Materi,
    lampiran7Media: raw.lampiran7Media || fallback.lampiran7Media,
    lampiran8Lkpd: raw.lampiran8Lkpd || fallback.lampiran8Lkpd,
    lampiran9PengayaanRemedial:
      raw.lampiran9PengayaanRemedial || fallback.lampiran9PengayaanRemedial,
    daftarSiswa:
      raw.daftarSiswa && raw.daftarSiswa.length > 0
        ? raw.daftarSiswa
        : fallback.daftarSiswa || [],
  };

  const kepsekComposite = await compositeKepsekStampForWord(
    assets.kepsekDataUrl,
    assets.kepsekPos,
    assets.stempelDataUrl,
    assets.stempelPos,
    { role: 'kepsek' }
  );
  const guruComposite = await compositeKepsekStampForWord(
    assets.guruDataUrl,
    assets.guruPos,
    '',
    assets.stempelPos,
    { role: 'guru' }
  );

  const kepsekBlock = kepsekComposite
    ? `<img src="${kepsekComposite.dataUrl}" width="${kepsekComposite.width}" height="${kepsekComposite.height}" alt="TTD & Stempel Kepala Madrasah" style="display:block;margin:0;" />`
    : '<div style="height:76px;"></div>';
  const guruBlock = guruComposite
    ? `<img src="${guruComposite.dataUrl}" width="${guruComposite.width}" height="${guruComposite.height}" alt="TTD Guru Mapel" style="display:block;margin:0;" />`
    : '<div style="height:76px;"></div>';

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const semesterDisplay =
    record.semester === 'Ganjil' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';

  const dimensiDetails =
    m.identitas.dimensiProfilLulusanDetail &&
    m.identitas.dimensiProfilLulusanDetail.length > 0
      ? m.identitas.dimensiProfilLulusanDetail
      : (m.identitas.profilPelajarPancasila || []).map((d) => ({
          dimensi: d,
          deskripsi: `Murid mengembangkan dimensi ${d} dalam pembelajaran ${record.subject}.`,
        }));

  const getKetTuntas = (score?: number) => {
    if (score === undefined) return '';
    if (score >= 86) return 'Sangat Baik (Tuntas)';
    if (score >= 75) return 'Baik (Tuntas)';
    if (score >= 60) return 'Cukup (Remedial)';
    return 'Perlu Bimbingan (Remedial)';
  };

  const formatNip = (raw?: string, fallback?: string) => {
    const val = (raw ?? fallback ?? '-').trim();
    if (!val || val === '-') return 'NIP. -';
    return /^nip\b/i.test(val) ? val : `NIP. ${val}`;
  };

  const signatureTable = `
    <table style="width:100%;border-collapse:collapse;margin-top:12px;border:none;table-layout:fixed;">
      <tr>
        <td style="width:6%;border:none;padding:0;"></td>
        <td style="width:42%;text-align:left;vertical-align:top;border:none;padding:4px 0;">
          <p style="margin:0;text-align:left;line-height:1.5;">Mengetahui,<br/>Kepala ${escapeHtml(profile.schoolName || record.schoolName)}</p>
          <div style="margin:4px 0;">${kepsekBlock}</div>
          <p style="margin:0;text-align:left;font-weight:bold;text-decoration:underline;line-height:1.4;">${escapeHtml(profile.principalName || 'Kepala Madrasah')}</p>
          <p style="margin:2px 0 0 0;text-align:left;font-size:10.5pt;">${escapeHtml(formatNip(profile.principalNip, '-'))}</p>
        </td>
        <td style="width:10%;border:none;padding:0;"></td>
        <td style="width:42%;text-align:left;vertical-align:top;border:none;padding:4px 0;">
          <p style="margin:0;text-align:left;line-height:1.5;">${escapeHtml(profile.city || 'Indonesia')}, ${escapeHtml(todayStr)}<br/>Guru ${escapeHtml(record.subject)}</p>
          <div style="margin:4px 0;">${guruBlock}</div>
          <p style="margin:0;text-align:left;font-weight:bold;text-decoration:underline;line-height:1.4;">${escapeHtml(profile.displayName || record.authorName)}</p>
          <p style="margin:2px 0 0 0;text-align:left;font-size:10.5pt;">${escapeHtml(formatNip(profile.nip, '-'))}</p>
        </td>
      </tr>
    </table>
  `;

  const html = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head>
  <meta charset="utf-8" />
  <title>Modul Ajar Deep Learning - ${escapeHtml(record.topic)}</title>
  <style>
    body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.45; color: #111827; }
    p, li, .note-green, .note-gold { text-align: justify; }
    .doc-header { text-align: center; padding-bottom: 4px; margin-bottom: 12px; }
    .doc-header h1 { font-size: 13pt; margin: 0; font-weight: bold; text-align: center; }
    .doc-header .sub { font-size: 11.5pt; color: #0B5D44; font-weight: bold; margin: 3px 0; text-align: center; }
    .doc-header .meta { font-size: 10pt; margin: 0; text-align: center; }
    h2.sec { font-size: 11.5pt; font-weight: bold; background-color: #E6F4EC; border-bottom: 2px solid #0B5D44; padding: 5px 8px; margin-top: 16px; margin-bottom: 8px; text-align: left; }
    h2.lkpd { font-size: 11.5pt; font-weight: bold; background-color: #FEF9E7; border-bottom: 2px solid #D4AC0D; padding: 5px 8px; margin-top: 16px; margin-bottom: 8px; text-align: left; }
    .pertemuan-box { border: 1.5px solid #0B5D44; padding: 10px; margin-bottom: 14px; }
    .pertemuan-title { color: #0B5D44; font-weight: bold; margin: 0 0 4px 0; text-align: left; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0; }
    th, td { border: 1px solid #64748b; padding: 5px 7px; vertical-align: top; font-size: 10.5pt; }
    th { background-color: #f8fafc; font-weight: bold; text-align: left; }
    td { text-align: justify; }
    .arab { font-family: 'Traditional Arabic', 'Amiri', serif; font-size: 18pt; direction: rtl; text-align: right; line-height: 2; }
    .note-green { border: 1px solid #0B5D44; background-color: #F1FAF5; padding: 8px; margin-top: 8px; }
    .note-gold { border: 1px solid #D4AC0D; background-color: #FEF9E7; padding: 8px; margin-top: 8px; }
    .page-break { page-break-before: always; }
  </style>
</head>
<body>
  <div class="doc-header">
    <h1>MODUL AJAR PEMBELAJARAN (DEEP LEARNING)</h1>
  </div>

  <h2 class="sec">A. IDENTITAS MODUL AJAR</h2>
  <table style="width:100%;border-collapse:collapse;border:none;margin:4px 0 10px 0;">
    ${[
      { label: 'Satuan Pendidikan', value: escapeHtml(profile.schoolName || record.schoolName) },
      { label: 'Mata Pelajaran', value: escapeHtml(record.subject) },
      { label: 'Kelas', value: escapeHtml(record.kelas) },
      { label: 'Fase', value: escapeHtml(record.fase) },
      { label: 'Semester', value: escapeHtml(semesterDisplay) },
      {
        label: 'Materi Pelajaran / Topik',
        value: `<strong>${escapeRichHtml(record.topic)}</strong>`,
      },
      { label: 'Tahun Pelajaran', value: escapeHtml(record.academicYear) },
      { label: 'Alokasi Waktu', value: escapeHtml(record.duration) },
      { label: 'Model Pembelajaran', value: escapeHtml(m.identitas.modelPembelajaran) },
      { label: 'Guru Pengampu', value: escapeHtml(profile.displayName || record.authorName) },
      {
        label: 'NIP Guru Pengampu',
        value: escapeHtml(
          profile.nip
            ? /^nip\b/i.test(profile.nip.trim())
              ? profile.nip.trim()
              : `NIP. ${profile.nip.trim()}`
            : '-'
        ),
      },
    ]
      .map(
        (item) => `
      <tr>
        <th style="width:33%;border:none;background:transparent;padding:3px 6px 3px 0;text-align:left;font-weight:bold;color:#111827;vertical-align:top;">${item.label}</th>
        <td style="width:14px;border:none;background:transparent;padding:3px 4px;text-align:center;color:#111827;vertical-align:top;">:</td>
        <td style="border:none;background:transparent;padding:3px 0 3px 4px;text-align:left;color:#111827;vertical-align:top;">${item.value}</td>
      </tr>`
      )
      .join('')}
  </table>
  <h2 class="sec">B. DIMENSI PROFIL LULUSAN</h2>
  <table style="border-collapse:separate;border-spacing:6px;border:none;margin:0 -6px 10px -6px;">
    ${Array.from({ length: Math.ceil(dimensiDetails.length / 2) })
      .map((_, rowIdx) => {
        const left = dimensiDetails[rowIdx * 2];
        const right = dimensiDetails[rowIdx * 2 + 1];
        return `<tr>
          <td style="width:50%;border:1px solid #94a3b8;padding:0;background:#ffffff;vertical-align:top;">
            <div style="font-weight:bold;color:#0B5D44;background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:4px 8px;text-align:left;">${escapeHtml(left.dimensi)}</div>
            <div style="font-size:9.5pt;padding:6px 8px;text-align:justify;">${escapeHtml(left.deskripsi)}</div>
          </td>
          ${
            right
              ? `<td style="width:50%;border:1px solid #94a3b8;padding:0;background:#ffffff;vertical-align:top;">
                  <div style="font-weight:bold;color:#0B5D44;background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:4px 8px;text-align:left;">${escapeHtml(right.dimensi)}</div>
                  <div style="font-size:9.5pt;padding:6px 8px;text-align:justify;">${escapeHtml(right.deskripsi)}</div>
                </td>`
              : '<td style="border:none;"></td>'
          }
        </tr>`;
      })
      .join('')}
  </table>

  <h2 class="sec">C. DESAIN PEMBELAJARAN</h2>
  <table>
    <tr><th style="width:32%;">1. Capaian Pembelajaran (CP)</th><td>${escapeHtml(m.desainPembelajaran.capaianPembelajaran)}</td></tr>
    <tr><th>2. Tujuan Pembelajaran (TP)</th><td><ol>${m.desainPembelajaran.tujuanPembelajaran.map((tp) => `<li>${escapeHtml(tp)}</li>`).join('')}</ol></td></tr>
    <tr><th>3. Alur Tujuan Pembelajaran (ATP)</th><td>${m.desainPembelajaran.alurTujuanPembelajaran.map((a) => `<p style="margin:0 0 4px 0;"><strong>${escapeHtml(a.tahap)}:</strong> ${escapeHtml(a.deskripsi)}</p>`).join('')}</td></tr>
    <tr><th>4. Pemahaman Bermakna</th><td>${escapeHtml(m.desainPembelajaran.pemahamanBermakna)}</td></tr>
    <tr><th>5. Pertanyaan Pemantik</th><td><ol>${m.desainPembelajaran.pertanyaanPemantik.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol></td></tr>
    <tr><th>6. Kemitraan &amp; Lingkungan</th><td>${escapeHtml(m.desainPembelajaran.kemitraanLingkungan)}</td></tr>
    <tr><th>7. Pemanfaatan Digital</th><td>${escapeHtml(m.desainPembelajaran.pemanfaatanDigital)}</td></tr>
  </table>

  <h2 class="sec">D. PENGALAMAN BELAJAR (${
    m.pengalamanBelajar.pertemuan.length === 1
      ? `PERTEMUAN KE-${m.pengalamanBelajar.pertemuan[0].nomor}`
      : `${m.pengalamanBelajar.pertemuan.length}x PERTEMUAN`
  })</h2>
  ${m.pengalamanBelajar.pertemuan
    .map(
      (pt) => `
    <div class="pertemuan-box">
      <p class="pertemuan-title">Pertemuan Ke-${pt.nomor}: ${escapeHtml(pt.judul)} (${escapeHtml(pt.durasi)})</p>
      <p style="margin:0 0 6px 0;"><strong>Tujuan Khusus:</strong> ${escapeHtml(pt.tujuanKhusus)}</p>
      <table>
        <tr><th style="width:26%;">1. Pendahuluan</th><td><ol>${pt.pendahuluan.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol></td></tr>
        <tr>
          <th>2. Kegiatan Inti (Deep Learning)</th>
          <td>
            <p style="margin:0 0 3px 0;"><strong>a. Memahami (Mindful &amp; Meaningful)</strong></p>
            <ol>${pt.intiMemahami.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
            <p style="margin:6px 0 3px 0;"><strong>b. Mengaplikasikan (Deep &amp; Differentiated)</strong></p>
            <ol>${pt.intiMengaplikasikan.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
            <p style="margin:6px 0 3px 0;"><strong>c. Refleksi (Joyful Learning)</strong></p>
            <ol>${pt.intiRefleksi.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
          </td>
        </tr>
        <tr><th>3. Penutup</th><td><ol>${pt.penutup.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol></td></tr>
      </table>
    </div>
  `
    )
    .join('')}

  <h2 class="sec">E. ASESMEN PEMBELAJARAN</h2>
  <table>
    <tr><th style="width:32%;">1. Asesmen Diagnostik</th><td>${escapeHtml(m.asesmenPembelajaran.diagnostik)}</td></tr>
    <tr><th>2. Asesmen Formatif</th><td>${escapeHtml(m.asesmenPembelajaran.formatif)}</td></tr>
    <tr><th>3. Asesmen Sumatif</th><td>${escapeHtml(m.asesmenPembelajaran.sumatif)}</td></tr>
  </table>

  <h2 class="sec">F. GLOSARIUM, DAFTAR PUSTAKA &amp; PENGESAHAN</h2>
  <table>
    <tr><th style="width:32%;">Istilah</th><th>Penjelasan Lengkap</th></tr>
    ${m.penutupModul.glosarium.map((g) => `<tr><td><strong>${escapeHtml(g.istilah)}</strong></td><td>${escapeHtml(g.penjelasan)}</td></tr>`).join('')}
  </table>
  <p><strong>Daftar Pustaka:</strong></p>
  <ol>${m.penutupModul.daftarPustaka.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ol>
  ${signatureTable}

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 1. INSTRUMEN ASESMEN DIAGNOSTIK (AWAL PEMBELAJARAN)</h2>
  <p>${escapeHtml(m.lampiran1Diagnostik.pengantar)}</p>
  <p><strong>A. Daftar Pertanyaan Diagnostik Non-Kognitif:</strong></p>
  <ol>${m.lampiran1Diagnostik.nonKognitif.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
  <p><strong>B. Daftar Pertanyaan Diagnostik Kognitif:</strong></p>
  <ol>${m.lampiran1Diagnostik.kognitif.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
  <p><strong>C. Format Pemetaan Kesiapan Belajar Murid:</strong></p>
  <table>
    <tr><th style="width:36px;">No</th><th>Nama Murid</th><th>Gaya Belajar / Minat</th><th>Pemahaman Awal</th><th>Kelompok (A / B / C)</th></tr>
    ${m.daftarSiswa.map((s) => `<tr><td>${s.no}</td><td>${escapeHtml(s.nama)}</td><td></td><td></td><td></td></tr>`).join('')}
  </table>
  <div class="note-green"><strong>D. Tindak Lanjut Hasil Pemetaan &amp; Diferensiasi Guru:</strong> ${escapeHtml(m.lampiran1Diagnostik.tindakLanjutDiferensiasi)}</div>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 2. PENILAIAN NON-TES (OBSERVASI SIKAP &amp; KARAKTER)</h2>
  <p>${escapeHtml(m.lampiran2ObservasiSikap.pengantar)}</p>
  <table>
    <tr><th>Aspek Sikap</th><th>Indikator</th><th>Sangat Baik (4)</th><th>Baik (3)</th><th>Cukup (2)</th><th>Bimbingan (1)</th></tr>
    ${m.lampiran2ObservasiSikap.aspek.map((a) => `<tr><td><strong>${escapeHtml(a.nama)}</strong></td><td>${escapeHtml(a.indikator)}</td><td>${escapeHtml(a.sangatBaik)}</td><td>${escapeHtml(a.baik)}</td><td>${escapeHtml(a.cukup)}</td><td>${escapeHtml(a.bimbingan)}</td></tr>`).join('')}
  </table>
  <p><strong>Lembar Pencatatan Observasi Sikap Murid:</strong></p>
  <table>
    <tr><th style="width:36px;">No</th><th>Nama Murid</th><th>Aspek 1</th><th>Aspek 2</th><th>Aspek 3</th><th>Aspek 4</th><th>Nilai</th><th>Catatan Pembinaan</th></tr>
    ${m.daftarSiswa.map((s) => `<tr><td>${s.no}</td><td>${escapeHtml(s.nama)}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
  </table>
  <div class="note-green"><strong>Keterangan Jurnal Guru &amp; Predikat Sikap:</strong> ${escapeHtml(m.lampiran2ObservasiSikap.keteranganJurnal)}</div>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 3. ASESMEN FORMATIF &amp; RUBRIK PRAKTIK / MEMBACA</h2>
  <p>${escapeHtml(m.lampiran3Formatif.pengantar)}</p>
  <table>
    <tr><th>Kriteria Penilaian</th><th>Sangat Baik (4)</th><th>Baik (3)</th><th>Cukup (2)</th><th>Perlu Bimbingan (1)</th></tr>
    ${m.lampiran3Formatif.kriteria.map((k) => `<tr><td><strong>${escapeHtml(k.nama)}</strong></td><td>${escapeHtml(k.sangatBaik)}</td><td>${escapeHtml(k.baik)}</td><td>${escapeHtml(k.cukup)}</td><td>${escapeHtml(k.perluBimbingan)}</td></tr>`).join('')}
  </table>
  <p><strong>Daftar Cek Kemajuan Praktik &amp; Hafalan Murid:</strong></p>
  <table>
    <tr><th style="width:36px;">No</th><th>Nama Murid</th><th>K1</th><th>K2</th><th>K3</th><th>K4</th><th>Nilai Akhir</th><th>Ket. Tuntas</th></tr>
    ${m.daftarSiswa
      .map((s) => {
        const sc = studentScores[s.no];
        return `<tr><td>${s.no}</td><td>${escapeHtml(s.nama)}</td><td></td><td></td><td></td><td></td><td>${sc !== undefined ? sc : ''}</td><td>${escapeHtml(getKetTuntas(sc))}</td></tr>`;
      })
      .join('')}
  </table>
  <div class="note-green"><strong>Panduan Penskoran Formatif &amp; Umpan Balik:</strong> ${escapeHtml(m.lampiran3Formatif.panduanPenskoran)}</div>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 4. ASESMEN SUMATIF (KISI-KISI, SOAL &amp; PENSKORAN)</h2>
  <p>${escapeHtml(m.lampiran4Sumatif.pengantar)}</p>
  <table>
    <tr><th style="width:36px;">No</th><th>Indikator Soal</th><th>Level Kognitif</th><th>Bentuk &amp; Nomor Soal</th></tr>
    ${m.lampiran4Sumatif.kisiKisi.map((k) => `<tr><td>${k.no}</td><td>${escapeRichHtml(k.indikator)}</td><td>${escapeHtml(k.levelKognitif)}</td><td>${escapeHtml(k.bentukNomor)}</td></tr>`).join('')}
  </table>
  <p><strong>A. Soal Pilihan Ganda &amp; Kunci Jawaban:</strong></p>
  <ol>${m.lampiran4Sumatif.pilihanGanda.map((pg) => `<li><strong>${escapeRichHtml(pg.soal)}</strong><br/>${pg.opsi.map((o) => escapeRichHtml(o)).join(' · ')} <strong>(Kunci: ${escapeHtml(pg.kunci)})</strong></li>`).join('')}</ol>
  <p><strong>B. Soal Uraian HOTS &amp; Pedoman Jawaban:</strong></p>
  <ol>${m.lampiran4Sumatif.uraianHots.map((u) => `<li><strong>${escapeRichHtml(u.soal)} (Skor Maks: ${u.skorMaks})</strong><br/><em>Pedoman: ${escapeRichHtml(u.pedoman)}</em></li>`).join('')}</ol>
  <div class="note-gold"><strong>Rumus Pengolahan Nilai Akhir &amp; KKTP:</strong> ${escapeHtml(m.lampiran4Sumatif.rumusPengolahan)}</div>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 5. LEMBAR REFLEKSI &amp; UMPAN BALIK PESERTA DIDIK</h2>
  <p>${escapeHtml(m.lampiran5Refleksi.pengantar)}</p>
  <p><strong>A. Pertanyaan Refleksi Murid:</strong></p>
  <ol>${m.lampiran5Refleksi.refleksiMurid.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
  <p><strong>B. Refleksi Guru Pengampu:</strong></p>
  <ol>${m.lampiran5Refleksi.refleksiGuru.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
  <p><strong>C. Lembar Umpan Balik Antarteman:</strong></p>
  <table>
    <tr><th style="width:36px;">No</th><th>Pernyataan Sikap &amp; Kerja Sama Teman</th><th>Ya</th><th>Cukup</th><th>Perlu Dibina</th></tr>
    ${m.lampiran5Refleksi.umpanBalikTeman.map((u, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(u)}</td><td>[ ]</td><td>[ ]</td><td>[ ]</td></tr>`).join('')}
  </table>
  <p><strong>Catatan Rencana Perbaikan Guru:</strong> ${escapeHtml(m.lampiran5Refleksi.catatanPerbaikanGuru)}</p>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 6. MATERI PEMBELAJARAN LENGKAP, DALIL, TAJWID &amp; IMPLEMENTASI</h2>
  <p style="text-align:center;font-weight:bold;">${escapeHtml(m.lampiran6Materi.subJudul)}</p>
  <p><strong>${escapeHtml(m.lampiran6Materi.dalilJudul)}</strong></p>
  <p class="arab">${escapeHtml(m.lampiran6Materi.dalilArab)}</p>
  <p><em>${escapeHtml(m.lampiran6Materi.dalilLatin)}</em><br/><strong>Artinya:</strong> ${escapeHtml(m.lampiran6Materi.dalilArti)}</p>
  <p><strong>A. Uraian Materi Pokok:</strong></p>
  ${m.lampiran6Materi.uraianMateri.map((u) => `<p>${escapeHtml(u)}</p>`).join('')}
  <table>
    <tr><th style="width:50%;">B. Kaidah Tajwid / Tarkib / Konsep Kunci</th><th>C. Implementasi Akhlak &amp; Praktik Sehari-Hari</th></tr>
    <tr>
      <td><ol>${m.lampiran6Materi.kaidahKunci.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ol></td>
      <td><ol>${m.lampiran6Materi.implementasiSehariHari.map((im) => `<li>${escapeHtml(im)}</li>`).join('')}</ol></td>
    </tr>
  </table>
  <div class="note-green"><strong>Intisari Pembelajaran:</strong> ${escapeHtml(m.lampiran6Materi.intisari)}</div>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 7. MEDIA PEMBELAJARAN DIGITAL &amp; TAUTAN RELEVAN</h2>
  <p>${escapeHtml(m.lampiran7Media.pengantar)}</p>
  <table>
    <tr><th>Nama Media / Platform</th><th>Jenis Media</th><th>Kegunaan Dalam Pembelajaran</th><th>Sumber / Tautan</th></tr>
    ${m.lampiran7Media.tabelMedia.map((med) => `<tr><td><strong>${escapeHtml(med.nama)}</strong></td><td>${escapeHtml(med.jenis)}</td><td>${escapeHtml(med.kegunaan)}</td><td>${escapeHtml(med.sumber)}</td></tr>`).join('')}
  </table>
  <p><strong>B. Skenario Langkah Penggunaan Media Dalam Kelas (Alur TPACK):</strong></p>
  <ol>${m.lampiran7Media.skenarioTpack.map((sk) => `<li><strong>${escapeHtml(sk.tahap)}:</strong> ${escapeHtml(sk.langkah)}</li>`).join('')}</ol>
  <p><strong>C. Panduan Pemanfaatan Teknologi Secara Aman, Mendidik &amp; Cadangan Luring:</strong> ${escapeHtml(m.lampiran7Media.panduanAman)}</p>

  <div class="page-break"></div>
  <h2 class="lkpd">LAMPIRAN 8. LEMBAR KERJA PESERTA DIDIK (LKPD) TERSTRUKTUR &amp; RUBRIK</h2>
  <p style="text-align:center;font-weight:bold;">${escapeHtml(m.lampiran8Lkpd.judul)}</p>
  <p>${escapeHtml(m.lampiran8Lkpd.pengantar)}</p>
  <table>
    <tr><th style="width:24%;">Nama / Kelompok</th><td style="width:36%;">............................................</td><th style="width:18%;">Kelas / Sem</th><td>${escapeHtml(record.kelas)} / ${record.semester === 'Ganjil' ? 'Sem 1' : 'Sem 2'}</td></tr>
  </table>
  <p><strong>Petunjuk Pengerjaan:</strong></p>
  <ol>${m.lampiran8Lkpd.petunjuk.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ol>
  <p><strong>${escapeHtml(m.lampiran8Lkpd.aktivitas1Judul)}</strong><br/>${escapeHtml(m.lampiran8Lkpd.aktivitas1Instruksi)}</p>
  <ol>${m.lampiran8Lkpd.aktivitas1Item.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ol>
  <p><em>${escapeHtml(m.lampiran8Lkpd.aktivitas1Catatan)}</em></p>
  <p><strong>${escapeHtml(m.lampiran8Lkpd.aktivitas2Judul)}</strong><br/>${escapeHtml(m.lampiran8Lkpd.aktivitas2Instruksi)}</p>
  <ol>${m.lampiran8Lkpd.aktivitas2Kasus.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ol>
  <p><em>${escapeHtml(m.lampiran8Lkpd.aktivitas2Catatan)}</em></p>
  <div class="note-gold">${escapeHtml(m.lampiran8Lkpd.rubrikLkpd)}</div>
  <table>
    <tr><th>Skor Ketepatan Isi (40%)</th><th>Skor Kerapian Karya (30%)</th><th>Skor Kolaborasi (30%)</th><th>Nilai Akhir &amp; Paraf Guru</th></tr>
    <tr><td style="height:40px;"></td><td></td><td></td><td></td></tr>
  </table>

  <div class="page-break"></div>
  <h2 class="sec">LAMPIRAN 9. PROGRAM PENGAYAAN &amp; REMEDIAL BERKELANJUTAN</h2>
  <p>${escapeHtml(m.lampiran9PengayaanRemedial.pengantar)}</p>
  <table>
    <tr><th style="width:50%;">A. Program Pengayaan</th><th>B. Program Remedial</th></tr>
    <tr>
      <td>
        <p><strong>Sasaran:</strong> ${escapeHtml(m.lampiran9PengayaanRemedial.pengayaanSasaran)}</p>
        <p><strong>Tujuan:</strong> ${escapeHtml(m.lampiran9PengayaanRemedial.pengayaanTujuan)}</p>
        <ol>${m.lampiran9PengayaanRemedial.pengayaanKegiatan.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ol>
        <p>${escapeHtml(m.lampiran9PengayaanRemedial.pengayaanCatatan)}</p>
      </td>
      <td>
        <p><strong>Sasaran:</strong> ${escapeHtml(m.lampiran9PengayaanRemedial.remedialSasaran)}</p>
        <p><strong>Tujuan:</strong> ${escapeHtml(m.lampiran9PengayaanRemedial.remedialTujuan)}</p>
        <ol>${m.lampiran9PengayaanRemedial.remedialKegiatan.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ol>
        <p>${escapeHtml(m.lampiran9PengayaanRemedial.remedialCatatan)}</p>
      </td>
    </tr>
  </table>
  <p><strong>C. Format Rekapitulasi Layanan Pengayaan &amp; Remedial:</strong></p>
  <table>
    <tr><th style="width:36px;">No</th><th>Nama Murid</th><th>Nilai Awal</th><th>Jenis Layanan (Remedial/Pengayaan)</th><th>Bentuk Kegiatan</th><th>Nilai Akhir &amp; Ket.</th></tr>
    ${m.daftarSiswa.map((s) => `<tr><td>${s.no}</td><td>${escapeHtml(s.nama)}</td><td></td><td></td><td></td><td></td></tr>`).join('')}
  </table>
  <div class="note-green"><strong>D. Prosedur Ketuntasan &amp; Koordinasi Wali Murid:</strong> ${escapeHtml(m.lampiran9PengayaanRemedial.prosedurKetuntasan)}</div>
</body>
</html>
  `.trim();

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (record.topic || 'modul-ajar-deep-learning-mi')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.href = url;
  link.download = `modul-ajar-deep-learning-${safeName || 'mi-kurmer'}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
