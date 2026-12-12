export interface ImageProcessOptions {
  autoRemoveBg: boolean;
  threshold: number; // 100 - 245 (higher removes more off-white/gray paper)
  despeckle: boolean;
  enhanceContrast: boolean;
  tint: 'original' | 'black' | 'blue' | 'purple';
  maxWidth: number;
  maxHeight: number;
  rotation?: number; // degrees (-45 to +45)
}

const TINT_COLORS: Record<'black' | 'blue' | 'purple', [number, number, number]> = {
  black: [15, 23, 42],
  blue: [29, 78, 216],
  purple: [109, 40, 217],
};

export function loadImageFromUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Gagal membaca file gambar.'));
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Generates an official transparent circular Madrasah stamp PNG based on school & city name.
 */
export function generateOfficialMadrasahStamp(schoolName: string, city: string): string {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const inkColor = '#4C1D95';
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;

  // Outer thick ring + inner thin ring + center ring
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.stroke();

  const drawArcText = (
    text: string,
    radius: number,
    centerAngle: number,
    isBottom: boolean,
    fontSize: number
  ) => {
    const chars = text.split('');
    ctx.save();
    ctx.font = `bold ${fontSize}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = (fontSize * 0.88) / radius;
    const totalSpan = step * Math.max(0, chars.length - 1);

    chars.forEach((ch, idx) => {
      const offset = -totalSpan / 2 + idx * step;
      const angle = isBottom ? centerAngle - offset : centerAngle + offset;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.rotate(isBottom ? angle - Math.PI / 2 : angle + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  };

  drawArcText('KEMENTERIAN AGAMA RI', 88, -Math.PI / 2, false, 15.5);
  const bottomCity = (city || 'INDONESIA').trim().toUpperCase().slice(0, 22);
  drawArcText(bottomCity, 88, Math.PI / 2, true, 14.5);

  // Stars on left and right
  ctx.font = 'bold 14px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', cx - 88, cy);
  ctx.fillText('★', cx + 88, cy);

  // Horizontal banner lines & school name inside center circle
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 66, cy - 22);
  ctx.lineTo(cx + 66, cy - 22);
  ctx.moveTo(cx - 66, cy + 22);
  ctx.lineTo(cx + 66, cy + 22);
  ctx.stroke();

  const cleanSchool = (schoolName || 'MADRASAH IBTIDAIYAH').trim().toUpperCase();
  const words = cleanSchool.split(/\s+/);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (words.length <= 2 || cleanSchool.length <= 14) {
    const fz = cleanSchool.length > 12 ? 12 : 14;
    ctx.font = `bold ${fz}px serif`;
    ctx.fillText(cleanSchool.slice(0, 18), cx, cy);
  } else {
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    ctx.font = 'bold 11.5px serif';
    ctx.fillText(line1.slice(0, 18), cx, cy - 8);
    ctx.fillText(line2.slice(0, 18), cx, cy + 8);
  }

  ctx.font = 'bold 10px serif';
  ctx.fillText('MADRASAH', cx, cy - 36);
  ctx.fillText('IBTIDAIYAH', cx, cy + 36);

  return canvas.toDataURL('image/png');
}

/**
 * Processes an uploaded or drawn signature / stamp image:
 * - Resizes safely so Firestore storage stays compact (< 80KB)
 * - Removes paper background cleanly using luminance & low-saturation detection
 * - Optionally removes isolated speckles/dust ("Hapus Noda")
 * - Applies ink tint (Hitam, Biru, Ungu) while preserving anti-aliased strokes
 * - Optionally rotates around center and auto-crops transparent margins
 */
export async function processSignatureOrStamp(
  sourceDataUrl: string,
  options: ImageProcessOptions
): Promise<string> {
  if (!sourceDataUrl) return '';

  const img = await loadImageFromUrl(sourceDataUrl);
  const scale = Math.min(options.maxWidth / img.width, options.maxHeight / img.height, 1);
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceDataUrl;

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imageData.data;

  // Step 1: Paper background removal & ink enhancement
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (a < 10) {
      data[i + 3] = 0;
      continue;
    }

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxCh = Math.max(r, g, b);
    const minCh = Math.min(r, g, b);
    const sat = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;

    if (options.autoRemoveBg) {
      // Remove bright paper and light gray paper shadows while preserving colored/dark ink
      const effectiveThresh = options.threshold;
      const featherSpan = 36;
      if (lum > effectiveThresh && sat < 0.24) {
        data[i + 3] = 0;
        continue;
      } else if (lum > effectiveThresh - featherSpan && sat < 0.2) {
        const ratio = (effectiveThresh - lum) / featherSpan;
        const nextAlpha = Math.round(a * Math.max(0, Math.min(1, ratio)));
        data[i + 3] = nextAlpha;
        if (nextAlpha < 20) {
          data[i + 3] = 0;
          continue;
        }
      }
    }

    if (options.enhanceContrast && data[i + 3] > 0) {
      // Boost stroke solidity
      const boosted = Math.min(255, Math.round(data[i + 3] * 1.25));
      data[i + 3] = boosted;
    }

    if (options.tint !== 'original' && data[i + 3] > 0) {
      const [tr, tg, tb] = TINT_COLORS[options.tint];
      // Preserve slight tonal depth for darker ink pixels
      const depth = options.enhanceContrast ? 1 : Math.max(0.75, 1 - lum / 380);
      data[i] = Math.round(tr * depth + (1 - depth) * 20);
      data[i + 1] = Math.round(tg * depth + (1 - depth) * 20);
      data[i + 2] = Math.round(tb * depth + (1 - depth) * 20);
    }
  }

  // Step 2: Optional speckle / dust removal (removes isolated 1px dots)
  if (options.despeckle) {
    const copy = new Uint8ClampedArray(data);
    for (let y = 1; y < targetH - 1; y++) {
      for (let x = 1; x < targetW - 1; x++) {
        const idx = (y * targetW + x) * 4;
        if (copy[idx + 3] === 0) continue;
        let opaqueNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nIdx = ((y + dy) * targetW + (x + dx)) * 4;
            if (copy[nIdx + 3] > 35) opaqueNeighbors++;
          }
        }
        if (opaqueNeighbors <= 1) {
          data[idx + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  let workingCanvas = canvas;
  let workingW = targetW;
  let workingH = targetH;

  // Step 2.5: Optional rotation around center on padded canvas so nothing clips
  if (options.rotation && Math.abs(options.rotation) >= 0.5) {
    const rad = (options.rotation * Math.PI) / 180;
    const diag = Math.ceil(Math.sqrt(targetW * targetW + targetH * targetH)) + 8;
    const rotCanvas = document.createElement('canvas');
    rotCanvas.width = diag;
    rotCanvas.height = diag;
    const rotCtx = rotCanvas.getContext('2d', { willReadFrequently: true });
    if (rotCtx) {
      rotCtx.translate(diag / 2, diag / 2);
      rotCtx.rotate(rad);
      rotCtx.drawImage(canvas, -targetW / 2, -targetH / 2);
      workingCanvas = rotCanvas;
      workingW = diag;
      workingH = diag;
    }
  }

  // Step 3: Trim excess transparent bounding box when enhanceContrast, autoRemoveBg, or rotation is active
  if (options.enhanceContrast || options.autoRemoveBg || (options.rotation && Math.abs(options.rotation) >= 0.5)) {
    const wCtx = workingCanvas.getContext('2d', { willReadFrequently: true });
    const wData = wCtx ? wCtx.getImageData(0, 0, workingW, workingH).data : data;
    let minX = workingW;
    let minY = workingH;
    let maxX = 0;
    let maxY = 0;
    let hasInk = false;

    for (let y = 0; y < workingH; y++) {
      for (let x = 0; x < workingW; x++) {
        const a = wData[(y * workingW + x) * 4 + 3];
        if (a > 20) {
          hasInk = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (hasInk) {
      const pad = 4;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(workingW - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(workingH - sy, maxY - minY + 1 + pad * 2);

      const trimCanvas = document.createElement('canvas');
      trimCanvas.width = sw;
      trimCanvas.height = sh;
      const trimCtx = trimCanvas.getContext('2d');
      if (trimCtx) {
        trimCtx.drawImage(workingCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
        return trimCanvas.toDataURL('image/png');
      }
    }
  }

  return workingCanvas.toDataURL('image/png');
}

/**
 * Draws an already-saved signature/stamp image to an offscreen canvas with guaranteed
 * alpha transparency (strips opaque white/light-gray paper pixels if any remain).
 */
export function drawTransparentInkToCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const w = Math.max(1, img.naturalWidth || img.width);
  const h = Math.max(1, img.naturalHeight || img.height);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  // Check corners or overall opaque white pixel density to see if image still has paper background
  const sampleCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
    [Math.floor(w / 2), 0],
    [Math.floor(w / 2), h - 1],
  ];
  let opaqueWhiteCorners = 0;
  for (const [cx, cy] of sampleCoords) {
    const idx = (cy * w + cx) * 4;
    const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
    const maxCh = Math.max(d[idx], d[idx + 1], d[idx + 2]);
    const minCh = Math.min(d[idx], d[idx + 1], d[idx + 2]);
    const sat = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;
    if (d[idx + 3] > 200 && lum > 190 && sat < 0.22) {
      opaqueWhiteCorners++;
    }
  }

  let opaqueWhitePixels = 0;
  const totalPixels = Math.max(1, w * h);
  if (opaqueWhiteCorners < 2) {
    for (let i = 0; i < d.length; i += 16) {
      if (d[i + 3] > 210) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const maxCh = Math.max(d[i], d[i + 1], d[i + 2]);
        const minCh = Math.min(d[i], d[i + 1], d[i + 2]);
        const sat = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;
        if (lum > 215 && sat < 0.18) {
          opaqueWhitePixels += 4;
        }
      }
    }
  }

  if (opaqueWhiteCorners >= 2 || opaqueWhitePixels / totalPixels > 0.1) {
    const thresh = 212;
    const feather = 36;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) {
        d[i + 3] = 0;
        continue;
      }
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxCh = Math.max(r, g, b);
      const minCh = Math.min(r, g, b);
      const sat = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;

      if (lum > thresh && sat < 0.24) {
        d[i + 3] = 0;
      } else if (lum > thresh - feather && sat < 0.2) {
        const ratio = (thresh - lum) / feather;
        const nextA = Math.round(d[i + 3] * Math.max(0, Math.min(1, ratio)));
        d[i + 3] = nextA < 20 ? 0 : nextA;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  return canvas;
}

/**
 * Applies a clean, subtle morphological ink thickening pass (soft 8-neighbor alpha dilation)
 * preserving ink color and anti-aliased edges without gray halos.
 */
export function thickenInkCanvas(
  sourceCanvas: HTMLCanvasElement,
  strength = 0.65
): HTMLCanvasElement {
  const w = Math.max(1, sourceCanvas.width);
  const h = Math.max(1, sourceCanvas.height);
  const pad = 2;
  const out = document.createElement('canvas');
  out.width = w + pad * 2;
  out.height = h + pad * 2;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceCanvas;

  ctx.clearRect(0, 0, out.width, out.height);
  ctx.drawImage(sourceCanvas, pad, pad);

  const ow = out.width;
  const oh = out.height;
  const imgData = ctx.getImageData(0, 0, ow, oh);
  const src = new Uint8ClampedArray(imgData.data);
  const dst = imgData.data;

  const diagFactor = strength * 0.58;

  for (let y = 0; y < oh; y++) {
    for (let x = 0; x < ow; x++) {
      const idx = (y * ow + x) * 4;
      const curA = src[idx + 3];

      let bestA = 0;
      let bestR = src[idx];
      let bestG = src[idx + 1];
      let bestB = src[idx + 2];

      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= oh) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= ow) continue;
          const nIdx = (ny * ow + nx) * 4;
          const na = src[nIdx + 3];
          if (na <= 12) continue;

          const weight = dx === 0 || dy === 0 ? strength : diagFactor;
          const candidateA = na * weight;
          if (candidateA > bestA) {
            bestA = candidateA;
            bestR = src[nIdx];
            bestG = src[nIdx + 1];
            bestB = src[nIdx + 2];
          }
        }
      }

      const boostedSelf = curA > 15 ? Math.min(255, Math.round(curA * 1.18)) : 0;
      const nextA = Math.min(255, Math.max(boostedSelf, Math.round(bestA)));

      if (nextA > curA && curA < 45) {
        dst[idx] = bestR;
        dst[idx + 1] = bestG;
        dst[idx + 2] = bestB;
      }
      dst[idx + 3] = nextA;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

export async function thickenSignatureDataUrl(
  dataUrl: string,
  strength = 0.65
): Promise<string> {
  if (!dataUrl) return '';
  const img = await loadImageFromUrl(dataUrl);
  const clean = drawTransparentInkToCanvas(img);
  const thickened = thickenInkCanvas(clean, strength);
  return thickened.toDataURL('image/png');
}

/**
 * Draws sourceCanvas inside target box (dx, dy, dw, dh) preserving natural aspect ratio
 * identically to CSS `object-fit: contain` + `object-position: left|center`.
 */
export function drawInkContain(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  alignX: 'left' | 'center' = 'center'
) {
  const sw = Math.max(1, sourceCanvas.width);
  const sh = Math.max(1, sourceCanvas.height);
  const scale = Math.min(dw / sw, dh / sh);
  const rw = sw * scale;
  const rh = sh * scale;
  const rx = alignX === 'left' ? dx : dx + (dw - rw) / 2;
  const ry = dy + (dh - rh) / 2;
  ctx.drawImage(sourceCanvas, rx, ry, rw, rh);
}

/**
 * Composites Kepsek signature + School stamp into a single transparent PNG for Word export
 * matching the exact layout in SignatureBlockPreview.
 */
export async function compositeKepsekStampForWord(
  sigUrl: string,
  sigPos: { scale: number; offsetX: number; offsetY: number },
  stempelUrl: string,
  stempelPos: { scale: number; offsetX: number; offsetY: number; opacity?: number },
  options?: { role?: 'kepsek' | 'guru' }
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  if (!sigUrl && !stempelUrl) return null;

  const isKepsekStage = options?.role ? options.role === 'kepsek' : Boolean(stempelUrl);
  const sigBaseLeft = isKepsekStage ? 24 : 8;
  const stempelBaseLeft = 4;
  const maxH = 84;

  const sigW = Math.round(128 * (sigPos.scale / 100));
  const stempelW = Math.round(88 * (stempelPos.scale / 100));

  const sigDxRaw = sigBaseLeft + sigPos.offsetX;
  const stempelDxRaw = stempelBaseLeft + stempelPos.offsetX;

  const minX = Math.min(
    0,
    sigUrl ? sigDxRaw : 0,
    stempelUrl ? stempelDxRaw : 0
  );
  const shiftX = minX < 0 ? Math.ceil(-minX) + 4 : 0;

  const maxRight = Math.max(
    240,
    sigUrl ? sigDxRaw + sigW + shiftX + 8 : 0,
    stempelUrl ? stempelDxRaw + stempelW + shiftX + 8 : 0
  );

  const stageW = Math.ceil(maxRight);
  const stageH = 104;
  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = stageW * dpr;
  canvas.height = stageH * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (sigUrl) {
    try {
      const img = await loadImageFromUrl(sigUrl);
      const cleanRaw = drawTransparentInkToCanvas(img);
      const clean = isKepsekStage ? thickenInkCanvas(cleanRaw, 0.65) : cleanRaw;
      const boxH = Math.min(maxH, Math.round((clean.height / clean.width) * sigW));
      const dx = sigDxRaw + shiftX;
      const dy = Math.max(
        2,
        Math.min(stageH - boxH - 2, (stageH - boxH) / 2 + sigPos.offsetY)
      );
      ctx.save();
      drawInkContain(ctx, clean, dx, dy, sigW, boxH, 'left');
      ctx.restore();
    } catch {
      // Ignore failed image
    }
  }

  if (stempelUrl) {
    try {
      const img = await loadImageFromUrl(stempelUrl);
      const clean = drawTransparentInkToCanvas(img);
      const boxH = Math.min(maxH, Math.round((clean.height / clean.width) * stempelW));
      const dx = stempelDxRaw + shiftX;
      const dy = Math.max(
        2,
        Math.min(stageH - boxH - 2, (stageH - boxH) / 2 + stempelPos.offsetY)
      );
      ctx.save();
      ctx.globalAlpha = stempelPos.opacity ?? 0.88;
      ctx.globalCompositeOperation = 'multiply';
      drawInkContain(ctx, clean, dx, dy, stempelW, boxH, 'center');
      ctx.restore();
    } catch {
      // Ignore failed image
    }
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: stageW,
    height: stageH,
  };
}
