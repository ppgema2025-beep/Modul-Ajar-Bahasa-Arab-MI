import React, { useEffect, useState } from 'react';
import type { SignatureAssetsState, TeacherProfile } from '../types';
import { thickenSignatureDataUrl } from '../utils/imageProcessing';

interface SignatureBlockPreviewProps {
  profile: TeacherProfile;
  assets: SignatureAssetsState;
  subject: string;
  compact?: boolean;
}

export const SignatureBlockPreview: React.FC<SignatureBlockPreviewProps> = ({
  profile,
  assets,
  subject,
  compact = false,
}) => {
  const [boldKepsekUrl, setBoldKepsekUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    if (!assets.kepsekDataUrl) {
      setBoldKepsekUrl('');
      return;
    }
    void thickenSignatureDataUrl(assets.kepsekDataUrl, 0.65)
      .then((url) => {
        if (!cancelled) setBoldKepsekUrl(url);
      })
      .catch(() => {
        if (!cancelled) setBoldKepsekUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [assets.kepsekDataUrl]);

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const baseSigWidth = compact ? 108 : 128;
  const baseStampWidth = compact ? 74 : 88;
  const maxItemHeight = compact ? 66 : 84;
  const kepsekBaseLeft = compact ? 20 : 24;
  const stempelBaseLeft = compact ? 2 : 4;
  const guruBaseLeft = compact ? 6 : 8;

  const formatNip = (raw?: string, fallback?: string) => {
    const val = (raw ?? fallback ?? '-').trim();
    if (!val || val === '-') return 'NIP. -';
    return /^nip\b/i.test(val) ? val : `NIP. ${val}`;
  };

  return (
    <div
      data-pdf-avoid-break="true"
      className={`grid grid-cols-2 gap-6 sm:gap-8 text-left text-slate-900 print-break-inside-avoid ${
        compact ? 'text-xs pt-1 pl-3 pr-2' : 'text-xs sm:text-sm pt-1.5 pl-6 sm:pl-8 pr-2'
      }`}
    >
      {/* Kolom Kiri: Kepala Madrasah */}
      <div className="flex flex-col items-start text-left min-w-0">
        <div className="min-h-[2.75rem] leading-relaxed mb-0.5">
          <p className="text-left">Mengetahui,</p>
          <p className="text-left">Kepala {profile.schoolName || 'Madrasah'}</p>
        </div>

        <div
          data-signature-stage="kepsek"
          className={`relative w-full overflow-visible ${
            compact ? 'h-[70px] mt-0.5 mb-0.5' : 'h-[86px] mt-0.5 mb-1'
          }`}
        >
          {assets.kepsekDataUrl && (
            <img
              src={boldKepsekUrl || assets.kepsekDataUrl}
              alt="TTD Kepala Sekolah"
              data-sig-layer="kepsek"
              data-sig-align="left"
              data-sig-thickened={boldKepsekUrl ? '1' : '0'}
              style={{
                position: 'absolute',
                left: `${kepsekBaseLeft}px`,
                top: '50%',
                width: `${Math.round(baseSigWidth * (assets.kepsekPos.scale / 100))}px`,
                maxHeight: `${maxItemHeight}px`,
                transform: `translate(${assets.kepsekPos.offsetX}px, calc(-50% + ${assets.kepsekPos.offsetY}px))`,
              }}
              className="z-10 object-contain object-left pointer-events-none select-none mix-blend-multiply"
            />
          )}
          {assets.stempelDataUrl && (
            <img
              src={assets.stempelDataUrl}
              alt="Stempel Sekolah"
              data-sig-layer="stempel"
              data-sig-align="center"
              style={{
                position: 'absolute',
                left: `${stempelBaseLeft}px`,
                top: '50%',
                width: `${Math.round(baseStampWidth * (assets.stempelPos.scale / 100))}px`,
                maxHeight: `${maxItemHeight}px`,
                transform: `translate(${assets.stempelPos.offsetX}px, calc(-50% + ${assets.stempelPos.offsetY}px))`,
                opacity: assets.stempelPos.opacity ?? 0.88,
              }}
              className="z-20 object-contain object-center pointer-events-none select-none mix-blend-multiply"
            />
          )}
        </div>

        <div className="mt-0.5 leading-snug">
          <p className="font-bold underline underline-offset-4 text-left">
            {profile.principalName || 'Nama Kepala Madrasah'}
          </p>
          <p className="mt-1 text-slate-800 tabular-nums text-left">
            {formatNip(profile.principalNip, '197503032005022002')}
          </p>
        </div>
      </div>

      {/* Kolom Kanan: Guru Mata Pelajaran */}
      <div
        className={`flex flex-col items-start text-left min-w-0 ${
          compact ? 'pl-3' : 'pl-4 sm:pl-8'
        }`}
      >
        <div className="min-h-[2.75rem] leading-relaxed mb-0.5">
          <p className="text-left">
            {profile.city || 'Indonesia'}, {todayStr}
          </p>
          <p className="text-left">Guru {subject}</p>
        </div>

        <div
          data-signature-stage="guru"
          className={`relative w-full overflow-visible ${
            compact ? 'h-[70px] mt-0.5 mb-0.5' : 'h-[86px] mt-0.5 mb-1'
          }`}
        >
          {assets.guruDataUrl && (
            <img
              src={assets.guruDataUrl}
              alt="TTD Guru Mapel"
              data-sig-layer="guru"
              data-sig-align="left"
              style={{
                position: 'absolute',
                left: `${guruBaseLeft}px`,
                top: '50%',
                width: `${Math.round(baseSigWidth * (assets.guruPos.scale / 100))}px`,
                maxHeight: `${maxItemHeight}px`,
                transform: `translate(${assets.guruPos.offsetX}px, calc(-50% + ${assets.guruPos.offsetY}px))`,
              }}
              className="z-10 object-contain object-left pointer-events-none select-none mix-blend-multiply"
            />
          )}
        </div>

        <div className="mt-0.5 leading-snug">
          <p className="font-bold underline underline-offset-4 text-left">
            {profile.displayName || 'Nama Guru Mapel'}
          </p>
          <p className="mt-1 text-slate-800 tabular-nums text-left">
            {formatNip(profile.nip, '-')}
          </p>
        </div>
      </div>
    </div>
  );
};
