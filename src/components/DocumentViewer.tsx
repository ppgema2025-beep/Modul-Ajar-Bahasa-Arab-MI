import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  Edit3,
  FileDown,
  Layers,
  Loader2,
  Plus,
  Printer,
  Stamp,
  Trash2,
} from 'lucide-react';
import { SAMPLE_MODULE } from '../data/sampleModule';
import type { SavedModuleRecord, SignatureAssetsState, TeacherProfile } from '../types';
import { exportContainerToPdf } from '../utils/pdfExport';
import { exportModuleToWord } from '../utils/wordExport';
import { SignatureBlockPreview } from './SignatureBlockPreview';

interface DocumentViewerProps {
  record: SavedModuleRecord;
  profile: TeacherProfile;
  assets: SignatureAssetsState;
  isSaving: boolean;
  isSignedIn: boolean;
  onUpdateRecord: (next: SavedModuleRecord) => void;
  onSaveToCloud: () => Promise<void>;
  onOpenSignatureModal: () => void;
}

type DocTab =
  | 'modul'
  | 'lampiran1'
  | 'lampiran2'
  | 'lampiran3'
  | 'lampiran4'
  | 'lampiran5'
  | 'lampiran6'
  | 'lampiran7'
  | 'lampiran8'
  | 'lampiran9';

const DOC_TABS: Array<{ id: DocTab; label: string }> = [
  { id: 'modul', label: '00. Modul Ajar (A–F)' },
  { id: 'lampiran1', label: 'Lampiran 1. Diagnostik' },
  { id: 'lampiran2', label: 'Lampiran 2. Observasi Sikap' },
  { id: 'lampiran3', label: 'Lampiran 3. Formatif & Praktik' },
  { id: 'lampiran4', label: 'Lampiran 4. Asesmen Sumatif' },
  { id: 'lampiran5', label: 'Lampiran 5. Refleksi & Umpan Balik' },
  { id: 'lampiran6', label: 'Lampiran 6. Materi & Dalil/Tajwid' },
  { id: 'lampiran7', label: 'Lampiran 7. Media TPACK' },
  { id: 'lampiran8', label: 'Lampiran 8. LKPD & Rubrik' },
  { id: 'lampiran9', label: 'Lampiran 9. Pengayaan & Remedial' },
];

const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s،؛؟\-/]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*[؟،؛]?)/g;

