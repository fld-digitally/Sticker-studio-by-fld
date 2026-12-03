import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { CanvasArea } from './components/CanvasArea';
import { Sidebar } from './components/Sidebar';
import { AiGeneratorModal } from './components/AiGeneratorModal';
import { StickerSheetModal } from './components/StickerSheetModal';
import {
  OffsetSettings,
  EffectSettings,
  CanvasSettings,
  ExportSettings,
  StickerPreset,
} from './types/sticker';
import {
  computeDistanceField,
  DistanceFieldResult,
  hexToRgb,
} from './utils/distanceTransform';
import { traceContour, ContourResult } from './utils/contourTracer';
import {
  removeBackgroundPerimeter,
  magicWandErase,
} from './utils/backgroundRemover';
import { PRESET_STICKERS } from './utils/presetStickers';

export default function App() {
  // Master sticker settings
  const [offsetSettings, setOffsetSettings] = useState<OffsetSettings>({
    enabled: true,
    thickness: 18,
    color: '#FFFFFF',
    fillHoles: true,
    smoothing: 'smooth',
    borderStyle: 'solid',
    gradientColors: ['#EC4899', '#38BDF8'],
    secondaryEnabled: false,
    secondaryOffset: 6,
    secondaryColor: '#18181B',
    secondaryStyle: 'dashed',
  });

  const [effectSettings, setEffectSettings] = useState<EffectSettings>({
    shadowEnabled: true,
    shadowBlur: 16,
    shadowOpacity: 0.22,
    shadowDistance: 10,
    shadowColor: '#1E172E',
    holographicSheen: false,
    holographicOpacity: 0.35,
    glossHighlight: false,
    peelEffect: false,
    peelCorner: 'top-right',
  });

  const [canvasSettings, setCanvasSettings] = useState<CanvasSettings>({
    backgroundMode: 'checker',
    customColor: '#F3EFFC',
    showCutLine: true,
    cutLineColor: '#FF007F', // Standard Cricut CutContour magenta
    zoom: 1,
    rotate: 0,
  });

  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    format: 'png',
    scale: 2,
    includeShadow: false,
    transparentBackground: true,
    customBackgroundColor: '#FFFFFF',
    exportDpi: 300,
  });

  // Image & Canvas state
  const [currentImage, setCurrentImage] = useState<HTMLImageElement | null>(null);
  const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null);
  const [workingImageData, setWorkingImageData] = useState<ImageData | null>(null);
  const [distanceField, setDistanceField] = useState<DistanceFieldResult | null>(null);
  const [contourResult, setContourResult] = useState<ContourResult | null>(null);

  // Magic wand tool state
  const [magicWandActive, setMagicWandActive] = useState(false);
  const [magicWandTolerance, setMagicWandTolerance] = useState(30);

  // Modals
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load an image from data URL or Object URL
  const loadImage = useCallback((src: string) => {
    setIsProcessing(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const offscreen = document.createElement('canvas');
      offscreen.width = img.naturalWidth || img.width;
      offscreen.height = img.naturalHeight || img.height;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);

      setCurrentImage(img);
      setOriginalImageData(imgData);
      setWorkingImageData(imgData);
      setIsProcessing(false);
    };
    img.src = src;
  }, []);

  // Initial load: Set default Shiba sticker preset
  useEffect(() => {
    loadImage(PRESET_STICKERS[0].svgDataUri);
  }, [loadImage]);

  // Compute distance field whenever workingImageData or fillHoles changes
  useEffect(() => {
    if (!workingImageData) return;

    try {
      const df = computeDistanceField(workingImageData, 20, offsetSettings.fillHoles);
      setDistanceField(df);
    } catch (e) {
      console.error('Distance field computation error:', e);
    }
  }, [workingImageData, offsetSettings.fillHoles]);

  // Compute vector contour whenever distance field or thickness changes
  useEffect(() => {
    if (!distanceField) return;

    try {
      const cr = traceContour(
        distanceField.dist,
        distanceField.width,
        distanceField.height,
        offsetSettings.thickness,
        1.2,
        offsetSettings.smoothing !== 'sharp'
      );
      setContourResult(cr);
    } catch (e) {
      console.error('Contour tracing error:', e);
    }
  }, [distanceField, offsetSettings.thickness, offsetSettings.smoothing]);

  // Helper: Convert ImageData to HTMLImageElement
  const updateImageFromData = useCallback((imgData: ImageData) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = imgData.width;
    offscreen.height = imgData.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.putImageData(imgData, 0, 0);
    const newImg = new Image();
    newImg.onload = () => {
      setCurrentImage(newImg);
      setWorkingImageData(imgData);
    };
    newImg.src = offscreen.toDataURL('image/png');
  }, []);

  // Handle Auto Remove Background
  const handleAutoRemoveBg = (tolerance: number) => {
    if (!originalImageData) return;
    setIsProcessing(true);
    setTimeout(() => {
      const cleaned = removeBackgroundPerimeter(originalImageData, undefined, tolerance, 1);
      updateImageFromData(cleaned);
      setIsProcessing(false);
    }, 10);
  };

  // Handle Reset to Original
  const handleResetOriginalImage = () => {
    if (!originalImageData) return;
    updateImageFromData(originalImageData);
  };

  // Handle Interactive Magic Wand Click on Canvas
  const handleMagicWandClick = (x: number, y: number) => {
    if (!workingImageData) return;
    const cleaned = magicWandErase(workingImageData, x, y, magicWandTolerance);
    updateImageFromData(cleaned);
  };

  // Handle File Upload
  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        loadImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Preset Select
  const handleSelectPreset = (preset: StickerPreset) => {
    loadImage(preset.svgDataUri);
    if (preset.defaultOffsetColor) {
      setOffsetSettings((prev) => ({ ...prev, color: preset.defaultOffsetColor! }));
    }
  };

  // Render sticker to high-res offscreen canvas
  const renderExportCanvas = useCallback(
    (scale: number = 1): HTMLCanvasElement | null => {
      if (!currentImage || !distanceField) return null;

      const imgW = currentImage.naturalWidth || currentImage.width;
      const imgH = currentImage.naturalHeight || currentImage.height;

      const padding = Math.max(
        80,
        Math.ceil(
          offsetSettings.thickness * 2 +
            (offsetSettings.secondaryEnabled ? offsetSettings.secondaryOffset * 2 : 0) +
            40
        )
      );

      const targetW = (imgW + padding * 2) * scale;
      const targetH = (imgH + padding * 2) * scale;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Background color (if not transparent)
      if (!exportSettings.transparentBackground) {
        ctx.fillStyle = exportSettings.customBackgroundColor || '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // Draw offset outline if enabled
      if (offsetSettings.enabled) {
        const { dist, width: dfW, height: dfH } = distanceField;

        // Render at native scale first
        const oCanvas = document.createElement('canvas');
        oCanvas.width = imgW + padding * 2;
        oCanvas.height = imgH + padding * 2;
        const oCtx = oCanvas.getContext('2d');

        if (oCtx) {
          const oImageData = oCtx.createImageData(oCanvas.width, oCanvas.height);
          const oData = oImageData.data;

          const [r, g, b] = hexToRgb(offsetSettings.color);
          const radius = offsetSettings.thickness;

          // Secondary kiss-cut line
          if (offsetSettings.secondaryEnabled) {
            const secRadius = radius + offsetSettings.secondaryOffset;
            const [sr, sg, sb] = hexToRgb(offsetSettings.secondaryColor);

            for (let y = 0; y < dfH; y++) {
              const destY = y + padding;
              const srcIdx = y * dfW;

              for (let x = 0; x < dfW; x++) {
                const d = dist[srcIdx + x];
                if (d <= secRadius + 0.5) {
                  const alpha = Math.min(
                    255,
                    Math.max(0, Math.round((secRadius + 0.5 - d) * 255))
                  );
                  const destIdx = (destY * oCanvas.width + (x + padding)) * 4;
                  oData[destIdx] = sr;
                  oData[destIdx + 1] = sg;
                  oData[destIdx + 2] = sb;
                  oData[destIdx + 3] = alpha;
                }
              }
            }
          }

          // Primary die-cut outline
          for (let y = 0; y < dfH; y++) {
            const destY = y + padding;
            const srcIdx = y * dfW;

            for (let x = 0; x < dfW; x++) {
              const d = dist[srcIdx + x];
              if (d <= radius + 0.5) {
                const alpha = Math.min(
                  255,
                  Math.max(0, Math.round((radius + 0.5 - d) * 255))
                );
                const destIdx = (destY * oCanvas.width + (x + padding)) * 4;

                oData[destIdx] = r;
                oData[destIdx + 1] = g;
                oData[destIdx + 2] = b;
                oData[destIdx + 3] = Math.max(oData[destIdx + 3], alpha);
              }
            }
          }

          oCtx.putImageData(oImageData, 0, 0);

          // Draw outline scaled up
          ctx.drawImage(oCanvas, 0, 0, targetW, targetH);
        }
      }

      // Draw artwork scaled up
      ctx.drawImage(
        currentImage,
        padding * scale,
        padding * scale,
        imgW * scale,
        imgH * scale
      );

      return canvas;
    },
    [currentImage, distanceField, offsetSettings, exportSettings]
  );

  // Handle Export (PNG or SVG)
  const handleExport = () => {
    if (!currentImage) return;

    if (exportSettings.format === 'png') {
      const canvas = renderExportCanvas(exportSettings.scale);
      if (!canvas) return;

      const link = document.createElement('a');
      link.download = `sticker-${exportSettings.scale}x-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } else if (exportSettings.format === 'svg') {
      // Cricut / Silhouette SVG (Embedded Hi-Res Image + Vector CutContour Layer)
      if (!contourResult) return;

      const imgW = currentImage.naturalWidth || currentImage.width;
      const imgH = currentImage.naturalHeight || currentImage.height;
      const padding = Math.max(
        80,
        Math.ceil(
          offsetSettings.thickness * 2 +
            (offsetSettings.secondaryEnabled ? offsetSettings.secondaryOffset * 2 : 0) +
            40
        )
      );

      const totalW = imgW + padding * 2;
      const totalH = imgH + padding * 2;

      // Get image base64
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = imgW;
      tempCanvas.height = imgH;
      const tCtx = tempCanvas.getContext('2d');
      tCtx?.drawImage(currentImage, 0, 0);
      const imgDataUrl = tempCanvas.toDataURL('image/png');

      const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}px" height="${totalH}px">
  <!-- Generated with Sticker Studio (Cricut / Silhouette Print & Cut Format) -->
  <g id="Artwork">
    <image xlink:href="${imgDataUrl}" x="${padding}" y="${padding}" width="${imgW}" height="${imgH}"/>
  </g>
  <g id="CutContour" fill="none" stroke="#FF007F" stroke-width="1.5">
    <path transform="translate(${padding}, ${padding})" d="${contourResult.svgPath}" class="CutContour" />
  </g>
</svg>`;

      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const link = document.createElement('a');
      link.download = `sticker-cricut-cutline-${Date.now()}.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
    } else if (exportSettings.format === 'svg-cutonly') {
      // Pure Vector Cut Path SVG (for laser cutters & vinyl plotters)
      if (!contourResult) return;

      const imgW = currentImage.naturalWidth || currentImage.width;
      const imgH = currentImage.naturalHeight || currentImage.height;

      const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${imgW} ${imgH}" width="${imgW}px" height="${imgH}px">
  <!-- Sticker Studio Pure Vector Cut Path (Laser / Vinyl Cutter) -->
  <path fill="${offsetSettings.color}" stroke="#000000" stroke-width="1" d="${contourResult.svgPath}" />
</svg>`;

      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const link = document.createElement('a');
      link.download = `sticker-cutpath-vector-${Date.now()}.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
    }
  };

  // Handle Copy PNG to System Clipboard
  const handleCopyToClipboard = async () => {
    const canvas = renderExportCanvas(2);
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (blob && navigator.clipboard && navigator.clipboard.write) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              'image/png': blob,
            }),
          ]);
        } catch (err) {
          console.error('Clipboard copy failed:', err);
        }
      }
    }, 'image/png');
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#F8F6FC]">
      {/* Top Navigation Bar */}
      <Header
        onOpenAiModal={() => setIsAiModalOpen(true)}
        onOpenSheetModal={() => setIsSheetModalOpen(true)}
        onQuickExport={handleExport}
        isProcessing={isProcessing}
      />

      {/* Main Studio Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Interactive Canvas Area */}
        <CanvasArea
          currentImage={currentImage}
          distanceField={distanceField}
          svgContourPath={contourResult?.svgPath || null}
          offsetSettings={offsetSettings}
          effectSettings={effectSettings}
          canvasSettings={canvasSettings}
          onUpdateCanvasSettings={setCanvasSettings}
          magicWandActive={magicWandActive}
          magicWandTolerance={magicWandTolerance}
          onMagicWandClick={handleMagicWandClick}
          onFileSelect={handleFileSelect}
          onOpenAiModal={() => setIsAiModalOpen(true)}
          isProcessing={isProcessing}
        />

        {/* Tabbed Control Sidebar (Lavender & Mint UI) */}
        <Sidebar
          offsetSettings={offsetSettings}
          onUpdateOffsetSettings={setOffsetSettings}
          effectSettings={effectSettings}
          onUpdateEffectSettings={setEffectSettings}
          exportSettings={exportSettings}
          onUpdateExportSettings={setExportSettings}
          onAutoRemoveBg={handleAutoRemoveBg}
          onResetOriginalImage={handleResetOriginalImage}
          magicWandActive={magicWandActive}
          onToggleMagicWand={() => setMagicWandActive((prev) => !prev)}
          magicWandTolerance={magicWandTolerance}
          onChangeMagicWandTolerance={setMagicWandTolerance}
          onSelectPreset={handleSelectPreset}
          onFileSelect={handleFileSelect}
          onOpenAiModal={() => setIsAiModalOpen(true)}
          onExport={handleExport}
          onCopyToClipboard={handleCopyToClipboard}
          onOpenSheetModal={() => setIsSheetModalOpen(true)}
          isProcessing={isProcessing}
        />
      </main>

      {/* AI Sticker Generator Modal */}
      <AiGeneratorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onStickerGenerated={(dataUri) => loadImage(dataUri)}
      />

      {/* Print & Cut Sticker Sheet Modal */}
      <StickerSheetModal
        isOpen={isSheetModalOpen}
        onClose={() => setIsSheetModalOpen(false)}
        renderedStickerCanvas={renderExportCanvas(1)}
      />
    </div>
  );
}
