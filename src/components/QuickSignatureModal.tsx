import React from 'react';
import { CloudUpload, X } from 'lucide-react';
import type { SignatureAssetsState, TeacherProfile } from '../types';
import { SignatureStampStudio } from './SignatureStampStudio';

interface QuickSignatureModalProps {
  isOpen: boolean;
  profile: TeacherProfile;
  assets: SignatureAssetsState;
  isSaving: boolean;
  onProfileChange: (next: TeacherProfile) => void;
  onAssetsChange: (next: SignatureAssetsState) => void;
  onSaveAndClose: () => Promise<void>;
  onClose: () => void;
}

export const QuickSignatureModal: React.FC<QuickSignatureModalProps> = ({
  isOpen,
  profile,
  assets,
  isSaving,
  onProfileChange,
  onAssetsChange,
  onSaveAndClose,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-4">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Identitas Kepala Sekolah, Guru, TTD & Stempel
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung tampil di Lembar Pengesahan, Absensi, Nilai KKTP, PDF & Word.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal TTD dan stempel"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* School & Principal Fields right above the TTD & Stempel Box matching screenshot 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sekolah / Madrasah
            </label>
            <input
              type="text"
              value={profile.schoolName}
              onChange={(e) => onProfileChange({ ...profile, schoolName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Guru Mapel
            </label>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => onProfileChange({ ...profile, displayName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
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
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-700"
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
              placeholder="NIP. 197503032005022002"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl font-mono-tabular focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        <SignatureStampStudio
          assets={assets}
          profile={profile}
          onChange={onAssetsChange}
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveAndClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 rounded-lg transition-colors"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            {isSaving ? 'Menyimpan...' : 'Simpan & Terapkan'}
          </button>
        </div>
      </div>
    </div>
  );
};
