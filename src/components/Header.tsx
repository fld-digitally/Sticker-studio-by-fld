import React from 'react';
import { Sparkles, Grid3X3, Download, Layers } from 'lucide-react';

interface HeaderProps {
  onOpenAiModal: () => void;
  onOpenSheetModal: () => void;
  onQuickExport: () => void;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAiModal,
  onOpenSheetModal,
  onQuickExport,
  isProcessing,
}) => {
  return (
    <header className="h-16 px-6 bg-white/80 backdrop-blur-md border-b border-[#E7E0F4] flex items-center justify-between z-30 shrink-0">
      {/* Zone 1: Single Wordmark */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#8B5CF6] via-[#A78BFA] to-[#34D399] p-0.5 shadow-sm">
          <div className="w-full h-full bg-[#1F1735] rounded-[10px] flex items-center justify-center text-white font-black text-lg">
            S
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight text-[#1E172E] leading-tight">
            Sticker Studio
          </span>
          <span className="text-[11px] font-medium text-[#7C6F99] leading-none">
            Die-Cut &amp; Vector Contour Maker
          </span>
        </div>
      </div>

      {/* Zone 2: Action Shortcuts */}
      <div className="hidden md:flex items-center gap-2">
        <button
          onClick={onOpenAiModal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#5B21B6] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span>AI Sticker Generator</span>
        </button>

        <button
          onClick={onOpenSheetModal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] transition-colors"
        >
          <Grid3X3 className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Print &amp; Cut Sheet</span>
        </button>
      </div>

      {/* Zone 3: Primary Action & Quick Export */}
      <div className="flex items-center gap-3">
        <button
          onClick={onQuickExport}
          disabled={isProcessing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] shadow-sm shadow-[#10B981]/20 transition-all disabled:opacity-60 active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export High-Res</span>
        </button>
      </div>
    </header>
  );
};
