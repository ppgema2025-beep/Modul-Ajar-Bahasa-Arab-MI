import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  FolderOpen,
  Lock,
  LogIn,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type { SavedModuleRecord, TeacherProfile } from '../types';

interface ModuleArchivePanelProps {
  modules: SavedModuleRecord[];
  teachers: TeacherProfile[];
  isAdmin: boolean;
  isSignedIn: boolean;
  isLoading: boolean;
  onSignIn: () => Promise<void>;
  onOpenModule: (mod: SavedModuleRecord) => void;
  onToggleStatus: (mod: SavedModuleRecord) => Promise<void>;
  onDeleteModule: (mod: SavedModuleRecord) => Promise<void>;
  onToggleTeacherRole: (teacher: TeacherProfile) => Promise<void>;
}

export const ModuleArchivePanel: React.FC<ModuleArchivePanelProps> = ({
  modules,
  teachers,
  isAdmin,
  isSignedIn,
  isLoading,
  onSignIn,
  onOpenModule,
  onToggleStatus,
  onDeleteModule,
  onToggleTeacherRole,
}) => {
  const [subTab, setSubTab] = useState<'modules' | 'teachers'>('modules');
  const [searchTerm, setSearchTerm] = useState('');
  const [faseFilter, setFaseFilter] = useState<'ALL' | 'Fase A' | 'Fase B' | 'Fase C'>('ALL');

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return modules.filter((m) => {
      const matchFase = faseFilter === 'ALL' || m.fase === faseFilter;
      const matchSearch =
        !term ||
        m.topic.toLowerCase().includes(term) ||
        m.subject.toLowerCase().includes(term) ||
        m.kelas.toLowerCase().includes(term) ||
        m.authorName.toLowerCase().includes(term);
      return matchFase && matchSearch;
    });
  }, [modules, searchTerm, faseFilter]);

  if (!isSignedIn) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-5 h-5 text-emerald-800" />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Arsip Terpusat & Manajemen Akun Guru
        </h2>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          Masuk dengan akun Google guru untuk menyimpan Modul Ajar, LKPD, 10 Lampiran, serta aset TTD & Stempel secara terpusat lintas perangkat.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl transition-colors"
        >
          <LogIn className="w-4 h-4" />
          Masuk dengan Google
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {subTab === 'modules' ? 'Arsip Modul Ajar Terpusat' : 'Manajemen Akun Guru'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {subTab === 'modules'
              ? `${modules.length} perangkat ajar tersimpan aman di penyimpanan terpusat.`
              : `${teachers.length} akun guru terdaftar pada sistem sekolah.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setSubTab('modules')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  subTab === 'modules'
                    ? 'bg-[#0B5D44] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Arsip Modul
              </button>
              <button
                type="button"
                onClick={() => setSubTab('teachers')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  subTab === 'teachers'
                    ? 'bg-[#0B5D44] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Akun Guru
              </button>
            </div>
          )}

          {subTab === 'modules' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari topik, guru, atau kelas..."
                  className="pl-9 pr-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700 w-52"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                {(['ALL', 'Fase A', 'Fase B', 'Fase C'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFaseFilter(f)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      faseFilter === f
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f === 'ALL' ? 'Semua' : f}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {subTab === 'modules' ? (
        isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Belum ada Modul Ajar yang cocok. Buat modul baru melalui menu Generator lalu simpan ke arsip.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {filtered.map((mod) => (
              <div
                key={mod.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{mod.topic}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    <span>{mod.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.fase} ({mod.kelas})</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className={mod.status === 'final' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-medium'}>
                      {mod.status === 'final' ? 'Final / Disahkan' : 'Draf'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenModule(mod)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Buka
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(mod)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
                    {mod.status === 'final' ? 'Jadikan Draf' : 'Sahkan Final'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteModule(mod)}
                    aria-label="Hapus modul"
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {teachers.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Belum ada akun guru lain yang tersimpan.
            </div>
          ) : (
            teachers.map((t) => (
              <div
                key={t.uid}
                className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{t.displayName}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span>{t.email}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.schoolName || 'Sekolah belum diisi'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">NIP. {t.nip || '-'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-slate-600">
                    Peran: <strong>{t.role === 'admin' ? 'Admin' : 'Guru'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleTeacherRole(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                    {t.role === 'admin' ? 'Set Guru' : 'Jadikan Admin'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
