import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import {
  drawInkContain,
  drawTransparentInkToCanvas,
  thickenInkCanvas,
} from './imageProcessing';

interface BoxRange {
  top: number;
  bottom: number;
  penalty: number;
}

interface SignatureSnapshot {
  canvas: HTMLCanvasElement | null;
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_X_MM = 14;
const MARGIN_TOP_MM = 13;
const MARGIN_BOTTOM_MM = 14;
const CONTENT_WIDTH_MM = A4_WIDTH_MM - MARGIN_X_MM * 2; // 182mm
const CONTENT_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_TOP_MM - MARGIN_BOTTOM_MM; // 270mm

function collectSectionBoxes(sectionEl: HTMLElement, maxPageHeightPx: number) {
  const sectionRect = sectionEl.getBoundingClientRect();
  const totalHeight = Math.ceil(sectionRect.height);

  const lineRects: Array<{ top: number; bottom: number }> = [];
  const walker = document.createTreeWalker(sectionEl, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (node.nodeValue && node.nodeValue.trim().length > 0) {
      const parentEl = node.parentElement;
      if (parentEl && getComputedStyle(parentEl).display !== 'none') {
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (r.height > 1 && r.width > 1) {
            lineRects.push({
              top: r.top - sectionRect.top,
              bottom: r.bottom - sectionRect.top,
            });
          }
        }
      }
    }
    node = walker.nextNode();
  }

  // Never slice through any signature/stamp graphic or stage
  sectionEl
    .querySelectorAll<HTMLElement>('[data-signature-stage], img[data-sig-layer]')
    .forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height > 2) {
        lineRects.push({
          top: r.top - sectionRect.top - 4,
          bottom: r.bottom - sectionRect.top + 4,
        });
      }
    });

  const avoidRects: BoxRange[] = [];

  // Headings & section labels: keep attached to at least ~52px of following content
  sectionEl
    .querySelectorAll<HTMLElement>('h1, h2, h3, h4, p.font-bold')
    .forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height > 2 && r.height < maxPageHeightPx * 0.25) {
        avoidRects.push({
          top: r.top - sectionRect.top,
          bottom: r.bottom - sectionRect.top + 52,
          penalty: 120,
        });
      }
    });

  // Explicit atomic cards / signature block / callouts
  sectionEl
    .querySelectorAll<HTMLElement>('[data-pdf-avoid-break], .print-break-inside-avoid')
    .forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height > 2 && r.height < maxPageHeightPx * 0.48) {
        let minTop = r.top;
        let maxBot = r.bottom;
        el.querySelectorAll<HTMLElement>('img[data-sig-layer]').forEach((img) => {
          const ir = img.getBoundingClientRect();
          minTop = Math.min(minTop, ir.top - 6);
          maxBot = Math.max(maxBot, ir.bottom + 6);
        });
        avoidRects.push({
          top: minTop - sectionRect.top,
          bottom: maxBot - sectionRect.top,
          penalty: el.querySelector('[data-signature-stage]') ? 260 : 60,
        });
      }
    });

  // Compact table rows only (<= 13% page height); tall multi-paragraph rows split smoothly between items
  sectionEl.querySelectorAll<HTMLElement>('tr').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height > 2 && r.height <= maxPageHeightPx * 0.13) {
      avoidRects.push({
        top: r.top - sectionRect.top,
        bottom: r.bottom - sectionRect.top,
        penalty: 32,
      });
    }
  });

  // Individual paragraphs & list items so page cuts land cleanly in gaps between items
  sectionEl.querySelectorAll<HTMLElement>('p, li').forEach((el) => {
    if (el.classList.contains('font-bold')) return;
    const r = el.getBoundingClientRect();
    if (r.height > 2 && r.height <= maxPageHeightPx * 0.14) {
      avoidRects.push({
        top: r.top - sectionRect.top,
        bottom: r.bottom - sectionRect.top,
        penalty: 12,
      });
    }
  });

  return { sectionRect, totalHeight, lineRects, avoidRects };
}

