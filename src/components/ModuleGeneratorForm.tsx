import React, { useState } from 'react';
import { ArrowRight, BookOpen, Loader2, Sparkles } from 'lucide-react';
import type { ModuleMetadataInput, TeacherProfile } from '../types';

interface ModuleGeneratorFormProps {
  profile: TeacherProfile;
  activeTopic: string;
  isGenerating: boolean;
  errorMessage: string | null;
  onGenerate: (input: ModuleMetadataInput) => Promise<void>;
  onOpenDocument: () => void;
}

type FaseType = 'Fase A' | 'Fase B' | 'Fase C';
type SemesterType = 'Ganjil' | 'Genap';
type PertemuanMode = '1' | '2' | '3' | '1-3';

interface PertemuanOptionConfig {
  mode: PertemuanMode;
  label: string;
  subtitle: string;
  duration: string;
  numbers: number[];
}

const PERTEMUAN_OPTIONS: PertemuanOptionConfig[] = [
  {
    mode: '1',
    label: 'Pertemuan 1',
    subtitle: 'Mufradat, Istima’ & Pengenalan Materi',
    duration: '2 JP × 35 Menit = 70 Menit (Pertemuan 1)',
    numbers: [1],
  },
  {
    mode: '2',
    label: 'Pertemuan 2',
    subtitle: 'Hiwar, Qira’ah & Tarkib Dasar',
    duration: '2 JP × 35 Menit = 70 Menit (Pertemuan 2)',
    numbers: [2],
  },
  {
    mode: '3',
    label: 'Pertemuan 3',
    subtitle: 'Kitabah, Proyek & Evaluasi Akhir',
    duration: '2 JP × 35 Menit = 70 Menit (Pertemuan 3)',
    numbers: [3],
  },
  {
    mode: '1-3',
    label: 'Pertemuan 1, 2 & 3',
    subtitle: 'Paket Lengkap 3x Pertemuan Berurutan',
    duration: '6 JP × 35 Menit = 210 Menit (Pertemuan 1, 2 & 3)',
    numbers: [1, 2, 3],
  },
];

const PRESET_DURATIONS = new Set(PERTEMUAN_OPTIONS.map((p) => p.duration));

interface ClassSemesterTopics {
  Ganjil: string[];
  Genap: string[];
}

