import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eraser,
  Move,
  PenTool,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Trash2,
  Upload,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  SignatureAssetsState,
  SignatureSlotKey,
  SignatureTint,
  StampTint,
  TeacherProfile,
} from '../types';
import {
  generateOfficialMadrasahStamp,
  processSignatureOrStamp,
  readFileAsDataUrl,
  thickenSignatureDataUrl,
} from '../utils/imageProcessing';
import { SignaturePadModal } from './SignaturePadModal';
import { StampCleanerModal } from './StampCleanerModal';
import { SignatureBlockPreview } from './SignatureBlockPreview';

interface SignatureStampStudioProps {
  assets: SignatureAssetsState;
  profile: TeacherProfile;
  onChange: (next: SignatureAssetsState) => void;
}

export const SignatureStampStudio: React.FC<SignatureStampStudioProps> = ({
  assets,
  profile,
  onChange,
}) => {
  const kepsekInputRef = useRef<HTMLInputElement | null>(null);
  const stempelInputRef = useRef<HTMLInputElement | null>(null);
  const guruInputRef = useRef<HTMLInputElement | null>(null);
  const settingsPanelRef = useRef<HTMLDivElement | null>(null);

  const [drawTarget, setDrawTarget] = useState<'kepsek' | 'guru' | null>(null);
  const [stampCleanerOpen, setStampCleanerOpen] = useState(false);
  const [activeObject, setActiveObject] = useState<SignatureSlotKey>(
    assets.stempelDataUrl ? 'stempel' : 'guru'
  );
  const [stampRotation, setStampRotation] = useState<number>(0);
  const [processingSlot, setProcessingSlot] = useState<SignatureSlotKey | null>(null);

  const hasAnyAsset = Boolean(
    assets.kepsekDataUrl || assets.stempelDataUrl || assets.guruDataUrl
  );

  const reprocessSlot = async (
    slot: SignatureSlotKey,
    rawUrl: string,
    overrides?: {
      autoRemoveBg?: boolean;
      tint?: SignatureTint | StampTint;
      enhanceContrast?: boolean;
      threshold?: number;
      rotation?: number;
    }
  ) => {
    if (!rawUrl) return;
    setProcessingSlot(slot);
    try {
      const autoRemoveBg = overrides?.autoRemoveBg ?? assets.autoRemoveBg;
      const isStamp = slot === 'stempel';
      const tint =
        overrides?.tint ??
        (slot === 'kepsek'
          ? assets.kepsekTint
          : slot === 'stempel'
            ? assets.stempelTint
            : assets.guruTint);
      const threshold =
        overrides?.threshold ?? (isStamp ? assets.stempelThreshold : 212);
      const rotation = isStamp ? (overrides?.rotation ?? stampRotation) : 0;

      const processed = await processSignatureOrStamp(rawUrl, {
        autoRemoveBg,
        threshold,
        despeckle: isStamp,
        enhanceContrast: overrides?.enhanceContrast ?? false,
        tint,
        maxWidth: isStamp ? 220 : 280,
        maxHeight: isStamp ? 220 : 140,
        rotation,
      });

      if (slot === 'kepsek') {
        onChange({
          ...assets,
          autoRemoveBg,
          kepsekRawUrl: rawUrl,
          kepsekDataUrl: processed,
          kepsekTint: tint as SignatureTint,
        });
      } else if (slot === 'stempel') {
        onChange({
          ...assets,
          autoRemoveBg,
          stempelRawUrl: rawUrl,
          stempelDataUrl: processed,
          stempelTint: tint as StampTint,
          stempelThreshold: threshold,
        });
      } else {
        onChange({
          ...assets,
          autoRemoveBg,
          guruRawUrl: rawUrl,
          guruDataUrl: processed,
          guruTint: tint as SignatureTint,
        });
      }
    } finally {
      setProcessingSlot(null);
    }
  };

  const handleFileUpload = async (
    slot: SignatureSlotKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const rawUrl = await readFileAsDataUrl(file);
    await reprocessSlot(slot, rawUrl, { enhanceContrast: true });
    setActiveObject(slot);
  };

  const handleThickenSlot = async (slot: 'kepsek' | 'guru') => {
    const currentUrl =
      slot === 'kepsek' ? assets.kepsekDataUrl : assets.guruDataUrl;
    if (!currentUrl) return;
    setProcessingSlot(slot);
    try {
      const thickened = await thickenSignatureDataUrl(currentUrl, 0.65);
      if (slot === 'kepsek') {
        onChange({
          ...assets,
          kepsekRawUrl: thickened,
          kepsekDataUrl: thickened,
        });
      } else {
        onChange({
          ...assets,
          guruRawUrl: thickened,
          guruDataUrl: thickened,
        });
      }
    } finally {
      setProcessingSlot(null);
    }
  };

  const handleToggleAutoBg = async (checked: boolean) => {
    const nextState = { ...assets, autoRemoveBg: checked };
    onChange(nextState);

    const updated = { ...nextState };
    if (assets.kepsekRawUrl) {
      updated.kepsekDataUrl = await processSignatureOrStamp(assets.kepsekRawUrl, {
        autoRemoveBg: checked,
        threshold: 212,
        despeckle: false,
        enhanceContrast: false,
        tint: assets.kepsekTint,
        maxWidth: 280,
        maxHeight: 140,
      });
    }
    if (assets.stempelRawUrl) {
      updated.stempelDataUrl = await processSignatureOrStamp(assets.stempelRawUrl, {
        autoRemoveBg: checked,
        threshold: assets.stempelThreshold,
        despeckle: true,
        enhanceContrast: false,
        tint: assets.stempelTint,
        maxWidth: 220,
        maxHeight: 220,
      });
    }
    if (assets.guruRawUrl) {
      updated.guruDataUrl = await processSignatureOrStamp(assets.guruRawUrl, {
        autoRemoveBg: checked,
        threshold: 212,
        despeckle: false,
        enhanceContrast: false,
        tint: assets.guruTint,
        maxWidth: 280,
        maxHeight: 140,
      });
    }
    onChange(updated);
  };

  const handleDeleteSlot = (slot: SignatureSlotKey) => {
    if (slot === 'kepsek') {
      onChange({ ...assets, kepsekDataUrl: '', kepsekRawUrl: '', kepsekTint: 'original' });
    } else if (slot === 'stempel') {
      onChange({ ...assets, stempelDataUrl: '', stempelRawUrl: '', stempelTint: 'original' });
    } else {
      onChange({ ...assets, guruDataUrl: '', guruRawUrl: '', guruTint: 'original' });
    }
  };

  const currentPos =
    activeObject === 'kepsek'
      ? assets.kepsekPos
      : activeObject === 'stempel'
        ? assets.stempelPos
        : assets.guruPos;

  const updatePos = (patch: Partial<typeof currentPos>) => {
    if (activeObject === 'kepsek') {
      onChange({ ...assets, kepsekPos: { ...assets.kepsekPos, ...patch } });
    } else if (activeObject === 'stempel') {
      onChange({ ...assets, stempelPos: { ...assets.stempelPos, ...patch } });
    } else {
      onChange({ ...assets, guruPos: { ...assets.guruPos, ...patch } });
    }
  };

  const handleResetAllPositions = () => {
    setStampRotation(0);
    onChange({
      ...assets,
      kepsekPos: { scale: 100, offsetX: 0, offsetY: 0 },
      stempelPos: { scale: 100, offsetX: 0, offsetY: 0, opacity: 0.88 },
      guruPos: { scale: 100, offsetX: 0, offsetY: 0 },
    });
    if (assets.stempelRawUrl || assets.stempelDataUrl) {
      reprocessSlot('stempel', assets.stempelRawUrl || assets.stempelDataUrl, {
        rotation: 0,
      });
    }
  };

  const handleGenerateOfficialStamp = async () => {
    const generated = generateOfficialMadrasahStamp(
      profile.schoolName || 'MIN 3 SAROLANGUN',
      profile.city || 'SAROLANGUN'
    );
    if (!generated) return;
    setStampRotation(0);
    setActiveObject('stempel');
    await reprocessSlot('stempel', generated, {
      autoRemoveBg: false,
      enhanceContrast: false,
      tint: assets.stempelTint,
      rotation: 0,
    });
  };

  const openStampSettings = () => {
    setActiveObject('stempel');
    settingsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="bg-[#F2F7F4] border border-[#D4E2DA] rounded-2xl p-4 sm:p-5">
      {/* Header Row matching original screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4">
        <div>
          <h3 className="text-sm sm:text-[15px] font-bold text-slate-900">
            TTD Kepala Sekolah, Stempel Sekolah & TTD Guru Mapel
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            Otomatis menyatu rapi tanpa kotak latar di Lembar Pengesahan, Absensi, Nilai KKTP, PDF & Word.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer shrink-0 select-none pt-0.5">
          <input
            type="checkbox"
            checked={assets.autoRemoveBg}
            onChange={(e) => handleToggleAutoBg(e.target.checked)}
            className="w-4 h-4 accent-[#0284C7] rounded cursor-pointer"
          />
          <span>Hapus latar kertas otomatis</span>
        </label>
      </div>

      {/* Three Signature / Stamp Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Card 1: TTD Kepala Sekolah */}
        <div className="border border-[#DCE6E0] rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <PenTool className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>TTD Kepala Sekolah</span>
              </div>
              {assets.kepsekDataUrl && (
                <button
                  type="button"
                  onClick={() => handleDeleteSlot('kepsek')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-500 hover:text-rose-700 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus
                </button>
              )}
            </div>

            <div className="h-24 rounded-lg border border-slate-200/90 bg-[#F8FAF9] flex items-center justify-center p-2 mb-3 overflow-hidden">
              {processingSlot === 'kepsek' ? (
                <span className="text-xs text-slate-400">Memproses...</span>
              ) : assets.kepsekDataUrl ? (
                <img
                  src={assets.kepsekDataUrl}
                  alt="TTD Kepala Sekolah"
                  className="max-h-20 max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Belum ada TTD Kepsek</span>
              )}
            </div>
          </div>

          <div>
            <input
              ref={kepsekInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload('kepsek', e)}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => kepsekInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-900 bg-[#EFF7F3] border border-[#B9D9C8] hover:bg-[#E1F0E8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                {assets.kepsekDataUrl ? 'Ganti' : 'Upload'}
              </button>
              <button
                type="button"
                onClick={() => setDrawTarget('kepsek')}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PenTool className="w-3.5 h-3.5" />
                Tulis
              </button>
            </div>

            {assets.kepsekDataUrl && (
              <div className="flex items-center justify-between gap-1.5 mt-2.5 pt-2 border-t border-slate-100 text-[11px]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('kepsek', assets.kepsekRawUrl || assets.kepsekDataUrl, {
                        enhanceContrast: true,
                      })
                    }
                    className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-medium whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3 h-3" />
                    Rapikan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThickenSlot('kepsek')}
                    className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-950 font-semibold whitespace-nowrap shrink-0"
                    title="Tebalkan sedikit garis TTD Kepala Sekolah"
                  >
                    <PenTool className="w-3 h-3" />
                    Tebalkan
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('kepsek', assets.kepsekRawUrl || assets.kepsekDataUrl, {
                        tint: assets.kepsekTint === 'black' ? 'original' : 'black',
                      })
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                      assets.kepsekTint === 'black'
                        ? 'bg-slate-200 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-slate-900" />
                    Hitam
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('kepsek', assets.kepsekRawUrl || assets.kepsekDataUrl, {
                        tint: assets.kepsekTint === 'blue' ? 'original' : 'blue',
                      })
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                      assets.kepsekTint === 'blue'
                        ? 'bg-blue-100 text-blue-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Biru
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Stempel Sekolah */}
        <div className="border border-[#DCE6E0] rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Stamp className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Stempel Sekolah</span>
              </div>
              {assets.stempelDataUrl && (
                <button
                  type="button"
                  onClick={() => handleDeleteSlot('stempel')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-500 hover:text-rose-700 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus
                </button>
              )}
            </div>

            <div className="h-24 rounded-lg border border-slate-200/90 bg-[#F8FAF9] flex items-center justify-center p-2 mb-3 overflow-hidden">
              {processingSlot === 'stempel' ? (
                <span className="text-xs text-slate-400">Memproses...</span>
              ) : assets.stempelDataUrl ? (
                <img
                  src={assets.stempelDataUrl}
                  alt="Stempel Sekolah"
                  className="max-h-20 max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Belum ada Stempel</span>
              )}
            </div>
          </div>

          <div>
            <input
              ref={stempelInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload('stempel', e)}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => stempelInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-900 bg-[#EFF7F3] border border-[#B9D9C8] hover:bg-[#E1F0E8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                {assets.stempelDataUrl ? 'Ganti' : 'Upload'}
              </button>
              <button
                type="button"
                onClick={handleGenerateOfficialStamp}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-violet-900 bg-violet-50 border border-violet-200 hover:bg-violet-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Stamp className="w-3.5 h-3.5" />
                Buat Otomatis
              </button>
            </div>

            {assets.stempelDataUrl && (
              <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('stempel', assets.stempelRawUrl || assets.stempelDataUrl, {
                        enhanceContrast: true,
                      })
                    }
                    className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-medium whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3 h-3" />
                    Rapikan
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        reprocessSlot('stempel', assets.stempelRawUrl || assets.stempelDataUrl, {
                          tint: assets.stempelTint === 'purple' ? 'original' : 'purple',
                        })
                      }
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                        assets.stempelTint === 'purple'
                          ? 'bg-violet-100 text-violet-900 font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-violet-700" />
                      Ungu
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reprocessSlot('stempel', assets.stempelRawUrl || assets.stempelDataUrl, {
                          tint: assets.stempelTint === 'blue' ? 'original' : 'blue',
                        })
                      }
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                        assets.stempelTint === 'blue'
                          ? 'bg-blue-100 text-blue-900 font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                      Biru
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={openStampSettings}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-emerald-950 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors leading-tight"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Pengaturan Stempel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStampCleanerOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-[11px] font-medium text-amber-950 bg-[#FDF7E7] border border-[#EAD49A] hover:bg-[#FAF0D4] rounded-lg transition-colors leading-tight"
                  >
                    <Eraser className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span className="text-center">Hapus Noda & Atur Kebersihan</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card 3: TTD Guru Mapel */}
        <div className="border border-[#DCE6E0] rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>TTD Guru Mapel</span>
              </div>
              {assets.guruDataUrl && (
                <button
                  type="button"
                  onClick={() => handleDeleteSlot('guru')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-500 hover:text-rose-700 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus
                </button>
              )}
            </div>

            <div className="h-24 rounded-lg border border-slate-200/90 bg-[#F8FAF9] flex items-center justify-center p-2 mb-3 overflow-hidden">
              {processingSlot === 'guru' ? (
                <span className="text-xs text-slate-400">Memproses...</span>
              ) : assets.guruDataUrl ? (
                <img
                  src={assets.guruDataUrl}
                  alt="TTD Guru Mapel"
                  className="max-h-20 max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Belum ada TTD Guru</span>
              )}
            </div>
          </div>

          <div>
            <input
              ref={guruInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload('guru', e)}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => guruInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-900 bg-[#EFF7F3] border border-[#B9D9C8] hover:bg-[#E1F0E8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                {assets.guruDataUrl ? 'Ganti' : 'Upload'}
              </button>
              <button
                type="button"
                onClick={() => setDrawTarget('guru')}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PenTool className="w-3.5 h-3.5" />
                Tulis
              </button>
            </div>

            {assets.guruDataUrl && (
              <div className="flex items-center justify-between gap-1.5 mt-2.5 pt-2 border-t border-slate-100 text-[11px]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('guru', assets.guruRawUrl || assets.guruDataUrl, {
                        enhanceContrast: true,
                      })
                    }
                    className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-medium whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3 h-3" />
                    Rapikan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThickenSlot('guru')}
                    className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-950 font-semibold whitespace-nowrap shrink-0"
                    title="Tebalkan sedikit garis TTD Guru Mapel"
                  >
                    <PenTool className="w-3 h-3" />
                    Tebalkan
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('guru', assets.guruRawUrl || assets.guruDataUrl, {
                        tint: assets.guruTint === 'black' ? 'original' : 'black',
                      })
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                      assets.guruTint === 'black'
                        ? 'bg-slate-200 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-slate-900" />
                    Hitam
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      reprocessSlot('guru', assets.guruRawUrl || assets.guruDataUrl, {
                        tint: assets.guruTint === 'blue' ? 'original' : 'blue',
                      })
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                      assets.guruTint === 'blue'
                        ? 'bg-blue-100 text-blue-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Biru
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Positioning & Scale Section matching screenshot layout */}
      <div ref={settingsPanelRef} className="mt-4 border border-[#DCE6E0] rounded-xl p-4 bg-white">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Move className="w-3.5 h-3.5 text-slate-700" />
          <span>
            {activeObject === 'stempel'
              ? 'Pengaturan Stempel, Posisi & Ukuran'
              : 'Atur Posisi & Ukuran TTD / Stempel'}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Pilih objek, lalu atur posisi, ukuran, transparansi, kemiringan, atau warna tinta stempel.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetAllPositions}
            disabled={!hasAnyAsset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-[#F8FAF9] border border-slate-200 hover:bg-slate-100 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Semua
          </button>
          {assets.stempelDataUrl && activeObject !== 'stempel' && (
            <button
              type="button"
              onClick={openStampSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Buka Pengaturan Stempel
            </button>
          )}
        </div>

        {!hasAnyAsset ? (
          <div className="mt-3 py-3 px-4 rounded-lg border border-slate-200 bg-[#F8FAF9] text-center text-xs text-slate-500">
            Upload, buat otomatis, atau tulis minimal satu TTD / Stempel di atas untuk mulai mengatur posisi dan ukurannya.
          </div>
        ) : (
          <div className="mt-3 space-y-4">
            {/* Object Selector Tabs */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'kepsek', label: 'TTD Kepsek' },
                  { id: 'stempel', label: 'Pengaturan Stempel' },
                  { id: 'guru', label: 'TTD Guru' },
                ] as const
              ).map((tab) => {
                const isActive = activeObject === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveObject(tab.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-[#0B5D44] text-white border-[#0B5D44]'
                        : 'bg-[#F8FAF9] text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Sliders & Nudge Controls + Live Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5 bg-[#FAFBFB] border border-slate-200 rounded-xl p-3.5 space-y-3">
                {activeObject === 'stempel' && assets.stempelDataUrl && (
                  <div className="pb-2.5 border-b border-slate-200 space-y-2">
                    <span className="block text-[11px] font-bold text-emerald-900">
                      Posisi Cepat Stempel
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { label: 'Kiri TTD (Resmi)', x: 0, y: 0 },
                        { label: 'Agak Kiri', x: -12, y: -2 },
                        { label: 'Tengah TTD', x: 24, y: 0 },
                        { label: 'Kanan TTD', x: 52, y: 0 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => updatePos({ offsetX: preset.x, offsetY: preset.y })}
                          className="px-2 py-1 text-[11px] font-medium bg-white border border-slate-200 hover:border-emerald-600 hover:text-emerald-900 rounded-md transition-colors text-center"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>{activeObject === 'stempel' ? 'Ukuran Stempel' : 'Ukuran Objek'}</span>
                    <span className="font-mono-tabular text-emerald-800">{currentPos.scale}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updatePos({ scale: Math.max(40, currentPos.scale - 5) })}
                      aria-label="Perkecil objek"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min={40}
                      max={180}
                      value={currentPos.scale}
                      onChange={(e) => updatePos({ scale: Number(e.target.value) })}
                      className="flex-1 accent-[#0B5D44]"
                    />
                    <button
                      type="button"
                      onClick={() => updatePos({ scale: Math.min(180, currentPos.scale + 5) })}
                      aria-label="Perbesar objek"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Geser Kiri / Kanan</span>
                    <span className="font-mono-tabular text-emerald-800">{currentPos.offsetX} px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updatePos({ offsetX: Math.max(-90, currentPos.offsetX - 4) })}
                      aria-label="Geser ke kiri"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min={-90}
                      max={90}
                      value={currentPos.offsetX}
                      onChange={(e) => updatePos({ offsetX: Number(e.target.value) })}
                      className="flex-1 accent-[#0B5D44]"
                    />
                    <button
                      type="button"
                      onClick={() => updatePos({ offsetX: Math.min(90, currentPos.offsetX + 4) })}
                      aria-label="Geser ke kanan"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Geser Atas / Bawah</span>
                    <span className="font-mono-tabular text-emerald-800">{currentPos.offsetY} px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updatePos({ offsetY: Math.max(-60, currentPos.offsetY - 4) })}
                      aria-label="Geser ke atas"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min={-60}
                      max={60}
                      value={currentPos.offsetY}
                      onChange={(e) => updatePos({ offsetY: Number(e.target.value) })}
                      className="flex-1 accent-[#0B5D44]"
                    />
                    <button
                      type="button"
                      onClick={() => updatePos({ offsetY: Math.min(60, currentPos.offsetY + 4) })}
                      aria-label="Geser ke bawah"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {activeObject === 'stempel' && (
                  <>
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                        <span>Transparansi Tinta Stempel</span>
                        <span className="font-mono-tabular text-emerald-800">
                          {Math.round((assets.stempelPos.opacity ?? 0.88) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        value={Math.round((assets.stempelPos.opacity ?? 0.88) * 100)}
                        onChange={(e) => updatePos({ opacity: Number(e.target.value) / 100 })}
                        className="w-full accent-[#0B5D44]"
                      />
                    </div>

                    {assets.stempelDataUrl && (
                      <>
                        <div>
                          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
                            <span className="inline-flex items-center gap-1">
                              <RotateCw className="w-3 h-3 text-slate-600" />
                              Putar Kemiringan Stempel
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono-tabular text-emerald-800">{stampRotation}°</span>
                              {stampRotation !== 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setStampRotation(0);
                                    reprocessSlot(
                                      'stempel',
                                      assets.stempelRawUrl || assets.stempelDataUrl,
                                      { rotation: 0 }
                                    );
                                  }}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold"
                                >
                                  0°
                                </button>
                              )}
                            </div>
                          </div>
                          <input
                            type="range"
                            min={-30}
                            max={30}
                            value={stampRotation}
                            onChange={(e) => {
                              const deg = Number(e.target.value);
                              setStampRotation(deg);
                              reprocessSlot(
                                'stempel',
                                assets.stempelRawUrl || assets.stempelDataUrl,
                                { rotation: deg }
                              );
                            }}
                            className="w-full accent-[#0B5D44]"
                          />
                        </div>

                        <div className="pt-2 border-t border-slate-200 space-y-2">
                          <span className="block text-[11px] font-bold text-slate-700">
                            Warna Tinta &amp; Kebersihan Stempel
                          </span>
                          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                            {(
                              [
                                { id: 'original', label: 'Asli' },
                                { id: 'purple', label: 'Ungu' },
                                { id: 'blue', label: 'Biru' },
                              ] as const
                            ).map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() =>
                                  reprocessSlot(
                                    'stempel',
                                    assets.stempelRawUrl || assets.stempelDataUrl,
                                    { tint: t.id }
                                  )
                                }
                                className={`py-1 px-2 rounded-md border font-medium transition-colors ${
                                  assets.stempelTint === t.id
                                    ? 'bg-[#0B5D44] text-white border-[#0B5D44]'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setStampCleanerOpen(true)}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-amber-950 bg-[#FDF7E7] border border-[#EAD49A] hover:bg-[#FAF0D4] rounded-lg transition-colors"
                          >
                            <Eraser className="w-3.5 h-3.5 text-amber-700" />
                            Hapus Noda &amp; Bersihkan Latar Stempel
                          </button>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              <div className="lg:col-span-7 bg-[#FAFBFB] border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-semibold text-slate-500 mb-2">
                  Pratinjau Langsung di Lembar Pengesahan
                </p>
                <SignatureBlockPreview
                  profile={profile}
                  assets={assets}
                  subject="Bahasa Arab (MI)"
                  compact
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Draw Signature Modal */}
      <SignaturePadModal
        isOpen={drawTarget !== null}
        title={drawTarget === 'kepsek' ? 'TTD Kepala Sekolah' : 'TTD Guru Mapel'}
        onClose={() => setDrawTarget(null)}
        onSave={(dataUrl) => {
          if (drawTarget) {
            reprocessSlot(drawTarget, dataUrl, {
              autoRemoveBg: false,
              enhanceContrast: true,
            });
            setActiveObject(drawTarget);
          }
        }}
      />

      {/* Stamp Cleaner Modal */}
      <StampCleanerModal
        isOpen={stampCleanerOpen}
        rawStampUrl={assets.stempelRawUrl || assets.stempelDataUrl}
        initialThreshold={assets.stempelThreshold}
        initialTint={assets.stempelTint}
        autoRemoveBg={assets.autoRemoveBg}
        onClose={() => setStampCleanerOpen(false)}
        onApply={(processedUrl, nextThreshold) => {
          onChange({
            ...assets,
            stempelDataUrl: processedUrl,
            stempelThreshold: nextThreshold,
          });
        }}
      />
    </div>
  );
};
