import React, { useState, useRef, useEffect } from 'react';
import { X, Download, Printer, Grid, Sliders, Check } from 'lucide-react';

interface StickerSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  renderedStickerCanvas: HTMLCanvasElement | null;
}

export const StickerSheetModal: React.FC<StickerSheetModalProps> = ({
  isOpen,
  onClose,
  renderedStickerCanvas,
}) => {
  const [paperSize, setPaperSize] = useState<'letter' | 'a4'>('letter');
  const [gridCols, setGridCols] = useState(3);
  const [gridRows, setGridRows] = useState(4);
  const [spacing, setSpacing] = useState(16);
  const [includeRegMarks, setIncludeRegMarks] = useState(true);
  const sheetCanvasRef = useRef<HTMLCanvasElement>(null);

  // Render full sheet onto canvas
  useEffect(() => {
    if (!isOpen || !sheetCanvasRef.current || !renderedStickerCanvas) return;

    const canvas = sheetCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Standard 300 DPI dimensions
    // Letter: 8.5 x 11 in -> 2550 x 3300 px
    // A4: 8.27 x 11.69 in -> 2480 x 3508 px
    const sheetW = paperSize === 'letter' ? 2550 : 2480;
    const sheetH = paperSize === 'letter' ? 3300 : 3508;

    canvas.width = sheetW;
    canvas.height = sheetH;

    // White paper background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Draw Cricut/Silhouette optical registration marks
    if (includeRegMarks) {
      ctx.fillStyle = '#000000';
      const markLength = 80;
      const markThickness = 12;
      const margin = 120;

      // Top-Left corner mark
      ctx.fillRect(margin, margin, markLength, markThickness);
      ctx.fillRect(margin, margin, markThickness, markLength);

      // Top-Right corner mark
      ctx.fillRect(sheetW - margin - markLength, margin, markLength, markThickness);
      ctx.fillRect(sheetW - margin - markThickness, margin, markThickness, markLength);

      // Bottom-Left corner mark
      ctx.fillRect(margin, sheetH - margin - markThickness, markLength, markThickness);
      ctx.fillRect(margin, sheetH - margin - markLength, markThickness, markLength);

      // Bottom-Right corner mark
      ctx.fillRect(sheetW - margin - markLength, sheetH - margin - markThickness, markLength, markThickness);
      ctx.fillRect(sheetW - margin - markThickness, sheetH - margin - markLength, markThickness, markLength);
    }

    // Usable printable area
    const safeMarginX = 220;
    const safeMarginY = 220;
    const availW = sheetW - safeMarginX * 2;
    const availH = sheetH - safeMarginY * 2;

    const cellW = (availW - (gridCols - 1) * spacing * 4) / gridCols;
    const cellH = (availH - (gridRows - 1) * spacing * 4) / gridRows;

    const stickerW = renderedStickerCanvas.width;
    const stickerH = renderedStickerCanvas.height;
    const fitScale = Math.min(cellW / stickerW, cellH / stickerH) * 0.95;

    const drawW = stickerW * fitScale;
    const drawH = stickerH * fitScale;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const cellX = safeMarginX + c * (cellW + spacing * 4);
        const cellY = safeMarginY + r * (cellH + spacing * 4);

        const centerX = cellX + (cellW - drawW) / 2;
        const centerY = cellY + (cellH - drawH) / 2;

        ctx.drawImage(renderedStickerCanvas, centerX, centerY, drawW, drawH);
      }
    }
  }, [isOpen, paperSize, gridCols, gridRows, spacing, includeRegMarks, renderedStickerCanvas]);

  if (!isOpen) return null;

  const handleDownloadSheet = () => {
    if (!sheetCanvasRef.current) return;
    const link = document.createElement('a');
    link.download = `sticker-sheet-${paperSize}-${gridCols * gridRows}pack.png`;
    link.href = sheetCanvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handlePrint = () => {
    if (!sheetCanvasRef.current) return;
    const dataUrl = sheetCanvasRef.current.toDataURL('image/png');
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Sticker Sheet</title>
            <style>
              @page { size: auto; margin: 0; }
              body { margin: 0; display: flex; justify-content: center; align-items: center; }
              img { width: 100vw; height: auto; max-height: 100vh; object-fit: contain; }
            </style>
          </head>
          <body onload="window.print()">
            <img src="${dataUrl}" />
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E172E]/50 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E7E0F4] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#E7E0F4] flex items-center justify-between bg-gradient-to-r from-[#FAF8FE] to-[#F3FDF8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#10B981] to-[#34D399] p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
                <Grid className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1E172E]">Print &amp; Cut Sticker Sheet</h3>
              <p className="text-xs text-[#6B6280]">
                Tile multiple die-cut stickers with optical cutter registration marks
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B6280] hover:bg-[#F5F3FF] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3">
          {/* Controls Panel */}
          <div className="p-6 border-r border-[#E7E0F4] bg-[#FAF8FE] space-y-5 overflow-y-auto">
            {/* Sheet Size */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1E172E]">Paper Size</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaperSize('letter')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paperSize === 'letter'
                      ? 'border-[#10B981] bg-[#ECFDF5] font-bold text-[#065F46]'
                      : 'border-[#E7E0F4] text-[#6B6280] hover:bg-white'
                  }`}
                >
                  <div className="text-xs">US Letter</div>
                  <div className="text-[10px] opacity-75">8.5 &times; 11 in</div>
                </button>

                <button
                  onClick={() => setPaperSize('a4')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paperSize === 'a4'
                      ? 'border-[#10B981] bg-[#ECFDF5] font-bold text-[#065F46]'
                      : 'border-[#E7E0F4] text-[#6B6280] hover:bg-white'
                  }`}
                >
                  <div className="text-xs">ISO A4</div>
                  <div className="text-[10px] opacity-75">210 &times; 297 mm</div>
                </button>
              </div>
            </div>

            {/* Grid Layout */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#1E172E]">Grid Layout (Columns &times; Rows)</label>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[#6B6280]">
                  <span>Columns</span>
                  <span className="font-mono font-bold text-[#1E172E]">{gridCols}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="6"
                  value={gridCols}
                  onChange={(e) => setGridCols(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[#6B6280]">
                  <span>Rows</span>
                  <span className="font-mono font-bold text-[#1E172E]">{gridRows}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={gridRows}
                  onChange={(e) => setGridRows(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="p-2.5 bg-white border border-[#E7E0F4] rounded-xl flex items-center justify-between text-xs">
                <span className="text-[#6B6280]">Total Stickers</span>
                <span className="font-mono font-bold text-[#10B981] text-sm">
                  {gridCols * gridRows} stickers
                </span>
              </div>
            </div>

            {/* Registration Marks Toggle */}
            <div className="flex items-center justify-between p-3 bg-white border border-[#E7E0F4] rounded-xl">
              <div>
                <span className="text-xs font-bold text-[#1E172E]">Cutter Marks</span>
                <p className="text-[10px] text-[#6B6280]">Cricut/Silhouette sensor marks</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeRegMarks}
                  onChange={(e) => setIncludeRegMarks(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
              </label>
            </div>
          </div>

          {/* Sheet Preview */}
          <div className="col-span-2 p-6 bg-[#EDE9FE]/40 flex items-center justify-center overflow-auto">
            <div className="max-h-[60vh] max-w-full shadow-2xl rounded-lg overflow-hidden border border-[#D8D0E8] bg-white">
              <canvas ref={sheetCanvasRef} className="max-h-[58vh] max-w-full block" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#E7E0F4] bg-[#FAF8FE] flex items-center justify-between">
          <div className="text-xs text-[#6B6280]">
            Sheet Output: 300 DPI high-resolution print ready
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#5B21B6] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Sheet</span>
            </button>

            <button
              onClick={handleDownloadSheet}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] shadow-sm shadow-[#10B981]/25 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Sheet PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
