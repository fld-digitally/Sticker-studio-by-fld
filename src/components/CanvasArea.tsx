import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Wand2,
  Eye,
  EyeOff,
  Maximize2,
  Check,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import {
  OffsetSettings,
  EffectSettings,
  CanvasSettings,
  StickerPreset,
} from '../types/sticker';
import { hexToRgb, DistanceFieldResult } from '../utils/distanceTransform';

interface CanvasAreaProps {
  currentImage: HTMLImageElement | null;
  distanceField: DistanceFieldResult | null;
  svgContourPath: string | null;
  offsetSettings: OffsetSettings;
  effectSettings: EffectSettings;
  canvasSettings: CanvasSettings;
  onUpdateCanvasSettings: (updater: (prev: CanvasSettings) => CanvasSettings) => void;
  magicWandActive: boolean;
  magicWandTolerance: number;
  onMagicWandClick: (x: number, y: number) => void;
  onFileSelect: (file: File) => void;
  onOpenAiModal: () => void;
  isProcessing: boolean;
}

export const CanvasArea: React.FC<CanvasAreaProps> = ({
  currentImage,
  distanceField,
  svgContourPath,
  offsetSettings,
  effectSettings,
  canvasSettings,
  onUpdateCanvasSettings,
  magicWandActive,
  magicWandTolerance,
  onMagicWandClick,
  onFileSelect,
  onOpenAiModal,
  isProcessing,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [canvasPos, setCanvasPos] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Render sticker on canvas
  const renderSticker = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentImage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgW = currentImage.naturalWidth || currentImage.width;
    const imgH = currentImage.naturalHeight || currentImage.height;

    // Buffer padding around the sticker to fit thick offset outlines and shadows
    const padding = Math.max(80, Math.ceil(offsetSettings.thickness * 2 + (offsetSettings.secondaryEnabled ? offsetSettings.secondaryOffset * 2 : 0) + 40));
    const targetW = imgW + padding * 2;
    const targetH = imgH + padding * 2;

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.clearRect(0, 0, targetW, targetH);

    // If offset is enabled and distance field is available
    if (offsetSettings.enabled && distanceField) {
      const { dist, width: dfW, height: dfH } = distanceField;

      // Create an offscreen buffer for the outline mask
      const outlineCanvas = document.createElement('canvas');
      outlineCanvas.width = targetW;
      outlineCanvas.height = targetH;
      const oCtx = outlineCanvas.getContext('2d');

      if (oCtx) {
        const oImageData = oCtx.createImageData(targetW, targetH);
        const oData = oImageData.data;

        const [r, g, b] = hexToRgb(offsetSettings.color);
        const radius = offsetSettings.thickness;

        // Render secondary kiss-cut / bleed line first (if enabled)
        if (offsetSettings.secondaryEnabled) {
          const secRadius = radius + offsetSettings.secondaryOffset;
          const [sr, sg, sb] = hexToRgb(offsetSettings.secondaryColor);

          for (let y = 0; y < dfH; y++) {
            const destY = y + padding;
            const srcIdx = y * dfW;

            for (let x = 0; x < dfW; x++) {
              const d = dist[srcIdx + x];
              if (d <= secRadius + 0.5) {
                const alpha = Math.min(255, Math.max(0, Math.round((secRadius + 0.5 - d) * 255)));
                const destIdx = (destY * targetW + (x + padding)) * 4;
                oData[destIdx] = sr;
                oData[destIdx + 1] = sg;
                oData[destIdx + 2] = sb;
                oData[destIdx + 3] = alpha;
              }
            }
          }
        }

        // Render primary die-cut offset outline
        for (let y = 0; y < dfH; y++) {
          const destY = y + padding;
          const srcIdx = y * dfW;

          for (let x = 0; x < dfW; x++) {
            const d = dist[srcIdx + x];

            if (d <= radius + 0.5) {
              // Subpixel anti-aliasing
              const alpha = Math.min(255, Math.max(0, Math.round((radius + 0.5 - d) * 255)));
              const destIdx = (destY * targetW + (x + padding)) * 4;

              oData[destIdx] = r;
              oData[destIdx + 1] = g;
              oData[destIdx + 2] = b;
              oData[destIdx + 3] = Math.max(oData[destIdx + 3], alpha);
            }
          }
        }

        oCtx.putImageData(oImageData, 0, 0);

        // Draw shadow under the outline (if enabled)
        if (effectSettings.shadowEnabled) {
          ctx.save();
          ctx.shadowColor = `rgba(30, 23, 46, ${effectSettings.shadowOpacity})`;
          ctx.shadowBlur = effectSettings.shadowBlur;
          ctx.shadowOffsetY = effectSettings.shadowDistance;
          ctx.drawImage(outlineCanvas, 0, 0);
          ctx.restore();
        }

        // Draw the outline itself
        ctx.drawImage(outlineCanvas, 0, 0);
      }
    } else if (effectSettings.shadowEnabled) {
      // Shadow without outline
      ctx.save();
      ctx.shadowColor = `rgba(30, 23, 46, ${effectSettings.shadowOpacity})`;
      ctx.shadowBlur = effectSettings.shadowBlur;
      ctx.shadowOffsetY = effectSettings.shadowDistance;
      ctx.drawImage(currentImage, padding, padding);
      ctx.restore();
    }

    // Draw the main sticker artwork on top
    ctx.drawImage(currentImage, padding, padding);

    // Optional Holographic Sheen
    if (effectSettings.holographicSheen) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = effectSettings.holographicOpacity;
      const holoGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
      holoGrad.addColorStop(0, '#EC4899');
      holoGrad.addColorStop(0.25, '#38BDF8');
      holoGrad.addColorStop(0.5, '#FACC15');
      holoGrad.addColorStop(0.75, '#8B5CF6');
      holoGrad.addColorStop(1, '#34D399');
      ctx.fillStyle = holoGrad;
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.restore();
    }

    // Optional Gloss Highlight
    if (effectSettings.glossHighlight) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.25;
      const glossGrad = ctx.createLinearGradient(0, padding, 0, padding + imgH * 0.5);
      glossGrad.addColorStop(0, '#FFFFFF');
      glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glossGrad;
      ctx.beginPath();
      ctx.ellipse(padding + imgW / 2, padding + imgH * 0.25, imgW * 0.45, imgH * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Optional Cricut CutContour vector overlay
    if (canvasSettings.showCutLine && svgContourPath) {
      ctx.save();
      ctx.translate(padding, padding);
      ctx.strokeStyle = canvasSettings.cutLineColor;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      const p = new Path2D(svgContourPath);
      ctx.stroke(p);
      ctx.restore();
    }
  }, [currentImage, distanceField, svgContourPath, offsetSettings, effectSettings, canvasSettings]);

  useEffect(() => {
    renderSticker();
  }, [renderSticker]);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Handle Canvas Click (e.g. for Magic Wand background eraser)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!magicWandActive || !currentImage || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;

    const clickCanvasX = (e.clientX - rect.left) * scaleX;
    const clickCanvasY = (e.clientY - rect.top) * scaleY;

    const padding = Math.max(80, Math.ceil(offsetSettings.thickness * 2 + (offsetSettings.secondaryEnabled ? offsetSettings.secondaryOffset * 2 : 0) + 40));
    const imgX = Math.round(clickCanvasX - padding);
    const imgY = Math.round(clickCanvasY - padding);

    const imgW = currentImage.naturalWidth || currentImage.width;
    const imgH = currentImage.naturalHeight || currentImage.height;

    if (imgX >= 0 && imgX < imgW && imgY >= 0 && imgY < imgH) {
      onMagicWandClick(imgX, imgY);
    }
  };

  // Canvas Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (magicWandActive) return;
    if (e.button === 0) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - canvasPos.x, y: e.clientY - canvasPos.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning || magicWandActive) return;
    setCanvasPos({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Zoom controls
  const handleZoom = (delta: number) => {
    onUpdateCanvasSettings((prev) => ({
      ...prev,
      zoom: Math.min(5, Math.max(0.2, Number((prev.zoom + delta).toFixed(2)))),
    }));
  };

  const handleSetZoom = (newZoom: number) => {
    onUpdateCanvasSettings((prev) => ({
      ...prev,
      zoom: Math.min(5, Math.max(0.2, Number(newZoom.toFixed(2)))),
    }));
  };

  const handleResetView = () => {
    onUpdateCanvasSettings((prev) => ({ ...prev, zoom: 1 }));
    setCanvasPos({ x: 0, y: 0 });
  };

  // Zoom to Fit screen
  const handleZoomToFit = useCallback(() => {
    if (!containerRef.current || !canvasRef.current) return;
    const containerW = containerRef.current.clientWidth - 80;
    const containerH = containerRef.current.clientHeight - 80;
    const canvasW = canvasRef.current.width || 400;
    const canvasH = canvasRef.current.height || 400;

    const fitScale = Math.min(containerW / canvasW, containerH / canvasH);
    const clampedFit = Math.min(2.5, Math.max(0.3, Number(fitScale.toFixed(2))));

    onUpdateCanvasSettings((prev) => ({ ...prev, zoom: clampedFit }));
    setCanvasPos({ x: 0, y: 0 });
  }, [onUpdateCanvasSettings]);

  // Mouse Wheel / Trackpad Pinch Zoom
  const handleWheel = (e: React.WheelEvent) => {
    // Prevent browser zoom if ctrl is pressed or standard wheel scroll
    e.preventDefault();

    const zoomFactor = e.ctrlKey ? 0.05 : 0.002;
    const delta = -e.deltaY * zoomFactor;

    onUpdateCanvasSettings((prev) => {
      const targetZoom = Math.min(5, Math.max(0.2, Number((prev.zoom + delta).toFixed(2))));
      return {
        ...prev,
        zoom: targetZoom,
      };
    });
  };

  // Keyboard shortcuts for zooming
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        handleZoom(0.25);
      } else if ((e.ctrlKey || e.metaKey) && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        handleZoom(-0.25);
      } else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        handleResetView();
      } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleZoomToFit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleZoomToFit]);

  // Background style helper
  const getCanvasBgClass = () => {
    switch (canvasSettings.backgroundMode) {
      case 'dark':
        return 'bg-checkerboard-dark';
      case 'light':
        return 'bg-white';
      case 'grid':
        return 'bg-[#F0EDF8] bg-[radial-gradient(#C4B5FD_1px,transparent_1px)] [background-size:16px_16px]';
      case 'custom':
        return '';
      default:
        return 'bg-checkerboard';
    }
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onDoubleClick={(e) => {
        if (e.target === containerRef.current) {
          handleZoomToFit();
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className={`relative flex-1 h-full overflow-hidden select-none flex items-center justify-center transition-colors ${getCanvasBgClass()}`}
      style={
        canvasSettings.backgroundMode === 'custom'
          ? { backgroundColor: canvasSettings.customColor }
          : undefined
      }
    >
      {/* Floating Canvas Toolbar */}
      <div className="absolute top-4 left-6 z-20 flex items-center gap-1.5 p-1.5 bg-white/90 backdrop-blur-md rounded-xl border border-[#E7E0F4] shadow-sm">
        {/* Background mode selectors */}
        <div className="flex items-center gap-1 pr-2 border-r border-[#E7E0F4]">
          <button
            onClick={() => onUpdateCanvasSettings((prev) => ({ ...prev, backgroundMode: 'checker' }))}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${canvasSettings.backgroundMode === 'checker' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : 'border-slate-300'}`}
            title="Checkerboard"
          >
            <div className="w-4 h-4 bg-checkerboard rounded-sm" />
          </button>
          <button
            onClick={() => onUpdateCanvasSettings((prev) => ({ ...prev, backgroundMode: 'dark' }))}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${canvasSettings.backgroundMode === 'dark' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : 'border-slate-300'}`}
            title="Dark Studio"
          >
            <div className="w-4 h-4 bg-[#1E192E] rounded-sm" />
          </button>
          <button
            onClick={() => onUpdateCanvasSettings((prev) => ({ ...prev, backgroundMode: 'light' }))}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${canvasSettings.backgroundMode === 'light' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : 'border-slate-300'}`}
            title="Pure White"
          >
            <div className="w-4 h-4 bg-white rounded-sm shadow-xs" />
          </button>
          <button
            onClick={() => onUpdateCanvasSettings((prev) => ({ ...prev, backgroundMode: 'grid' }))}
            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${canvasSettings.backgroundMode === 'grid' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : 'border-slate-300'}`}
            title="Lavender Dot Grid"
          >
            <div className="w-4 h-4 bg-[#EDE9FE] rounded-sm" />
          </button>
        </div>

        {/* Cricut cut contour toggle */}
        <button
          onClick={() => onUpdateCanvasSettings((prev) => ({ ...prev, showCutLine: !prev.showCutLine }))}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            canvasSettings.showCutLine
              ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
              : 'text-[#6B6280] hover:bg-[#F5F3FF]'
          }`}
          title="Toggle Cricut Cut Line"
        >
          {canvasSettings.showCutLine ? (
            <Eye className="w-3.5 h-3.5 text-[#10B981]" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
          <span>Cut Line</span>
        </button>

        {/* Quick Zoom Actions */}
        <div className="flex items-center gap-1 pl-2 border-l border-[#E7E0F4]">
          <button
            onClick={() => handleZoom(-0.25)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#6B6280] hover:bg-[#F5F3FF] transition-colors"
            title="Zoom Out (-)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetView}
            className="text-[11px] font-mono tabular-nums text-[#5B21B6] hover:bg-[#F5F3FF] px-1.5 py-0.5 rounded-md min-w-[42px] text-center font-bold transition-colors"
            title="Reset to 100%"
          >
            {Math.round(canvasSettings.zoom * 100)}%
          </button>
          <button
            onClick={() => handleZoom(0.25)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#6B6280] hover:bg-[#F5F3FF] transition-colors"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomToFit}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#6B6280] hover:bg-[#F5F3FF] transition-colors"
            title="Zoom to Fit Screen (F)"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Floating Bottom Zoom Dock */}
      <div className="absolute bottom-5 z-20 flex items-center gap-3 px-4 py-2 bg-white/90 backdrop-blur-md rounded-2xl border border-[#E7E0F4] shadow-md shadow-purple-950/5">
        <div className="flex items-center gap-2 pr-3 border-r border-[#E7E0F4]">
          <button
            onClick={() => handleZoom(-0.25)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#6B6280] hover:bg-[#F5F3FF] hover:text-[#5B21B6] transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <input
            type="range"
            min="25"
            max="400"
            value={Math.round(canvasSettings.zoom * 100)}
            onChange={(e) => handleSetZoom(parseInt(e.target.value, 10) / 100)}
            className="w-24 sm:w-32 h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer accent-[#10B981]"
            title="Zoom Level"
          />

          <button
            onClick={() => handleZoom(0.25)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#6B6280] hover:bg-[#F5F3FF] hover:text-[#5B21B6] transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <span className="font-mono text-xs font-bold text-[#1E172E] tabular-nums min-w-[42px] text-right">
            {Math.round(canvasSettings.zoom * 100)}%
          </span>
        </div>

        {/* Quick Zoom Presets */}
        <div className="hidden sm:flex items-center gap-1">
          <button
            onClick={handleZoomToFit}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] transition-colors"
            title="Fit to Screen"
          >
            Fit
          </button>
          {[0.5, 1, 2, 3].map((level) => (
            <button
              key={level}
              onClick={() => handleSetZoom(level)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                Math.abs(canvasSettings.zoom - level) < 0.05
                  ? 'bg-[#5B21B6] text-white shadow-xs'
                  : 'text-[#6B6280] hover:bg-[#F5F3FF] hover:text-[#1E172E]'
              }`}
            >
              {level * 100}%
            </button>
          ))}
        </div>

        <button
          onClick={handleResetView}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#6B6280] hover:bg-[#F5F3FF] hover:text-[#5B21B6] transition-colors"
          title="Reset Pan &amp; Zoom (100%)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Magic Wand Floating Guide (when active) */}
      {magicWandActive && (
        <div className="absolute top-16 left-6 z-20 flex items-center gap-2 px-3 py-1.5 bg-[#5B21B6] text-white rounded-lg text-xs font-medium shadow-md shadow-purple-900/20 animate-fade-in">
          <Wand2 className="w-3.5 h-3.5 text-[#34D399] animate-pulse" />
          <span>Magic Wand Active: Click any background area to erase it!</span>
        </div>
      )}

      {/* The Interactive Canvas */}
      <div
        className="transition-transform duration-75 cursor-default relative"
        style={{
          transform: `translate(${canvasPos.x}px, ${canvasPos.y}px) scale(${canvasSettings.zoom})`,
          cursor: magicWandActive ? 'crosshair' : isPanning ? 'grabbing' : 'grab',
        }}
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="max-w-none block transition-shadow"
        />

        {/* Realistic Corner Peel Badge (if enabled) */}
        {effectSettings.peelEffect && currentImage && (
          <div className="absolute top-12 right-12 w-10 h-10 pointer-events-none drop-shadow-md">
            <svg viewBox="0 0 40 40" className="w-full h-full">
              <polygon points="40,0 40,40 0,0" fill="#E2DCF0" opacity="0.9" />
              <polygon points="40,0 40,40 0,0" fill="url(#peelGrad)" />
              <defs>
                <linearGradient id="peelGrad" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#FFFFFF" />
                  <stop offset="100%" stop-color="#CBD5E1" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}
      </div>

      {/* Empty / Drag & Drop Dropzone Overlay */}
      {(!currentImage || isDragOver) && (
        <div
          className={`absolute inset-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-8 backdrop-blur-sm transition-all z-10 ${
            isDragOver
              ? 'border-[#10B981] bg-[#ECFDF5]/80'
              : 'border-[#C4B5FD] bg-white/70'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#8B5CF6]/20 to-[#10B981]/20 flex items-center justify-center mb-4 text-[#8B5CF6]">
            <UploadCloud className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-[#1E172E] mb-1">
            Drag &amp; Drop an image to create stickers
          </h3>
          <p className="text-xs text-[#6B6280] mb-4 text-center max-w-sm">
            Supports PNG, JPG, WebP &amp; SVG. Transparent or solid background — our smart cutter handles the rest!
          </p>

          <div className="flex items-center gap-3">
            <label className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] shadow-sm transition-colors cursor-pointer">
              Choose File
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    onFileSelect(e.target.files[0]);
                  }
                }}
                className="hidden"
              />
            </label>

            <button
              onClick={onOpenAiModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#5B21B6] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Generate with AI</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
