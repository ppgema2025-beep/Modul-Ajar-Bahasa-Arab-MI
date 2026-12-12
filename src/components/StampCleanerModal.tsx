import React, { useEffect, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { processSignatureOrStamp } from '../utils/imageProcessing';
import type { StampTint } from '../types';

interface StampCleanerModalProps {
  isOpen: boolean;
  rawStampUrl: string;
  initialThreshold: number;
  initialTint: StampTint;
  autoRemoveBg: boolean;
  onClose: () => void;
  onApply: (processedUrl: string, threshold: number) => void;
}

export const StampCleanerModal: React.FC<StampCleanerModalProps> = ({
  isOpen,
  rawStampUrl,
  initialThreshold,
  initialTint,
  autoRemoveBg,
  onClose,
  onApply,
}) => {
  const [threshold, setThreshold] = useState(initialThreshold);
  const [despeckle, setDespeckle] = useState(true);
  const [enhanceContrast, setEnhanceContrast] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(rawStampUrl);

  useEffect(() => {
    setThreshold(initialThreshold);
  }, [initialThreshold, isOpen]);

  useEffect(() => {
    if (!isOpen || !rawStampUrl) return;
    let active = true;
    processSignatureOrStamp(rawStampUrl, {
      autoRemoveBg,
      threshold,
      despeckle,
      enhanceContrast,
      tint: initialTint,
      maxWidth: 220,
      maxHeight: 220,
    }).then((result) => {
      if (active) setPreviewUrl(result);
    });
    return () => {
      active = false;
    };
  }, [isOpen, rawStampUrl, threshold, despeckle, enhanceContrast, autoRemoveBg, initialTint]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Hapus Noda & Atur Kebersihan Stempel
            </h3>
            <p className="text-xs text-slate-500">
              Atur ambang batas latar kertas dan bersihkan bintik noda agar stempel menyatu bersih.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan stempel"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="checkerboard-subtle border border-slate-200 rounded-xl h-44 flex items-center justify-center p-4 mb-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Pratinjau Kebersihan Stempel"
              className="max-h-36 max-w-full object-contain"
            />
          ) : (
            <span className="text-xs text-slate-400">Belum ada gambar stempel</span>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Ambang Hapus Latar Kertas</span>
              <span className="font-mono-tabular text-emerald-800">{threshold}</span>
            </div>
            <input
              type="range"
              min={120}
              max={245}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-emerald-800"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
              <span>Lebih Agresif (120)</span>
              <span>Lebih Lembut (245)</span>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={despeckle}
              onChange={(e) => setDespeckle(e.target.checked)}
              className="w-4 h-4 accent-emerald-800 rounded"
            />
            <span>Hapus noda bintik halus (speckle filter)</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={enhanceContrast}
              onChange={(e) => setEnhanceContrast(e.target.checked)}
              className="w-4 h-4 accent-emerald-800 rounded"
            />
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              Rapikan tepi & pertajam tinta stempel
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(previewUrl, threshold);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            Terapkan Kebersihan
          </button>
        </div>
      </div>
    </div>
  );
};