function computeSectionSlices(
  sectionEl: HTMLElement,
  maxPageHeightPx: number
): Array<[number, number]> {
  const { totalHeight, lineRects, avoidRects } = collectSectionBoxes(
    sectionEl,
    maxPageHeightPx
  );

  const slices: Array<[number, number]> = [];
  let cursorY = 0;
  const minStep = maxPageHeightPx * 0.5;

  while (cursorY < totalHeight - 2) {
    const limitY = cursorY + maxPageHeightPx;
    if (totalHeight <= limitY + 2) {
      slices.push([cursorY, totalHeight]);
      break;
    }

    const searchMin = Math.ceil(cursorY + minStep);
    let bestY = Math.floor(limitY);
    let bestPenalty = Number.POSITIVE_INFINITY;

    for (let y = Math.floor(limitY); y >= searchMin; y -= 2) {
      let penalty = 0;

      for (let i = 0; i < lineRects.length; i++) {
        const lr = lineRects[i];
        if (lr.top < y - 1 && lr.bottom > y + 1) {
          penalty += 300;
        }
      }

      for (let i = 0; i < avoidRects.length; i++) {
        const ar = avoidRects[i];
        if (ar.top < y - 1 && ar.bottom > y + 1) {
          penalty += ar.penalty;
        }
      }

      if (penalty === 0) {
        bestY = y;
        bestPenalty = 0;
        break;
      }

      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestY = y;
      }
    }

    if (bestY <= cursorY + 24) {
      bestY = Math.min(totalHeight, Math.floor(limitY));
    }

    slices.push([cursorY, bestY]);
    cursorY = bestY;
  }

  return slices;
}

async function waitForAssets(containerEl: HTMLElement) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(containerEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          })
    )
  );
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
}

/**
 * Pre-renders each signature/stamp stage onto a transparent 3x Canvas 2D element
 * preserving exact aspect ratio (object-contain) so html2canvas paints it synchronously
 * without async decode races, white-box clipping, or distortion.
 */
function buildSignatureStageSnapshots(sectionEl: HTMLElement): SignatureSnapshot[] {
  const stages = Array.from(
    sectionEl.querySelectorAll<HTMLElement>('[data-signature-stage]')
  );

  return stages.map((stage) => {
    const stageRect = stage.getBoundingClientRect();
    const layers = Array.from(
      stage.querySelectorAll<HTMLImageElement>('img[data-sig-layer]')
    );

    if (layers.length === 0 || stageRect.width <= 0 || stageRect.height <= 0) {
      return {
        canvas: null,
        leftPx: 0,
        topPx: 0,
        widthPx: Math.max(1, stageRect.width),
        heightPx: Math.max(1, stageRect.height),
      };
    }

    const layerRects = layers.map((img) => ({
      img,
      rect: img.getBoundingClientRect(),
      role: img.dataset.sigLayer || 'sig',
      align: (img.dataset.sigAlign === 'left' ? 'left' : 'center') as 'left' | 'center',
    }));

    const pad = 8;
    let minX = 0;
    let minY = 0;
    let maxX = stageRect.width;
    let maxY = stageRect.height;

    for (const { rect } of layerRects) {
      minX = Math.min(minX, rect.left - stageRect.left - pad);
      minY = Math.min(minY, rect.top - stageRect.top - pad);
      maxX = Math.max(maxX, rect.right - stageRect.left + pad);
      maxY = Math.max(maxY, rect.bottom - stageRect.top + pad);
    }

    const boxW = Math.max(1, Math.ceil(maxX - minX));
    const boxH = Math.max(1, Math.ceil(maxY - minY));
    const dpr = 3;

    const canvas = document.createElement('canvas');
    canvas.width = boxW * dpr;
    canvas.height = boxH * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        canvas: null,
        leftPx: 0,
        topPx: 0,
        widthPx: stageRect.width,
        heightPx: stageRect.height,
      };
    }

    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw signatures first, then stamps with multiply blend on clean transparent ink
    const ordered = [...layerRects].sort((a, b) => {
      if (a.role === 'stempel' && b.role !== 'stempel') return 1;
      if (a.role !== 'stempel' && b.role === 'stempel') return -1;
      return 0;
    });

    for (const { img, rect, role, align } of ordered) {
      let cleanInkCanvas = drawTransparentInkToCanvas(img);
      if (role === 'kepsek' && img.dataset.sigThickened !== '1') {
        cleanInkCanvas = thickenInkCanvas(cleanInkCanvas, 0.65);
      }
      const dx = rect.left - stageRect.left - minX;
      const dy = rect.top - stageRect.top - minY;
      const dw = rect.width;
      const dh = rect.height;

      if (dw <= 0 || dh <= 0) continue;

      ctx.save();
      const rawOpacity = parseFloat(img.style.opacity || '1');
      ctx.globalAlpha = Number.isFinite(rawOpacity) ? rawOpacity : 1;
      ctx.globalCompositeOperation = role === 'stempel' ? 'multiply' : 'source-over';
      drawInkContain(ctx, cleanInkCanvas, dx, dy, dw, dh, align);
      ctx.restore();
    }

    return {
      canvas,
      leftPx: minX,
      topPx: minY,
      widthPx: boxW,
      heightPx: boxH,
    };
  });
}