const ARABIC_MI_CURRICULUM_TOPICS: Record<string, ClassSemesterTopics> = {
  'Kelas 1': {
    Ganjil: [
      'At-Ta‘aruf (التَّعَارُفُ — Perkenalan) & Sapaan Dasar',
      'Usrati (أُسْرَتِيْ — Keluargaku) & Anggota Keluarga',
      'Hiwayati (هِوَايَتِيْ — Hobiku / Kegemaranku)',
    ],
    Genap: [
      'Baiti (بَيْتِيْ — Rumahku) & Benda di Rumah',
      'Asma’ul Fawakih (أَسْمَاءُ الْفَوَاكِهِ — Nama-Nama Buah)',
      'Al-Alwan (الأَلْوَانُ — Warna-Warna) & Angka 1–10',
    ],
  },
  'Kelas 2': {
    Ganjil: [
      'Afradul Madrasah (أَفْرَادُ الْمَدْرَسَةِ — Warga Madrasah)',
      'Al-Adawatul Madrasiyyah (الأَدَوَاتُ الْمَدْرَسِيَّةُ — Peralatan Sekolah)',
      'Az-Ziyyul Madrasiyyu (الزِّيُّ الْمَدْرَسِيُّ — Seragam Sekolahku)',
    ],
    Genap: [
      'Wasa’ilul Muwashalat (وَسَائِلُ الْمُوَاصَلَاتِ — Alat Transportasi)',
      'Al-Atsatsul Manziliyyu (الأَثَاثُ الْمَنْزِلِيُّ — Perabotan Rumah)',
      'Al-Manazhiruth Thabi‘iyyah (الْمَنَاظِرُ الطَّبِيْعِيَّةُ — Pemandangan Alam)',
    ],
  },
  'Kelas 3': {
    Ganjil: [
      'Al-Mawaddud Dirasah (الْمَوَادُّ الدِّرَاسِيَّةُ — Nama-Nama Pelajaran)',
      'Asma’ul Hayawanat (أَسْمَاءُ الْحَيَوَانَاتِ — Nama-Nama Hewan)',
      'Al-Amradh (الأَمْرَاضُ — Mengenal Penyakit & Kesehatan)',
    ],
    Genap: [
      'Ar-Riyadhah (الرِّيَاضَةُ — Olahraga)',
      'Ashdiqa’i (أَصْدِقَائِيْ — Teman-Temanku)',
      'Al-Hadiqah (الْحَدِيْقَةُ — Kebun & Tanaman)',
    ],
  },
  'Kelas 4': {
    Ganjil: [
      'Al-‘Unwan (العُنْوَانُ — Alamat Rumahku & Angka 1–30)',
      'Al-Mihnah (الْمِهْنَةُ — Profesi & Pekerjaan)',
      'Amali (أَمَلِيْ — Cita-Citaku)',
    ],
    Genap: [
      'Afradul Usrah (أَفْرَادُ الأُسْرَةِ — Anggota Keluarga)',
      'Fil Baiti (فِيْ الْبَيْتِ — Aktivitas di Dalam Rumah)',
      'Uhibbu Indonesia (أُحِبُّ إِنْدُوْنِيْسِيَا — Aku Cinta Indonesia)',
    ],
  },
  'Kelas 5': {
    Ganjil: [
      'A‘da’ul Jismi (أَعْضَاءُ الْجِسْمِ — Anggota Tubuh) & Na‘at-Man‘ut',
      'Al-Mihnah (الْمِهْنَةُ — Profesi di Masyarakat)',
      'Hadiqatul Hayawanat (حَدِيْقَةُ الْحَيَوَانَاتِ — Kebun Binatang)',
    ],
    Genap: [
      'Fi Ghurfatil Istiqbal wal Mudzakarah (فِيْ غُرْفَةِ الاسْتِقْبَالِ وَالْمُذَاكَرَةِ — Ruang Tamu & Ruang Belajar)',
      'Fil Ma‘mal wa Maktabatil Madrasah (فِيْ الْمَعْمَلِ وَمَكْتَبَةِ الْمَدْرَسَةِ — Lab & Perpustakaan)',
      'Fil Maqshaf (فِيْ الْمَقْصَفِ — Di Kantin Madrasah)',
    ],
  },
  'Kelas 6': {
    Ganjil: [
      'As-Sa‘ah (السَّاعَةُ — Mengenal Jam & Waktu)',
      'Uhibbul Lughatal ‘Arabiyyah (أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ — Aku Cinta Bahasa Arab) & Fi‘il Mudhari‘',
      'Uhibbul Ansyithah (أُحِبُّ الأَنْشِطَةَ — Aku Suka Beraktivitas) & Fi‘il Amr',
    ],
    Genap: [
      'Al-‘Uthlah (العُطْلَةُ — Liburan) & Fi‘il Madhi',
      'An-Nuzhah (النُّزْهَةُ — Tamasya / Berwisata)',
      'Al-Bi’ah ath-Thabi‘iyyah (الْبِيْئَةُ الطَّبِيْعِيَّةُ — Lingkungan Alam) & Persiapan Asesmen MI',
    ],
  },
};

const DIMENSI_PROFIL_LULUSAN_OPTIONS = [
  'Keimanan dan Ketakwaan terhadap Tuhan YME',
  'Kewargaan',
  'Penalaran Kritis',
  'Kreativitas',
  'Kolaborasi',
  'Kemandirian',
  'Kesehatan',
  'Komunikasi',
];

const SUBJECT_OPTIONS = [
  'Bahasa Arab (MI)',
  'Bahasa Arab — Fokus Maharah Istima’ & Kalam (MI)',
  'Bahasa Arab — Fokus Maharah Qira’ah & Kitabah (MI)',
  'Bahasa Arab — Mufradat, Hiwar & Tarkib Dasar (MI)',
];

const KELAS_BY_FASE: Record<FaseType, string[]> = {
  'Fase A': ['Kelas 1', 'Kelas 2'],
  'Fase B': ['Kelas 3', 'Kelas 4'],
  'Fase C': ['Kelas 5', 'Kelas 6'],
};

const ALL_PRESET_TOPICS = new Set(
  Object.values(ARABIC_MI_CURRICULUM_TOPICS).flatMap((sem) => [
    ...sem.Ganjil,
    ...sem.Genap,
  ])
);