function RichArabicText({ text }: { text: string }) {
  if (!text) return null;
  const parts = text.split(ARABIC_RUN_RE);
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <span key={idx} dir="rtl" lang="ar" className="font-arab-inline px-0.5">
            {part}
          </span>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

const TAB_PDF_PREFIX: Record<DocTab, string> = {
  modul: 'Modul_Ajar_Inti_A_F',
  lampiran1: 'Lampiran_1_Diagnostik',
  lampiran2: 'Lampiran_2_Observasi_Sikap',
  lampiran3: 'Lampiran_3_Formatif_Praktik',
  lampiran4: 'Lampiran_4_Asesmen_Sumatif',
  lampiran5: 'Lampiran_5_Refleksi_Umpan_Balik',
  lampiran6: 'Lampiran_6_Materi_Dalil_Tajwid',
  lampiran7: 'Lampiran_7_Media_TPACK',
  lampiran8: 'Lampiran_8_LKPD_Rubrik',
  lampiran9: 'Lampiran_9_Pengayaan_Remedial',
};

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  record,
  profile,
  assets,
  isSaving,
  isSignedIn,
  onUpdateRecord,
  onSaveToCloud,
  onOpenSignatureModal,
}) => {
  const [activeTab, setActiveTab] = useState<DocTab>('modul');
  const [showAllSections, setShowAllSections] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [exportTarget, setExportTarget] = useState<'all' | DocTab | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [newStudentName, setNewStudentName] = useState('');
  const [studentScores, setStudentScores] = useState<Record<number, number>>({});
  const pdfSheetRef = useRef<HTMLElement | null>(null);
  const isExportingPdf = exportTarget !== null;

  // Safe fallbacks if an older cloud module record is opened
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

  const semesterDisplay =
    record.semester === 'Ganjil' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const semesterShort = record.semester === 'Ganjil' ? 'Semester 1' : 'Semester 2';

  useEffect(() => {
    if (!exportTarget) return;
    let cancelled = false;

    const runExport = async () => {
      try {
        const targetEl = pdfSheetRef.current;
        if (!targetEl) {
          throw new Error('Dokumen PDF belum siap.');
        }
        const customName =
          exportTarget === 'all' ? undefined : TAB_PDF_PREFIX[exportTarget];
        await exportContainerToPdf(targetEl, record.topic, customName);
      } catch (err) {
        if (!cancelled) {
          console.error('Gagal mengunduh PDF:', err);
          setPdfError('Gagal membuat file PDF. Silakan coba lagi.');
        }
      } finally {
        if (!cancelled) {
          setExportTarget(null);
        }
      }
    };

    runExport();
    return () => {
      cancelled = true;
    };
  }, [exportTarget, record.topic]);

  const handleSave = async () => {
    setSaveNotice(null);
    await onSaveToCloud();
    setSaveNotice('Tersimpan di arsip terpusat.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const handlePrintCurrent = () => {
    setEditMode(false);
    setTimeout(() => window.print(), 80);
  };

  const handlePrintAll = () => {
    setEditMode(false);
    setShowAllSections(true);
    setTimeout(() => window.print(), 140);
  };

  const handleDownloadPdf = (target: 'all' | DocTab = 'all') => {
    if (exportTarget !== null) return;
    setPdfError(null);
    setEditMode(false);
    setExportTarget(target);
  };

  const handleAddStudent = () => {
    const trimmed = newStudentName.trim();
    if (!trimmed) return;
    const emptyIdx = m.daftarSiswa.findIndex((s) => !s.nama.trim());
    const nextList =
      emptyIdx >= 0
        ? m.daftarSiswa.map((s, idx) =>
            idx === emptyIdx ? { ...s, nama: trimmed } : s
          )
        : [
            ...m.daftarSiswa,
            { no: m.daftarSiswa.length + 1, nama: trimmed, jk: 'L' },
          ];
    onUpdateRecord({
      ...record,
      modulData: {
        ...record.modulData,
        daftarSiswa: nextList,
      },
    });
    setNewStudentName('');
  };

  const handleRemoveStudent = (noToRemove: number) => {
    const filtered = m.daftarSiswa
      .filter((s) => s.no !== noToRemove)
      .map((s, i) => ({ ...s, no: i + 1 }));
    onUpdateRecord({
      ...record,
      modulData: {
        ...record.modulData,
        daftarSiswa: filtered,
      },
    });
  };

  const getKetTuntas = (score: number | undefined) => {
    if (score === undefined) return '';
    if (score >= 86) return 'Sangat Baik (Tuntas)';
    if (score >= 75) return 'Baik (Tuntas)';
    if (score >= 60) return 'Cukup (Remedial)';
    return 'Perlu Bimbingan (Remedial)';
  };

  const updateTujuanPembelajaran = (text: string) => {
    onUpdateRecord({
      ...record,
      modulData: {
        ...record.modulData,
        desainPembelajaran: {
          ...m.desainPembelajaran,
          tujuanPembelajaran: text.split('\n').filter((line) => line.trim() !== ''),
        },
      },
    });
  };

  const dimensiDetails =
    m.identitas.dimensiProfilLulusanDetail &&
    m.identitas.dimensiProfilLulusanDetail.length > 0
      ? m.identitas.dimensiProfilLulusanDetail
      : (m.identitas.profilPelajarPancasila || []).map((d) => ({
          dimensi: d,
          deskripsi: `Murid mengembangkan dimensi ${d} dalam pembelajaran ${record.subject}.`,
        }));

  return (
    <div className="space-y-5">
      {/* Action Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-slate-900 truncate">
            {record.topic}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
            <span>{record.subject}</span>
            <span aria-hidden="true">·</span>
            <span>
              {record.kelas} / {record.fase}
            </span>
            <span aria-hidden="true">·</span>
            <span>{semesterDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>{record.duration}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {saveNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 mr-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {saveNotice}
            </span>
          )}
          {pdfError && (
            <span className="text-xs font-medium text-rose-700 mr-1">{pdfError}</span>
          )}

          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              editMode
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editMode ? 'Selesai Edit' : 'Edit Isi'}
          </button>

          <button
            type="button"
            onClick={() => setShowAllSections((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              showAllSections
                ? 'bg-[#0B5D44] text-white border-[#0B5D44]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {showAllSections ? 'Mode 1 Bagian' : 'Lihat Semua (10 Bagian)'}
          </button>

          <button
            type="button"
            onClick={onOpenSignatureModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Stamp className="w-3.5 h-3.5 text-emerald-700" />
            Atur TTD &amp; Stempel
          </button>

          <button
            type="button"
            onClick={showAllSections ? handlePrintCurrent : handlePrintAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Lengkap
          </button>

          <button
            type="button"
            onClick={() => handleDownloadPdf('all')}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-900 bg-rose-50 border border-rose-200 hover:bg-rose-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {exportTarget === 'all' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {exportTarget === 'all' ? 'Menyiapkan PDF...' : 'Unduh PDF'}
          </button>

          <button
            type="button"
            onClick={() => {
              setPdfError(null);
              void exportModuleToWord(record, profile, assets, studentScores).catch((err) => {
                console.error('Gagal mengunduh Word:', err);
                setPdfError('Gagal membuat file Word. Silakan coba lagi.');
              });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5" />
            Unduh Word
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B5D44] hover:bg-emerald-900 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            {isSaving ? 'Menyimpan...' : isSignedIn ? 'Simpan ke Arsip' : 'Masuk & Simpan'}
          </button>
        </div>
      </div>

      {/* Layout: Sidebar Tabs + Paper Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="no-print lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-2.5 lg:sticky lg:top-20">
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-100 mb-1">
            <span className="text-xs font-bold text-slate-500 truncate">
              Modul Ajar + 9 Lampiran
            </span>
            <button
              type="button"
              onClick={() => handleDownloadPdf('all')}
              disabled={isExportingPdf}
              title="Download PDF Semua Bagian"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md disabled:opacity-60 shrink-0"
            >
              {exportTarget === 'all' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Download className="w-3 h-3" />
              )}
              Semua
            </button>
          </div>
          <nav className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1">
            {DOC_TABS.map((tab) => {
              const active = !showAllSections && activeTab === tab.id;
              const isTabExporting = exportTarget === tab.id;
              return (
                <div
                  key={tab.id}
                  className={`flex items-center gap-1 rounded-lg transition-colors ${
                    active ? 'bg-[#0B5D44] text-white' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllSections(false);
                      setActiveTab(tab.id);
                    }}
                    className={`flex-1 min-w-0 text-left px-3 py-2 text-xs truncate ${
                      active ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(tab.id)}
                    disabled={isExportingPdf}
                    title={`Download PDF ${tab.label}`}
                    aria-label={`Download PDF ${tab.label}`}
                    className={`mr-1.5 p-1.5 rounded-md transition-colors disabled:opacity-50 shrink-0 ${
                      active
                        ? 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
                        : 'text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    {isTabExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Printable Document Sheet matching PDF Format */}
        {(() => {
          const renderSections = (forPdf: boolean) => {
            const isVisible = (tab: DocTab) =>
              forPdf ? exportTarget === 'all' || exportTarget === tab : showAllSections || activeTab === tab;
            const isEditing = !forPdf && editMode;
            const lampiranSectionClass = `space-y-4 ${forPdf ? 'pb-4' : ''} ${
              !forPdf && showAllSections ? 'print-page-break pt-6 border-t border-slate-200' : ''
            }`;
            const renderSectionPdfBar = (tabId: DocTab, label: string) => {
              if (forPdf) return null;
              const isThisExporting = exportTarget === tabId;
              return (
                <div className="no-print flex items-center justify-between gap-2 pb-1 border-b border-slate-100 font-sans">
                  <span className="text-[11px] font-medium text-slate-500 truncate">
                    {label}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(tabId)}
                    disabled={isExportingPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-900 bg-rose-50 border border-rose-200 hover:bg-rose-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {isThisExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    {isThisExporting ? 'Menyiapkan PDF...' : 'Download PDF'}
                  </button>
                </div>
              );
            };
            return (
              <>
          {/* 00. MODUL AJAR PEMBELAJARAN (DEEP LEARNING) */}
          {isVisible('modul') && (
            <section data-pdf-section="modul" className={forPdf ? 'space-y-6 pb-4' : 'space-y-6'}>
              {renderSectionPdfBar('modul', '00. Modul Ajar (Bagian A–F)')}
              {/* Official PDF Header */}
              <header className="text-center pb-1">
                <h1 className="text-base sm:text-lg font-bold tracking-wide text-slate-900 uppercase">
                  MODUL AJAR PEMBELAJARAN (DEEP LEARNING)
                </h1>
              </header>

              {/* A. IDENTITAS MODUL AJAR */}
              <div className="space-y-4">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  A. IDENTITAS MODUL AJAR
                </h2>

                <table className="w-full text-xs sm:text-sm border-collapse">
                  <tbody>
                    {[
                      {
                        label: 'Satuan Pendidikan',
                        value: profile.schoolName || record.schoolName,
                      },
                      {
                        label: 'Mata Pelajaran',
                        value: record.subject,
                      },
                      {
                        label: 'Kelas',
                        value: record.kelas,
                      },
                      {
                        label: 'Fase',
                        value: record.fase,
                      },
                      {
                        label: 'Semester',
                        value: semesterDisplay,
                      },
                      {
                        label: 'Materi Pelajaran / Topik',
                        value: record.topic,
                        isTopic: true,
                      },
                      {
                        label: 'Tahun Pelajaran',
                        value: record.academicYear,
                      },
                      {
                        label: 'Alokasi Waktu',
                        value: record.duration,
                      },
                      {
                        label: 'Model Pembelajaran',
                        value: m.identitas.modelPembelajaran,
                      },
                      {
                        label: 'Guru Pengampu',
                        value: profile.displayName || record.authorName,
                      },
                      {
                        label: 'NIP Guru Pengampu',
                        value: profile.nip
                          ? /^nip\b/i.test(profile.nip.trim())
                            ? profile.nip.trim()
                            : `NIP. ${profile.nip.trim()}`
                          : '-',
                        isMono: true,
                      },
                    ].map((item) => (
                      <tr key={item.label}>
                        <th
                          scope="row"
                          className="w-1/3 py-1 pr-2 text-left font-bold align-top text-slate-900"
                        >
                          {item.label}
                        </th>
                        <td className="w-4 py-1 px-1 text-center font-semibold align-top text-slate-700">
                          :
                        </td>
                        <td
                          className={`py-1 pl-1 align-top text-slate-900 ${
                            item.isTopic ? 'font-semibold' : 'font-normal'
                          } ${item.isMono ? 'tabular-nums' : ''}`}
                        >
                          {item.isTopic && isEditing ? (
                            <input
                              type="text"
                              value={record.topic}
                              onChange={(e) =>
                                onUpdateRecord({ ...record, topic: e.target.value })
                              }
                              className="w-full px-2.5 py-1 text-sm border border-emerald-400 rounded font-sans bg-white"
                            />
                          ) : item.isTopic ? (
                            <RichArabicText text={item.value} />
                          ) : (
                            item.value
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* B. DIMENSI PROFIL LULUSAN */}
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  B. DIMENSI PROFIL LULUSAN
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  {dimensiDetails.map((item) => (
                    <div
                      key={item.dimensi}
                      data-pdf-avoid-break="true"
                      className="border border-slate-300 rounded-md overflow-hidden bg-white"
                    >
                      <div className="bg-slate-50/90 border-b border-slate-200 px-3 py-1.5 font-bold text-[#0B5D44]">
                        {item.dimensi}
                      </div>
                      <p className="px-3 py-2 text-slate-800 text-justify leading-relaxed">
                        {item.deskripsi}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* C. DESAIN PEMBELAJARAN */}
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  C. DESAIN PEMBELAJARAN
                </h2>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                  <tbody>
                    <tr className="border-b border-slate-400">
                      <th className="w-1/3 px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        1. Capaian Pembelajaran (CP)
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {isEditing ? (
                          <textarea
                            rows={3}
                            value={m.desainPembelajaran.capaianPembelajaran}
                            onChange={(e) =>
                              onUpdateRecord({
                                ...record,
                                modulData: {
                                  ...record.modulData,
                                  desainPembelajaran: {
                                    ...m.desainPembelajaran,
                                    capaianPembelajaran: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-sm border border-emerald-400 rounded font-sans"
                          />
                        ) : (
                          m.desainPembelajaran.capaianPembelajaran
                        )}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        2. Tujuan Pembelajaran (TP)
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {isEditing ? (
                          <textarea
                            rows={5}
                            value={m.desainPembelajaran.tujuanPembelajaran.join('\n')}
                            onChange={(e) => updateTujuanPembelajaran(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-sm border border-emerald-400 rounded font-sans"
                          />
                        ) : (
                          <ol className="list-decimal pl-5 space-y-1">
                            {m.desainPembelajaran.tujuanPembelajaran.map((tp, idx) => (
                              <li key={idx}>{tp}</li>
                            ))}
                          </ol>
                        )}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        3. Alur Tujuan Pembelajaran (ATP)
                      </th>
                      <td className="px-3 py-2 align-top space-y-1.5 text-justify">
                        {m.desainPembelajaran.alurTujuanPembelajaran.map((atp, idx) => (
                          <p key={idx}>
                            <span className="font-semibold">{atp.tahap}:</span> {atp.deskripsi}
                          </p>
                        ))}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        4. Pemahaman Bermakna
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={m.desainPembelajaran.pemahamanBermakna}
                            onChange={(e) =>
                              onUpdateRecord({
                                ...record,
                                modulData: {
                                  ...record.modulData,
                                  desainPembelajaran: {
                                    ...m.desainPembelajaran,
                                    pemahamanBermakna: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-sm border border-emerald-400 rounded font-sans"
                          />
                        ) : (
                          m.desainPembelajaran.pemahamanBermakna
                        )}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        5. Pertanyaan Pemantik
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        <ol className="list-decimal pl-5 space-y-1">
                          {m.desainPembelajaran.pertanyaanPemantik.map((q, idx) => (
                            <li key={idx}>{q}</li>
                          ))}
                        </ol>
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        6. Kemitraan &amp; Lingkungan
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {m.desainPembelajaran.kemitraanLingkungan}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        7. Pemanfaatan Digital
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {m.desainPembelajaran.pemanfaatanDigital}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* D. PENGALAMAN BELAJAR */}
              <div className="space-y-4">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  D. PENGALAMAN BELAJAR (
                  {m.pengalamanBelajar.pertemuan.length === 1
                    ? `PERTEMUAN KE-${m.pengalamanBelajar.pertemuan[0].nomor}`
                    : `${m.pengalamanBelajar.pertemuan.length}x PERTEMUAN`}
                  )
                </h2>

                {m.pengalamanBelajar.pertemuan.map((pt) => (
                  <div
                    key={pt.nomor}
                    className="border-2 border-[#0B5D44] rounded-md p-4 space-y-3 bg-white"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#0B5D44]">
                        Pertemuan Ke-{pt.nomor}: {pt.judul} ({pt.durasi})
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-800 mt-1 text-justify">
                        <span className="font-bold">Tujuan Khusus:</span> {pt.tujuanKhusus}
                      </p>
                    </div>

                    <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                      <tbody>
                        <tr className="border-b border-slate-400">
                          <th className="w-1/4 px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                            1. Pendahuluan
                          </th>
                          <td className="px-3 py-2 align-top text-justify">
                            {isEditing ? (
                              <textarea
                                rows={8}
                                value={pt.pendahuluan.join('\n')}
                                onChange={(e) => {
                                  const nextLines = e.target.value
                                    .split('\n')
                                    .filter((line) => line.trim() !== '');
                                  const nextPertemuan = m.pengalamanBelajar.pertemuan.map((item) =>
                                    item.nomor === pt.nomor
                                      ? { ...item, pendahuluan: nextLines }
                                      : item
                                  );
                                  onUpdateRecord({
                                    ...record,
                                    modulData: {
                                      ...record.modulData,
                                      pengalamanBelajar: {
                                        ...m.pengalamanBelajar,
                                        pertemuan: nextPertemuan,
                                      },
                                    },
                                  });
                                }}
                                className="w-full px-2.5 py-1.5 text-sm border border-emerald-400 rounded font-sans"
                              />
                            ) : (
                              <ol className="list-decimal pl-5 space-y-1">
                                {pt.pendahuluan.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            )}
                          </td>
                        </tr>
                        <tr className="border-b border-slate-400">
                          <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                            2. Kegiatan Inti (Deep Learning)
                          </th>
                          <td className="px-3 py-2 align-top space-y-2.5 text-justify">
                            <div>
                              <p className="font-bold text-slate-900 text-left">
                                a. Memahami (Mindful &amp; Meaningful)
                              </p>
                              <ol className="list-decimal pl-5 space-y-1 mt-0.5">
                                {pt.intiMemahami.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-left">
                                b. Mengaplikasikan (Deep &amp; Differentiated)
                              </p>
                              <ol className="list-decimal pl-5 space-y-1 mt-0.5">
                                {pt.intiMengaplikasikan.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-left">
                                c. Refleksi (Joyful Learning)
                              </p>
                              <ol className="list-decimal pl-5 space-y-1 mt-0.5">
                                {pt.intiRefleksi.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                            3. Penutup
                          </th>
                          <td className="px-3 py-2 align-top text-justify">
                            <ol className="list-decimal pl-5 space-y-1">
                              {pt.penutup.map((s, idx) => (
                                <li key={idx}>{s}</li>
                              ))}
                            </ol>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>

              {/* E. ASESMEN PEMBELAJARAN */}
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  E. ASESMEN PEMBELAJARAN
                </h2>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                  <tbody>
                    <tr className="border-b border-slate-400">
                      <th className="w-1/3 px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        1. Asesmen Diagnostik
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {m.asesmenPembelajaran.diagnostik}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-400">
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        2. Asesmen Formatif
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {m.asesmenPembelajaran.formatif}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-2 text-left font-bold align-top border-r border-slate-400">
                        3. Asesmen Sumatif
                      </th>
                      <td className="px-3 py-2 align-top text-justify">
                        {m.asesmenPembelajaran.sumatif}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* F. GLOSARIUM, DAFTAR PUSTAKA & PENGESAHAN */}
              <div className="space-y-4">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                  F. GLOSARIUM, DAFTAR PUSTAKA &amp; PENGESAHAN
                </h2>

                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="w-1/3 px-3 py-2 text-left font-bold border border-slate-400">
                        Istilah
                      </th>
                      <th className="px-3 py-2 text-left font-bold border border-slate-400">
                        Penjelasan Lengkap
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.penutupModul.glosarium.map((g, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-bold border border-slate-400 align-top">
                          {g.istilah}
                        </td>
                        <td className="px-3 py-2 border border-slate-400 align-top text-justify">
                          {g.penjelasan}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                    Daftar Pustaka:
                  </h3>
                  <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                    {m.penutupModul.daftarPustaka.map((dp, idx) => (
                      <li key={idx}>{dp}</li>
                    ))}
                  </ol>
                </div>

                <div className="pt-1">
                  <SignatureBlockPreview
                    profile={profile}
                    assets={assets}
                    subject={record.subject}
                  />
                </div>
              </div>

              {/* Quick Jump Lampiran (Screen Only) */}
              {!forPdf && (
              <div className="no-print border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 font-sans">
                <p className="text-xs font-bold text-emerald-950 mb-1">
                  Navigasi Cepat 9 Lampiran Lengkap
                </p>
                <p className="text-xs text-slate-600 mb-3">
                  Klik langsung salah satu lampiran di bawah atau gunakan tombol &ldquo;Lihat Semua (10 Bagian)&rdquo; untuk meninjau sekaligus mencetak seluruh halaman.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {DOC_TABS.filter((t) => t.id !== 'modul').map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setShowAllSections(false);
                        setActiveTab(t.id);
                      }}
                      className="text-left px-3 py-2 text-xs font-medium bg-white border border-slate-200 hover:border-[#0B5D44] hover:text-[#0B5D44] rounded-lg transition-colors truncate"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              )}
            </section>
          )}

          {/* LAMPIRAN 1. INSTRUMEN ASESMEN DIAGNOSTIK */}
          {isVisible('lampiran1') && (
            <section data-pdf-section="lampiran1" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran1', 'Lampiran 1. Instrumen Asesmen Diagnostik')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 1. INSTRUMEN ASESMEN DIAGNOSTIK (AWAL PEMBELAJARAN)
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran1Diagnostik.pengantar}</p>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  A. Daftar Pertanyaan Diagnostik Non-Kognitif (Kesiapan &amp; Minat Murid):
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                  {m.lampiran1Diagnostik.nonKognitif.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  B. Daftar Pertanyaan Diagnostik Kognitif (Pemetaan Awal Materi):
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                  {m.lampiran1Diagnostik.kognitif.map((q, idx) => (
                    <li key={idx}>
                      <RichArabicText text={q} />
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  C. Format Pemetaan Kesiapan Belajar Murid ({record.kelas} &bull; {record.subject}):
                </h3>

                {/* Quick Student Roster Editor (no-print) */}
                {!forPdf && (
                <div className="no-print flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-sans">
                  <input
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Tambah nama murid ke daftar cetak..."
                    className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={handleAddStudent}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B5D44] hover:bg-emerald-900 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Murid
                  </button>
                </div>
                )}

                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400 tabular-nums">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-400 px-2.5 py-2 w-12 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Nama Murid</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Gaya Belajar / Minat</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Pemahaman Awal</th>
                      <th className="border border-slate-400 px-3 py-2 text-center">Kelompok (A / B / C)</th>
                      {!forPdf && (
                      <th className="no-print border border-slate-400 px-2 py-2 w-10 text-center">Aksi</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {m.daftarSiswa.map((s) => (
                      <tr key={s.no}>
                        <td className="border border-slate-400 px-2.5 py-2 text-center">{s.no}</td>
                        <td className="border border-slate-400 px-3 py-2">{s.nama}</td>
                        <td className="border border-slate-400 px-3 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                        {!forPdf && (
                        <td className="no-print border border-slate-400 px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(s.no)}
                            aria-label={`Hapus ${s.nama}`}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div data-pdf-avoid-break="true" className="border border-[#0B5D44] bg-[#F1FAF5] p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">D. Tindak Lanjut Hasil Pemetaan &amp; Diferensiasi Guru:</span>{' '}
                {m.lampiran1Diagnostik.tindakLanjutDiferensiasi}
              </div>
            </section>
          )}

          {/* LAMPIRAN 2. PENILAIAN NON-TES (OBSERVASI SIKAP & KARAKTER) */}
          {isVisible('lampiran2') && (
            <section data-pdf-section="lampiran2" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran2', 'Lampiran 2. Penilaian Non-Tes & Observasi Sikap')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 2. PENILAIAN NON-TES (OBSERVASI SIKAP &amp; KARAKTER)
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran2ObservasiSikap.pengantar}</p>

              <table className="w-full text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Aspek Sikap</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Indikator</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Sangat Baik (4)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Baik (3)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Cukup (2)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Bimbingan (1)</th>
                  </tr>
                </thead>
                <tbody>
                  {m.lampiran2ObservasiSikap.aspek.map((a, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-400 px-2.5 py-2 font-bold align-top">{a.nama}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{a.indikator}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{a.sangatBaik}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{a.baik}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{a.cukup}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{a.bimbingan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-2">
                  Lembar Pencatatan Observasi Sikap Murid ({record.kelas} &bull; {semesterShort}):
                </h3>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400 tabular-nums">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-400 px-2 py-2 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Nama Murid</th>
                      <th className="border border-slate-400 px-2 py-2 w-14 text-center">Aspek 1</th>
                      <th className="border border-slate-400 px-2 py-2 w-14 text-center">Aspek 2</th>
                      <th className="border border-slate-400 px-2 py-2 w-14 text-center">Aspek 3</th>
                      <th className="border border-slate-400 px-2 py-2 w-14 text-center">Aspek 4</th>
                      <th className="border border-slate-400 px-2 py-2 w-14 text-center">Nilai</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Catatan Pembinaan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.daftarSiswa.map((s) => (
                      <tr key={s.no}>
                        <td className="border border-slate-400 px-2 py-2 text-center">{s.no}</td>
                        <td className="border border-slate-400 px-3 py-2">{s.nama}</td>
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div data-pdf-avoid-break="true" className="border border-slate-400 bg-slate-50 p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">Keterangan Jurnal Guru &amp; Predikat Sikap:</span>{' '}
                {m.lampiran2ObservasiSikap.keteranganJurnal}
              </div>
            </section>
          )}

          {/* LAMPIRAN 3. ASESMEN FORMATIF & RUBRIK PRAKTIK / MEMBACA */}
          {isVisible('lampiran3') && (
            <section data-pdf-section="lampiran3" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran3', 'Lampiran 3. Asesmen Formatif & Rubrik Praktik')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 3. ASESMEN FORMATIF &amp; RUBRIK PRAKTIK / MEMBACA
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran3Formatif.pengantar}</p>

              <table className="w-full text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Kriteria Penilaian</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Sangat Baik (4)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Baik (3)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Cukup (2)</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left">Perlu Bimbingan (1)</th>
                  </tr>
                </thead>
                <tbody>
                  {m.lampiran3Formatif.kriteria.map((k, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-400 px-2.5 py-2 font-bold align-top">{k.nama}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{k.sangatBaik}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{k.baik}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{k.cukup}</td>
                      <td className="border border-slate-400 px-2.5 py-2 align-top text-justify">{k.perluBimbingan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-2">
                  Daftar Cek Kemajuan Praktik &amp; Hafalan Murid ({record.kelas} &bull; {semesterShort}):
                </h3>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400 tabular-nums">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-400 px-2 py-2 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Nama Murid</th>
                      <th className="border border-slate-400 px-2 py-2 w-16 text-center">Kriteria 1</th>
                      <th className="border border-slate-400 px-2 py-2 w-16 text-center">Kriteria 2</th>
                      <th className="border border-slate-400 px-2 py-2 w-16 text-center">Kriteria 3</th>
                      <th className="border border-slate-400 px-2 py-2 w-16 text-center">Kriteria 4</th>
                      <th className="border border-slate-400 px-2 py-2 w-20 text-center">Nilai Akhir</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Ket. Tuntas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.daftarSiswa.map((s) => {
                      const val = studentScores[s.no];
                      return (
                        <tr key={s.no}>
                          <td className="border border-slate-400 px-2 py-2 text-center">{s.no}</td>
                          <td className="border border-slate-400 px-3 py-2">{s.nama}</td>
                          <td className="border border-slate-400 px-2 py-2" />
                          <td className="border border-slate-400 px-2 py-2" />
                          <td className="border border-slate-400 px-2 py-2" />
                          <td className="border border-slate-400 px-2 py-2" />
                          <td className="border border-slate-400 px-1.5 py-1 text-center">
                            {forPdf ? (
                              <span className="text-xs">{val ?? ''}</span>
                            ) : (
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={val ?? ''}
                                placeholder=""
                                onChange={(e) => {
                                  const rawVal = e.target.value;
                                  setStudentScores((prev) => {
                                    const next = { ...prev };
                                    if (rawVal === '') delete next[s.no];
                                    else next[s.no] = Math.min(100, Math.max(0, Number(rawVal)));
                                    return next;
                                  });
                                }}
                                className="w-14 text-center text-xs py-0.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-[#0B5D44] focus:bg-white rounded focus:outline-none font-sans"
                              />
                            )}
                          </td>
                          <td className="border border-slate-400 px-2.5 py-2 text-xs">
                            {getKetTuntas(val)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div data-pdf-avoid-break="true" className="border border-[#0B5D44] bg-[#F1FAF5] p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">Panduan Penskoran Formatif &amp; Umpan Balik:</span>{' '}
                {m.lampiran3Formatif.panduanPenskoran}
              </div>
            </section>
          )}

          {/* LAMPIRAN 4. ASESMEN SUMATIF */}
          {isVisible('lampiran4') && (
            <section data-pdf-section="lampiran4" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran4', 'Lampiran 4. Asesmen Sumatif (Kisi-Kisi & Soal)')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 4. ASESMEN SUMATIF (KISI-KISI, SOAL &amp; PENSKORAN)
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran4Sumatif.pengantar}</p>

              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400 tabular-nums">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-400 px-2.5 py-2 w-12 text-center">No</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Indikator Soal</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Level Kognitif</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Bentuk &amp; Nomor Soal</th>
                  </tr>
                </thead>
                <tbody>
                  {m.lampiran4Sumatif.kisiKisi.map((k) => (
                    <tr key={k.no}>
                      <td className="border border-slate-400 px-2.5 py-2 text-center">{k.no}</td>
                      <td className="border border-slate-400 px-3 py-2 text-justify">
                        <RichArabicText text={k.indikator} />
                      </td>
                      <td className="border border-slate-400 px-3 py-2">{k.levelKognitif}</td>
                      <td className="border border-slate-400 px-3 py-2">{k.bentukNomor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  A. Soal Pilihan Ganda &amp; Kunci Jawaban:
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-2.5 text-justify">
                  {m.lampiran4Sumatif.pilihanGanda.map((pg, idx) => (
                    <li key={idx}>
                      <p className="font-semibold">
                        <RichArabicText text={pg.soal} />
                      </p>
                      <p className="mt-0.5">
                        <RichArabicText text={pg.opsi.join(' · ')} />{' '}
                        <span className="font-bold">(Kunci: {pg.kunci})</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  B. Soal Uraian HOTS &amp; Pedoman Jawaban:
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-2.5 text-justify">
                  {m.lampiran4Sumatif.uraianHots.map((u, idx) => (
                    <li key={idx}>
                      <p className="font-semibold">
                        <RichArabicText text={u.soal} /> (Skor Maks: {u.skorMaks})
                      </p>
                      <p className="italic text-slate-700 mt-0.5">
                        Pedoman: <RichArabicText text={u.pedoman} />
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div data-pdf-avoid-break="true" className="border border-amber-500 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">Rumus Pengolahan Nilai Akhir &amp; KKTP:</span>{' '}
                {m.lampiran4Sumatif.rumusPengolahan}
              </div>
            </section>
          )}

          {/* LAMPIRAN 5. LEMBAR REFLEKSI & UMPAN BALIK */}
          {isVisible('lampiran5') && (
            <section data-pdf-section="lampiran5" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran5', 'Lampiran 5. Lembar Refleksi & Umpan Balik')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 5. LEMBAR REFLEKSI &amp; UMPAN BALIK PESERTA DIDIK
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran5Refleksi.pengantar}</p>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  A. Pertanyaan Refleksi Murid (Diisi Setelah Pembelajaran):
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                  {m.lampiran5Refleksi.refleksiMurid.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  B. Refleksi Guru Pengampu (Evaluasi Pelaksanaan Pembelajaran):
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                  {m.lampiran5Refleksi.refleksiGuru.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-2">
                  C. Lembar Umpan Balik Antarteman (Peer Feedback Kelompok):
                </h3>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-400 px-2.5 py-2 w-12 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">
                        Pernyataan Sikap &amp; Kerja Sama Teman
                      </th>
                      <th className="border border-slate-400 px-3 py-2 w-16 text-center">Ya</th>
                      <th className="border border-slate-400 px-3 py-2 w-20 text-center">Cukup</th>
                      <th className="border border-slate-400 px-3 py-2 w-24 text-center">Perlu Dibina</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.lampiran5Refleksi.umpanBalikTeman.map((p, idx) => (
                      <tr key={idx}>
                        <td className="border border-slate-400 px-2.5 py-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-400 px-3 py-2 text-justify">{p}</td>
                        <td className="border border-slate-400 px-3 py-2 text-center">[ ]</td>
                        <td className="border border-slate-400 px-3 py-2 text-center">[ ]</td>
                        <td className="border border-slate-400 px-3 py-2 text-center">[ ]</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div data-pdf-avoid-break="true" className="border border-indigo-400 bg-indigo-50/40 p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">Catatan Rencana Perbaikan Guru:</span>{' '}
                {m.lampiran5Refleksi.catatanPerbaikanGuru}
              </div>
            </section>
          )}

          {/* LAMPIRAN 6. MATERI PEMBELAJARAN LENGKAP, DALIL, TAJWID & IMPLEMENTASI */}
          {isVisible('lampiran6') && (
            <section data-pdf-section="lampiran6" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran6', 'Lampiran 6. Materi Lengkap, Dalil & Tajwid')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 6. MATERI PEMBELAJARAN LENGKAP, DALIL, TAJWID &amp; IMPLEMENTASI
              </h2>

              <h3 className="text-center text-sm font-bold text-slate-900">
                {m.lampiran6Materi.subJudul}
              </h3>

              <div data-pdf-avoid-break="true" className="border border-slate-300 bg-[#F7FBF9] rounded-md p-4 space-y-2">
                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  {m.lampiran6Materi.dalilJudul}
                </p>
                <p className="font-arab text-2xl sm:text-3xl text-slate-900 text-right leading-loose">
                  {m.lampiran6Materi.dalilArab}
                </p>
                <p className="text-xs italic text-slate-700 text-justify">{m.lampiran6Materi.dalilLatin}</p>
                <p className="text-xs sm:text-sm text-slate-900 text-justify">
                  <span className="font-bold">Artinya:</span> {m.lampiran6Materi.dalilArti}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  A. Uraian Materi Pokok:
                </h3>
                {m.lampiran6Materi.uraianMateri.map((para, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-justify leading-relaxed">
                    <RichArabicText text={para} />
                  </p>
                ))}
              </div>

              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="w-1/2 border border-slate-400 px-3 py-2 text-left">
                      B. Kaidah Tajwid / Tarkib / Konsep Kunci
                    </th>
                    <th className="w-1/2 border border-slate-400 px-3 py-2 text-left">
                      C. Implementasi Akhlak &amp; Praktik Sehari-Hari
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 px-3 py-2.5 align-top text-justify">
                      <ol className="list-decimal pl-4 space-y-2">
                        {m.lampiran6Materi.kaidahKunci.map((k, idx) => (
                          <li key={idx}>
                            <RichArabicText text={k} />
                          </li>
                        ))}
                      </ol>
                    </td>
                    <td className="border border-slate-400 px-3 py-2.5 align-top text-justify">
                      <ol className="list-decimal pl-4 space-y-2">
                        {m.lampiran6Materi.implementasiSehariHari.map((im, idx) => (
                          <li key={idx}>
                            <RichArabicText text={im} />
                          </li>
                        ))}
                      </ol>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div data-pdf-avoid-break="true" className="border border-[#0B5D44] bg-[#F1FAF5] p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">Intisari Pembelajaran:</span>{' '}
                {m.lampiran6Materi.intisari}
              </div>
            </section>
          )}

          {/* LAMPIRAN 7. MEDIA PEMBELAJARAN DIGITAL & TAUTAN RELEVAN */}
          {isVisible('lampiran7') && (
            <section data-pdf-section="lampiran7" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran7', 'Lampiran 7. Media Pembelajaran Digital & TPACK')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 7. MEDIA PEMBELAJARAN DIGITAL &amp; TAUTAN RELEVAN
              </h2>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran7Media.pengantar}</p>

              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-400 px-3 py-2 text-left">Nama Media / Platform</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Jenis Media</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Kegunaan Dalam Pembelajaran</th>
                    <th className="border border-slate-400 px-3 py-2 text-left">Sumber / Tautan</th>
                  </tr>
                </thead>
                <tbody>
                  {m.lampiran7Media.tabelMedia.map((med, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-400 px-3 py-2 font-bold align-top">{med.nama}</td>
                      <td className="border border-slate-400 px-3 py-2 align-top">{med.jenis}</td>
                      <td className="border border-slate-400 px-3 py-2 align-top text-justify">{med.kegunaan}</td>
                      <td className="border border-slate-400 px-3 py-2 align-top break-all">{med.sumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  B. Skenario Langkah Penggunaan Media Dalam Kelas (Alur TPACK):
                </h3>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1.5 text-justify">
                  {m.lampiran7Media.skenarioTpack.map((sk, idx) => (
                    <li key={idx}>
                      <span className="font-bold">{sk.tahap}:</span> {sk.langkah}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  C. Panduan Pemanfaatan Teknologi Secara Aman, Mendidik &amp; Cadangan Luring:
                </h3>
                <p className="text-xs sm:text-sm text-justify">{m.lampiran7Media.panduanAman}</p>
                <div data-pdf-avoid-break="true" className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="border border-slate-300 bg-slate-50/70 p-3">
                    <p className="font-bold text-slate-900 mb-1">Pendampingan Aktif:</p>
                    <p className="text-justify">{m.lampiran7Media.ringkasanTeknologi.pendampinganAktif}</p>
                  </div>
                  <div className="border border-slate-300 bg-slate-50/70 p-3">
                    <p className="font-bold text-slate-900 mb-1">Keseimbangan Layar:</p>
                    <p className="text-justify">{m.lampiran7Media.ringkasanTeknologi.keseimbanganLayar}</p>
                  </div>
                  <div className="border border-slate-300 bg-slate-50/70 p-3">
                    <p className="font-bold text-slate-900 mb-1">Rencana Cadangan Luring:</p>
                    <p className="text-justify">{m.lampiran7Media.ringkasanTeknologi.cadanganLuring}</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* LAMPIRAN 8. LEMBAR KERJA PESERTA DIDIK (LKPD) TERSTRUKTUR & RUBRIK */}
          {isVisible('lampiran8') && (
            <section data-pdf-section="lampiran8" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran8', 'Lampiran 8. LKPD Terstruktur & Rubrik')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#FEF9E7] border-b-2 border-[#D4AC0D] px-3 py-1.5 uppercase">
                LAMPIRAN 8. LEMBAR KERJA PESERTA DIDIK (LKPD) TERSTRUKTUR &amp; RUBRIK
              </h2>

              <h3 className="text-center text-sm font-bold text-slate-900">
                {m.lampiran8Lkpd.judul}
              </h3>
              <p className="text-xs sm:text-sm text-justify">{m.lampiran8Lkpd.pengantar}</p>

              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                <tbody>
                  <tr>
                    <th className="w-1/4 border border-slate-400 px-3 py-2 text-left">
                      Nama / Kelompok
                    </th>
                    <td className="w-1/3 border border-slate-400 px-3 py-2">
                      ..................................................
                    </td>
                    <th className="w-1/6 border border-slate-400 px-3 py-2 text-left">
                      Kelas / Sem
                    </th>
                    <td className="border border-slate-400 px-3 py-2">
                      {record.kelas} / {record.semester === 'Ganjil' ? 'Sem 1' : 'Sem 2'}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">
                  Petunjuk Pengerjaan:
                </h4>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1 text-justify">
                  {m.lampiran8Lkpd.petunjuk.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ol>
              </div>

              <div className="border border-slate-400 p-4 space-y-2.5">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  {m.lampiran8Lkpd.aktivitas1Judul}
                </h4>
                <p className="text-xs sm:text-sm text-justify">{m.lampiran8Lkpd.aktivitas1Instruksi}</p>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1.5 text-justify">
                  {m.lampiran8Lkpd.aktivitas1Item.map((it, idx) => (
                    <li key={idx}>
                      <RichArabicText text={it} />
                    </li>
                  ))}
                </ol>
                <div className="border border-dashed border-slate-400 p-2.5 text-xs italic text-slate-700 mt-2 text-justify">
                  {m.lampiran8Lkpd.aktivitas1Catatan}
                </div>
              </div>

              <div className="border border-slate-400 p-4 space-y-2.5">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  {m.lampiran8Lkpd.aktivitas2Judul}
                </h4>
                <p className="text-xs sm:text-sm text-justify">{m.lampiran8Lkpd.aktivitas2Instruksi}</p>
                <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1.5 text-justify">
                  {m.lampiran8Lkpd.aktivitas2Kasus.map((k, idx) => (
                    <li key={idx}>
                      <RichArabicText text={k} />
                    </li>
                  ))}
                </ol>
                <div className="border border-dashed border-slate-400 p-2.5 text-xs italic text-slate-700 mt-2 text-justify">
                  {m.lampiran8Lkpd.aktivitas2Catatan}
                </div>
              </div>

              <div data-pdf-avoid-break="true" className="border border-[#D4AC0D] bg-[#FEF9E7]/80 p-3.5 text-xs sm:text-sm text-justify">
                {m.lampiran8Lkpd.rubrikLkpd}
              </div>

              <table data-pdf-avoid-break="true" className="w-full text-xs sm:text-sm border-collapse border border-slate-400 text-center">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-400 px-3 py-2">Skor Ketepatan Isi (40%)</th>
                    <th className="border border-slate-400 px-3 py-2">Skor Kerapian Karya (30%)</th>
                    <th className="border border-slate-400 px-3 py-2">Skor Kolaborasi (30%)</th>
                    <th className="border border-slate-400 px-3 py-2">Nilai Akhir &amp; Paraf Guru</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 px-3 py-6" />
                    <td className="border border-slate-400 px-3 py-6" />
                    <td className="border border-slate-400 px-3 py-6" />
                    <td className="border border-slate-400 px-3 py-6" />
                  </tr>
                </tbody>
              </table>
            </section>
          )}

          {/* LAMPIRAN 9. PROGRAM PENGAYAAN & REMEDIAL BERKELANJUTAN */}
          {isVisible('lampiran9') && (
            <section data-pdf-section="lampiran9" className={lampiranSectionClass}>
              {renderSectionPdfBar('lampiran9', 'Lampiran 9. Program Pengayaan & Remedial')}
              <h2 className="text-sm sm:text-base font-bold text-slate-900 bg-[#E6F4EC] border-b-2 border-[#0B5D44] px-3 py-1.5 uppercase">
                LAMPIRAN 9. PROGRAM PENGAYAAN &amp; REMEDIAL BERKELANJUTAN
              </h2>
              <p className="text-xs sm:text-sm text-justify">
                {m.lampiran9PengayaanRemedial.pengantar}
              </p>

              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="w-1/2 border border-slate-400 px-3 py-2 text-left text-[#0B5D44]">
                      A. Program Pengayaan
                    </th>
                    <th className="w-1/2 border border-slate-400 px-3 py-2 text-left text-[#0B5D44]">
                      B. Program Remedial
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 px-3 py-2.5 align-top space-y-2 text-justify">
                      <p>
                        <span className="font-bold">Sasaran:</span>{' '}
                        {m.lampiran9PengayaanRemedial.pengayaanSasaran}
                      </p>
                      <p>
                        <span className="font-bold">Tujuan:</span>{' '}
                        {m.lampiran9PengayaanRemedial.pengayaanTujuan}
                      </p>
                      <ol className="list-decimal pl-5 space-y-1">
                        {m.lampiran9PengayaanRemedial.pengayaanKegiatan.map((k, idx) => (
                          <li key={idx}>{k}</li>
                        ))}
                      </ol>
                      <p>{m.lampiran9PengayaanRemedial.pengayaanCatatan}</p>
                    </td>
                    <td className="border border-slate-400 px-3 py-2.5 align-top space-y-2 text-justify">
                      <p>
                        <span className="font-bold">Sasaran:</span>{' '}
                        {m.lampiran9PengayaanRemedial.remedialSasaran}
                      </p>
                      <p>
                        <span className="font-bold">Tujuan:</span>{' '}
                        {m.lampiran9PengayaanRemedial.remedialTujuan}
                      </p>
                      <ol className="list-decimal pl-5 space-y-1">
                        {m.lampiran9PengayaanRemedial.remedialKegiatan.map((k, idx) => (
                          <li key={idx}>{k}</li>
                        ))}
                      </ol>
                      <p>{m.lampiran9PengayaanRemedial.remedialCatatan}</p>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-2">
                  C. Format Rekapitulasi Layanan Pengayaan &amp; Remedial ({record.kelas} &bull;{' '}
                  {record.subject}):
                </h3>
                <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400 tabular-nums">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-400 px-2 py-2 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Nama Murid</th>
                      <th className="border border-slate-400 px-2 py-2 w-20 text-center">Nilai Awal</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">
                        Jenis Layanan (Remedial/Pengayaan)
                      </th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Bentuk Kegiatan</th>
                      <th className="border border-slate-400 px-3 py-2 text-left">Nilai Akhir &amp; Ket.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.daftarSiswa.map((s) => (
                      <tr key={s.no}>
                        <td className="border border-slate-400 px-2 py-2 text-center">{s.no}</td>
                        <td className="border border-slate-400 px-3 py-2">{s.nama}</td>
                        <td className="border border-slate-400 px-2 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                        <td className="border border-slate-400 px-3 py-2" />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div data-pdf-avoid-break="true" className="border border-[#0B5D44] bg-[#F1FAF5] p-3.5 text-xs sm:text-sm text-justify">
                <span className="font-bold">D. Prosedur Ketuntasan &amp; Koordinasi Wali Murid:</span>{' '}
                {m.lampiran9PengayaanRemedial.prosedurKetuntasan}
              </div>
            </section>
          )}
              </>
            );
          };

          return (
            <>
              <article className="print-only-sheet lg:col-span-9 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs text-slate-900 leading-relaxed space-y-8 font-editorial">
                {renderSections(false)}
              </article>

              {isExportingPdf && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    width: '794px',
                    zIndex: -50,
                    pointerEvents: 'none',
                  }}
                >
                  <article
                    ref={pdfSheetRef}
                    className="bg-white text-slate-900 leading-relaxed space-y-8 font-editorial px-2 pb-6"
                  >
                    {renderSections(true)}
                  </article>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
};