export async function exportContainerToPdf(
  containerEl: HTMLElement,
  topicTitle: string,
  customFileName?: string
): Promise<void> {
  await waitForAssets(containerEl);

  const sections = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-pdf-section]')
  );
  if (sections.length === 0) {
    throw new Error('Konten dokumen belum siap untuk diekspor ke PDF.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  let isFirstPage = true;

  for (const sectionEl of sections) {
    const rect = sectionEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    const pxPerMm = rect.width / CONTENT_WIDTH_MM;
    const maxPageHeightPx = Math.floor(CONTENT_HEIGHT_MM * pxPerMm);
    const fitsWithMinorScale =
      rect.height > maxPageHeightPx && rect.height <= maxPageHeightPx * 1.15;
    const slices = fitsWithMinorScale
      ? ([[0, Math.ceil(rect.height)]] as Array<[number, number]>)
      : computeSectionSlices(sectionEl, maxPageHeightPx);

    const stageSnapshots = buildSignatureStageSnapshots(sectionEl);

    const canvas = await html2canvas(sectionEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: Math.max(794, Math.ceil(rect.width)),
      onclone: (clonedDoc, clonedEl) => {
        const clonedStages = Array.from(
          clonedEl.querySelectorAll<HTMLElement>('[data-signature-stage]')
        );
        clonedStages.forEach((clonedStage, idx) => {
          const snap = stageSnapshots[idx];
          if (!snap || !snap.canvas) return;
          clonedStage.style.overflow = 'visible';
          clonedStage.innerHTML = '';
          const flatCanvas = clonedDoc.createElement('canvas');
          flatCanvas.width = snap.canvas.width;
          flatCanvas.height = snap.canvas.height;
          flatCanvas.style.position = 'absolute';
          flatCanvas.style.left = `${snap.leftPx}px`;
          flatCanvas.style.top = `${snap.topPx}px`;
          flatCanvas.style.width = `${snap.widthPx}px`;
          flatCanvas.style.height = `${snap.heightPx}px`;
          flatCanvas.style.maxWidth = 'none';
          flatCanvas.style.pointerEvents = 'none';
          const fctx = flatCanvas.getContext('2d');
          if (fctx) {
            fctx.drawImage(snap.canvas, 0, 0);
          }
          clonedStage.appendChild(flatCanvas);
        });
      },
    });

    const scaleRatio = canvas.height / rect.height;

    for (const [startPx, endPx] of slices) {
      const sy = Math.max(0, Math.round(startPx * scaleRatio));
      const sh = Math.min(
        canvas.height - sy,
        Math.max(1, Math.round((endPx - startPx) * scaleRatio))
      );

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sh;
      const ctx = sliceCanvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        sy,
        canvas.width,
        sh,
        0,
        0,
        canvas.width,
        sh
      );

      const imgData = sliceCanvas.toDataURL('image/jpeg', 0.96);
      const rawHeightMm = (endPx - startPx) / pxPerMm;
      let drawWidthMm = CONTENT_WIDTH_MM;
      let drawHeightMm = rawHeightMm;
      let drawXMm = MARGIN_X_MM;

      if (rawHeightMm > CONTENT_HEIGHT_MM) {
        const fitFactor = CONTENT_HEIGHT_MM / rawHeightMm;
        drawHeightMm = CONTENT_HEIGHT_MM;
        drawWidthMm = CONTENT_WIDTH_MM * fitFactor;
        drawXMm = (A4_WIDTH_MM - drawWidthMm) / 2;
      }

      if (!isFirstPage) {
        pdf.addPage();
      }
      isFirstPage = false;

      pdf.addImage(
        imgData,
        'JPEG',
        drawXMm,
        MARGIN_TOP_MM,
        drawWidthMm,
        drawHeightMm,
        undefined,
        'FAST'
      );
    }
  }

  const safeTopic =
    (topicTitle || 'Modul_Ajar')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '_') || 'Modul_Ajar';

  const finalName = customFileName
    ? `${customFileName}_${safeTopic}.pdf`
    : `Modul_Ajar_${safeTopic}.pdf`;

  pdf.save(finalName);
}