export const ModuleGeneratorForm: React.FC<ModuleGeneratorFormProps> = ({
  profile,
  activeTopic,
  isGenerating,
  errorMessage,
  onGenerate,
  onOpenDocument,
}) => {
  const initialSemester: SemesterType = profile.semester || 'Ganjil';
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [fase, setFase] = useState<FaseType>('Fase B');
  const [kelas, setKelas] = useState('Kelas 4');
  const [semester, setSemester] = useState<SemesterType>(initialSemester);
  const [academicYear, setAcademicYear] = useState(profile.academicYear || '2026/2027');
  const [topic, setTopic] = useState(ARABIC_MI_CURRICULUM_TOPICS['Kelas 4'][initialSemester][0]);
  const [learningModel, setLearningModel] = useState('Problem Based Learning (PBL) & Deep Learning');
  const [pertemuanMode, setPertemuanMode] = useState<PertemuanMode>('1-3');
  const [duration, setDuration] = useState(
    '6 JP × 35 Menit = 210 Menit (Pertemuan 1, 2 & 3)'
  );
  const [selectedValues, setSelectedValues] = useState<string[]>(DIMENSI_PROFIL_LULUSAN_OPTIONS);
  const [notes, setNotes] = useState('');

  const currentClassTopics =
    ARABIC_MI_CURRICULUM_TOPICS[kelas] || ARABIC_MI_CURRICULUM_TOPICS['Kelas 4'];

  const handleFaseChange = (nextFase: FaseType) => {
    const nextKelas = KELAS_BY_FASE[nextFase][0];
    setFase(nextFase);
    setKelas(nextKelas);
    const nextTopics = ARABIC_MI_CURRICULUM_TOPICS[nextKelas][semester];
    setTopic(nextTopics[0]);
  };

  const handleKelasChange = (nextKelas: string) => {
    setKelas(nextKelas);
    const nextTopics = ARABIC_MI_CURRICULUM_TOPICS[nextKelas]?.[semester];
    if (nextTopics && nextTopics.length > 0 && (!topic.trim() || ALL_PRESET_TOPICS.has(topic))) {
      setTopic(nextTopics[0]);
    }
  };

  const handleSemesterChange = (nextSemester: SemesterType) => {
    setSemester(nextSemester);
    const nextTopics = ARABIC_MI_CURRICULUM_TOPICS[kelas]?.[nextSemester];
    if (nextTopics && nextTopics.length > 0 && (!topic.trim() || ALL_PRESET_TOPICS.has(topic))) {
      setTopic(nextTopics[0]);
    }
  };

  const handleSelectPresetTopic = (presetTopic: string, presetSemester: SemesterType) => {
    setTopic(presetTopic);
    setSemester(presetSemester);
  };

  const handlePertemuanModeChange = (nextMode: PertemuanMode) => {
    setPertemuanMode(nextMode);
    const config = PERTEMUAN_OPTIONS.find((item) => item.mode === nextMode);
    if (config && (!duration.trim() || PRESET_DURATIONS.has(duration))) {
      setDuration(config.duration);
    }
  };

  const toggleValue = (val: string) => {
    setSelectedValues((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const activePertemuan =
      PERTEMUAN_OPTIONS.find((item) => item.mode === pertemuanMode) ||
      PERTEMUAN_OPTIONS[3];
    await onGenerate({
      subject,
      fase,
      kelas,
      semester,
      academicYear,
      topic,
      learningModel,
      duration,
      pertemuanMode,
      pertemuanNumbers: activePertemuan.numbers,
      selectedValues,
      notes,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Generator Modul Ajar Deep Learning Bahasa Arab MI
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Susun Modul Ajar Bahasa Arab Pembelajaran Mendalam (4 Maharah: Istima’, Kalam, Qira’ah, Kitabah · Pertemuan 1, 2 &amp; 3), 8 Dimensi Profil Lulusan, dan 9 Lampiran Lengkap ber-Mufradat &amp; Hiwar berharakat.
          </p>
        </div>
        <div className="text-xs text-slate-500 shrink-0">
          <span>{profile.schoolName || 'Madrasah belum diisi'}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{profile.displayName || 'Guru Bahasa Arab MI'}</span>
        </div>
      </div>

      <div className="mt-5 p-4 sm:p-5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-bold text-[#0B5D44]">
            Format Resmi Deep Learning MI + 9 Lampiran Lengkap Siap Cetak
          </p>
          <p className="text-sm font-semibold text-slate-900 truncate">
            Aktif saat ini: {activeTopic}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Memuat Identitas Modul Ajar, Desain Pembelajaran (1–7), Pengalaman Belajar (Pertemuan 1, 2, atau 3), Asesmen Pembelajaran, Glosarium &amp; Pengesahan, serta Lampiran 1–9 siap cetak.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenDocument}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B5D44] bg-white hover:bg-emerald-50 border border-emerald-300 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          Buka Modul Ajar &amp; 9 Lampiran
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Row 1: Mapel, Fase, Kelas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mata Pelajaran (Jenjang MI)
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Fase Kurikulum Merdeka MI
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(['Fase A', 'Fase B', 'Fase C'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => handleFaseChange(f)}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    fase === f
                      ? 'bg-[#0B5D44] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jenjang Kelas MI
            </label>
            <select
              value={kelas}
              onChange={(e) => handleKelasChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            >
              {KELAS_BY_FASE[fase].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Materi Pilihan Kurmer (Semester 1 & 2) + Input Topik Custom */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pilih Materi Kurmer ({kelas} — Semester 1 &amp; 2)
              </label>
              <select
                value={ALL_PRESET_TOPICS.has(topic) ? topic : '__custom__'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__custom__') return;
                  const sem: SemesterType = currentClassTopics.Genap.includes(val)
                    ? 'Genap'
                    : 'Ganjil';
                  handleSelectPresetTopic(val, sem);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
              >
                <optgroup label={`${kelas} — Semester 1 (Ganjil)`}>
                  {currentClassTopics.Ganjil.map((item, idx) => (
                    <option key={item} value={item}>
                      Bab {idx + 1}: {item}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`${kelas} — Semester 2 (Genap)`}>
                  {currentClassTopics.Genap.map((item, idx) => (
                    <option key={item} value={item}>
                      Bab {idx + 4}: {item}
                    </option>
                  ))}
                </optgroup>
                {!ALL_PRESET_TOPICS.has(topic) && (
                  <option value="__custom__">Topik Kustom: {topic}</option>
                )}
              </select>
            </div>

            <div className="lg:col-span-7">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Materi Pelajaran / Topik (Dapat Diedit atau Ditulis Sendiri)
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Al-‘Unwan (العُنْوَانُ — Alamat Rumahku)..."
                className="w-full px-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#0B5D44] min-w-[138px]">
                Semester 1 (Ganjil):
              </span>
              {currentClassTopics.Ganjil.map((preset, idx) => {
                const selected = topic === preset && semester === 'Ganjil';
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPresetTopic(preset, 'Ganjil')}
                    className={`text-left px-2.5 py-1 rounded-lg border transition-colors ${
                      selected
                        ? 'bg-[#0B5D44] border-[#0B5D44] text-white font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300'
                    }`}
                  >
                    Bab {idx + 1}. {preset.length > 42 ? `${preset.slice(0, 42)}...` : preset}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-200/70">
              <span className="font-semibold text-amber-800 min-w-[138px]">
                Semester 2 (Genap):
              </span>
              {currentClassTopics.Genap.map((preset, idx) => {
                const selected = topic === preset && semester === 'Genap';
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPresetTopic(preset, 'Genap')}
                    className={`text-left px-2.5 py-1 rounded-lg border transition-colors ${
                      selected
                        ? 'bg-amber-700 border-amber-700 text-white font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300'
                    }`}
                  >
                    Bab {idx + 4}. {preset.length > 42 ? `${preset.slice(0, 42)}...` : preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 3: Pilihan Pertemuan (Pertemuan 1, 2, 3, atau Lengkap 1-3) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Pilih Pertemuan Pembelajaran (Pertemuan 1, 2, dan 3)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PERTEMUAN_OPTIONS.map((opt) => {
              const active = pertemuanMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => handlePertemuanModeChange(opt.mode)}
                  className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#0B5D44] border-[#0B5D44] text-white'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-emerald-50/60 hover:border-emerald-300'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 leading-snug ${
                      active ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {opt.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: Semester, Tahun Pelajaran, Model, Alokasi Waktu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => handleSemesterChange(e.target.value as SemesterType)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            >
              <option value="Ganjil">Semester 1 (Ganjil)</option>
              <option value="Genap">Semester 2 (Genap)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tahun Pelajaran
            </label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Model Pembelajaran
            </label>
            <select
              value={learningModel}
              onChange={(e) => setLearningModel(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            >
              <option value="Problem Based Learning (PBL) & Deep Learning">
                Problem Based Learning (PBL) &amp; Deep Learning
              </option>
              <option value="Project Based Learning (PjBL) & Deep Learning">
                Project Based Learning (PjBL) &amp; Deep Learning
              </option>
              <option value="Discovery Learning & Deep Learning">
                Discovery Learning &amp; Deep Learning
              </option>
              <option value="Cooperative Learning (Role Play Hiwar) & Deep Learning">
                Cooperative Learning (Role Play Hiwar) &amp; Deep Learning
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alokasi Waktu
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        {/* Row 4: Dimensi Profil Lulusan */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Dimensi Profil Lulusan
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {DIMENSI_PROFIL_LULUSAN_OPTIONS.map((val) => {
              const checked = selectedValues.includes(val);
              return (
                <label
                  key={val}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(val)}
                    className="w-3.5 h-3.5 accent-emerald-800 rounded shrink-0"
                  />
                  <span className="leading-snug">{val}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Row 5: Catatan Tambahan */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Catatan Khusus / Fokus Pembelajaran (Opsional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Sertakan permainan kartu mufradat bergambar dan proyek poster mini Gallery Walk..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
          />
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Output mencakup Modul Ajar Deep Learning (A–F) + 9 Lampiran Lengkap Siap Cetak.</span>
          </div>

          <button
            type="submit"
            disabled={isGenerating || !topic.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B5D44] hover:bg-emerald-900 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyusun Modul Deep Learning...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Buat Modul Ajar Deep Learning MI
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
