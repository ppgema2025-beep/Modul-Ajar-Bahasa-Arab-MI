import React, { useState } from 'react';
import { CheckCircle2, CloudUpload, LogIn, User } from 'lucide-react';
import type { SignatureAssetsState, TeacherProfile } from '../types';
import { SignatureStampStudio } from './SignatureStampStudio';

interface TeacherProfilePanelProps {
  profile: TeacherProfile;
  assets: SignatureAssetsState;
  isSignedIn: boolean;
  isSaving: boolean;
  onProfileChange: (next: TeacherProfile) => void;
  onAssetsChange: (next: SignatureAssetsState) => void;
  onSaveAll: () => Promise<void>;
  onSignIn: () => Promise<void>;
}

const DEFAULT_AVATAR_PATH = '/assets/aistudio/WhatsApp_Image_2026-11-06_at_14.02.52_13a10164_13a10164.jpeg';

export const TeacherProfilePanel: React.FC<TeacherProfilePanelProps> = ({
  profile,
  assets,
  isSignedIn,
  isSaving,
  onProfileChange,
  onAssetsChange,
  onSaveAll,
  onSignIn,
}) => {
  const [imgError, setImgError] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    await onSaveAll();
    setSavedMsg('Profil sekolah, TTD & Stempel tersimpan.');
    setTimeout(() => setSavedMsg(null), 3500);
  };

  const avatarSrc = profile.photoUrl || DEFAULT_AVATAR_PATH;

  return (
    <div className="space-y-6">
      {/* Identitas Guru & Sekolah */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
              {!imgError && avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={`Foto profil ${profile.displayName || 'Guru Bahasa Arab MI'}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Identitas Guru, Kepala Sekolah & Satuan Pendidikan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Data ini otomatis mengisi kop surat, informasi umum Modul Ajar, dan Lembar Pengesahan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk Akun Guru
              </button>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {isSaving ? 'Menyimpan...' : 'Simpan Profil & TTD'}
            </button>
          </div>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap & Gelar Guru
            </label>
            <input
              type="text"
              required
              value={profile.displayName}
              onChange={(e) => onProfileChange({ ...profile, displayName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              NIP / NUPTK Guru
            </label>
            <input
              type="text"
              value={profile.nip}
              onChange={(e) => onProfileChange({ ...profile, nip: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jabatan
            </label>
            <input
              type="text"
              value={profile.jabatan}
              onChange={(e) => onProfileChange({ ...profile, jabatan: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sekolah / Madrasah
            </label>
            <input
              type="text"
              required
              value={profile.schoolName}
              onChange={(e) => onProfileChange({ ...profile, schoolName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              NPSN Sekolah
            </label>
            <input
              type="text"
              value={profile.npsn}
              onChange={(e) => onProfileChange({ ...profile, npsn: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kota / Kabupaten (untuk Tanggal TTD)
            </label>
            <input
              type="text"
              value={profile.city}
              onChange={(e) => onProfileChange({ ...profile, city: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Lengkap Sekolah
            </label>
            <input
              type="text"
              value={profile.schoolAddress}
              onChange={(e) => onProfileChange({ ...profile, schoolAddress: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Kepala Sekolah
            </label>
            <input
              type="text"
              value={profile.principalName}
              onChange={(e) => onProfileChange({ ...profile, principalName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              NIP Kepala Sekolah
            </label>
            <input
              type="text"
              value={profile.principalNip}
              onChange={(e) => onProfileChange({ ...profile, principalNip: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tahun Ajaran Aktif
            </label>
            <input
              type="text"
              value={profile.academicYear}
              onChange={(e) => onProfileChange({ ...profile, academicYear: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>
      </form>

      {/* Embedded TTD & Stempel Studio */}
      <SignatureStampStudio
        assets={assets}
        profile={profile}
        onChange={onAssetsChange}
      />
    </div>
  );
};
