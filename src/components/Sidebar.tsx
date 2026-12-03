import React, { useState } from 'react';
import {
  Layers,
  Wand2,
  Sliders,
  Download,
  Sparkles,
  Upload,
  Copy,
  Scissors,
  Check,
  Palette,
  RefreshCw,
  Info,
  Grid,
} from 'lucide-react';
import {
  OffsetSettings,
  EffectSettings,
  ExportSettings,
  StickerPreset,
} from '../types/sticker';
import { PRESET_STICKERS } from '../utils/presetStickers';

interface SidebarProps {
  offsetSettings: OffsetSettings;
  onUpdateOffsetSettings: (updater: (prev: OffsetSettings) => OffsetSettings) => void;
  effectSettings: EffectSettings;
  onUpdateEffectSettings: (updater: (prev: EffectSettings) => EffectSettings) => void;
  exportSettings: ExportSettings;
  onUpdateExportSettings: (updater: (prev: ExportSettings) => ExportSettings) => void;
  onAutoRemoveBg: (tolerance: number) => void;
  onResetOriginalImage: () => void;
  magicWandActive: boolean;
  onToggleMagicWand: () => void;
  magicWandTolerance: number;
  onChangeMagicWandTolerance: (val: number) => void;
  onSelectPreset: (preset: StickerPreset) => void;
  onFileSelect: (file: File) => void;
  onOpenAiModal: () => void;
  onExport: () => void;
  onCopyToClipboard: () => void;
  onOpenSheetModal: () => void;
  isProcessing: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  offsetSettings,
  onUpdateOffsetSettings,
  effectSettings,
  onUpdateEffectSettings,
  exportSettings,
  onUpdateExportSettings,
  onAutoRemoveBg,
  onResetOriginalImage,
  magicWandActive,
  onToggleMagicWand,
  magicWandTolerance,
  onChangeMagicWandTolerance,
  onSelectPreset,
  onFileSelect,
  onOpenAiModal,
  onExport,
  onCopyToClipboard,
  onOpenSheetModal,
  isProcessing,
}) => {
  const [activeTab, setActiveTab] = useState<'outline' | 'cutout' | 'finish' | 'export'>('outline');
  const [bgTolerance, setBgTolerance] = useState(30);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const COLOR_PALETTE = [
    { name: 'Pure White', hex: '#FFFFFF' },
    { name: 'Matte Ink', hex: '#18181B' },
    { name: 'Mint Green', hex: '#10B981' },
    { name: 'Pastel Lilac', hex: '#A78BFA' },
    { name: 'Bubblegum Pink', hex: '#F472B6' },
    { name: 'Cyan Sky', hex: '#38BDF8' },
    { name: 'Sunny Gold', hex: '#FACC15' },
    { name: 'Soft Coral', hex: '#FB923C' },
  ];

  const handleCopyClick = () => {
    onCopyToClipboard();
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2200);
  };

  return (
    <aside className="w-80 lg:w-96 h-full bg-white/95 backdrop-blur-md border-l border-[#E7E0F4] flex flex-col shrink-0 z-20 shadow-[-4px_0_16px_rgba(200,190,225,0.08)]">
      {/* Tab Navigation - Lavender & Mint theme */}
      <div className="p-2 border-b border-[#E7E0F4] bg-[#FBF9FE]">
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#ECE7F6] rounded-xl">
          <button
            onClick={() => setActiveTab('outline')}
            className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all ${
              activeTab === 'outline'
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-[#6B6280] hover:text-[#1E172E]'
            }`}
          >
            <Scissors className="w-4 h-4 text-[#8B5CF6]" />
            <span className="truncate">Outline</span>
          </button>

          <button
            onClick={() => setActiveTab('cutout')}
            className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all ${
              activeTab === 'cutout'
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-[#6B6280] hover:text-[#1E172E]'
            }`}
          >
            <Wand2 className="w-4 h-4 text-[#10B981]" />
            <span className="truncate">Cutout</span>
          </button>

          <button
            onClick={() => setActiveTab('finish')}
            className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all ${
              activeTab === 'finish'
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-[#6B6280] hover:text-[#1E172E]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
            <span className="truncate">Finish</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all ${
              activeTab === 'export'
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-[#6B6280] hover:text-[#1E172E]'
            }`}
          >
            <Download className="w-4 h-4 text-[#10B981]" />
            <span className="truncate">Export</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* ================= TAB 1: OUTLINE ================= */}
        {activeTab === 'outline' && (
          <div className="space-y-6">
            {/* Outline Master Toggle */}
            <div className="flex items-center justify-between p-3.5 bg-[#FAF8FE] border border-[#E7E0F4] rounded-xl">
              <div>
                <h4 className="text-xs font-bold text-[#1E172E]">Die-Cut Offset Outline</h4>
                <p className="text-[11px] text-[#6B6280]">Add protective vinyl sticker border</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={offsetSettings.enabled}
                  onChange={(e) =>
                    onUpdateOffsetSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
              </label>
            </div>

            {offsetSettings.enabled && (
              <>
                {/* Thickness Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E172E]">Outline Thickness</span>
                    <span className="font-mono font-bold text-[#5B21B6] tabular-nums bg-[#F5F3FF] px-2 py-0.5 rounded-md border border-[#DDD6FE]">
                      {offsetSettings.thickness} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    value={offsetSettings.thickness}
                    onChange={(e) =>
                      onUpdateOffsetSettings((prev) => ({
                        ...prev,
                        thickness: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-2 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#8C82A6] font-mono">
                    <span>1px (Hairline)</span>
                    <span>18px (Standard)</span>
                    <span>60px (Ultra)</span>
                  </div>
                </div>

                {/* Outline Color */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E172E]">Border Color</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-[#6B6280]">{offsetSettings.color}</span>
                      <input
                        type="color"
                        value={offsetSettings.color}
                        onChange={(e) =>
                          onUpdateOffsetSettings((prev) => ({ ...prev, color: e.target.value }))
                        }
                        className="w-5 h-5 rounded-md border border-[#D8D0E8] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {COLOR_PALETTE.map((c) => (
                      <button
                        key={c.hex}
                        onClick={() =>
                          onUpdateOffsetSettings((prev) => ({ ...prev, color: c.hex }))
                        }
                        className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-[11px] font-medium transition-all ${
                          offsetSettings.color.toLowerCase() === c.hex.toLowerCase()
                            ? 'border-[#8B5CF6] bg-[#F5F3FF] ring-2 ring-[#8B5CF6]/20'
                            : 'border-[#E7E0F4] hover:bg-[#FAF8FE]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="truncate text-[#1E172E] text-[10px]">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fill Interior Holes Toggle */}
                <div className="p-3 bg-[#FAF8FE] border border-[#E7E0F4] rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#1E172E]">Fill Interior Holes</span>
                    </div>
                    <p className="text-[11px] text-[#6B6280]">
                      Solidifies interior gaps inside loops or limbs for clean die-cutting.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={offsetSettings.fillHoles}
                      onChange={(e) =>
                        onUpdateOffsetSettings((prev) => ({ ...prev, fillHoles: e.target.checked }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
                  </label>
                </div>

                {/* Secondary Kiss-Cut / Bleed Line */}
                <div className="p-3.5 bg-[#FAF8FE] border border-[#E7E0F4] rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#1E172E]">Secondary Kiss-Cut Line</h4>
                      <p className="text-[11px] text-[#6B6280]">Outer peel guide or peel-off margin</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={offsetSettings.secondaryEnabled}
                        onChange={(e) =>
                          onUpdateOffsetSettings((prev) => ({
                            ...prev,
                            secondaryEnabled: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#8B5CF6]"></div>
                    </label>
                  </div>

                  {offsetSettings.secondaryEnabled && (
                    <div className="space-y-2 pt-2 border-t border-[#E7E0F4]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#6B6280]">Margin Offset</span>
                        <span className="font-mono text-xs text-[#5B21B6] tabular-nums">
                          +{offsetSettings.secondaryOffset} px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="30"
                        value={offsetSettings.secondaryOffset}
                        onChange={(e) =>
                          onUpdateOffsetSettings((prev) => ({
                            ...prev,
                            secondaryOffset: parseInt(e.target.value, 10),
                          }))
                        }
                        className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 2: CUTOUT & IMAGE ================= */}
        {activeTab === 'cutout' && (
          <div className="space-y-6">
            {/* Quick Ingestion Actions */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] hover:bg-[#EDE9FE] text-xs font-bold text-[#5B21B6] transition-colors cursor-pointer text-center">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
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
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-xs font-bold text-[#065F46] transition-colors text-center"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                <span>AI Prompt</span>
              </button>
            </div>

            {/* Smart Background Removal Tool */}
            <div className="p-4 bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#1E172E] flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-[#10B981]" />
                  <span>Smart Background Cutout</span>
                </h4>
              </div>
              <p className="text-[11px] text-[#6B6280] leading-relaxed">
                Removes solid/white backgrounds outside the character using perimeter flood-fill, preserving eyes and internal details.
              </p>

              {/* Tolerance Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6B6280]">Color Tolerance</span>
                  <span className="font-mono text-xs font-bold text-[#10B981] tabular-nums">
                    {bgTolerance}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="80"
                  value={bgTolerance}
                  onChange={(e) => setBgTolerance(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => onAutoRemoveBg(bgTolerance)}
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Auto Remove BG</span>
                </button>

                <button
                  onClick={onResetOriginalImage}
                  className="py-2 px-3 rounded-xl text-xs font-semibold text-[#6B6280] bg-white border border-[#E7E0F4] hover:bg-[#F5F3FF] transition-colors"
                  title="Reset to original uploaded image"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Interactive Magic Wand Click-to-Erase */}
              <div className="pt-2 border-t border-[#E7E0F4] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1E172E]">Magic Wand Eraser</span>
                  <button
                    onClick={onToggleMagicWand}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      magicWandActive
                        ? 'bg-[#5B21B6] text-white shadow-xs'
                        : 'bg-[#EDE9FE] text-[#5B21B6] hover:bg-[#DDD6FE]'
                    }`}
                  >
                    {magicWandActive ? 'Active (Click Image)' : 'Activate Wand'}
                  </button>
                </div>
                <p className="text-[10px] text-[#8C82A6]">
                  Click directly on any stubborn color area on the canvas to erase it.
                </p>
              </div>
            </div>

            {/* Starter Presets Gallery */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[#1E172E]">Sticker Templates &amp; Starters</span>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_STICKERS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => onSelectPreset(preset)}
                    className="p-2 rounded-xl border border-[#E7E0F4] hover:border-[#8B5CF6] hover:bg-[#F5F3FF] transition-all flex flex-col items-center gap-1 group text-center"
                  >
                    <div className="w-14 h-14 rounded-lg bg-[#FAF8FE] flex items-center justify-center p-1 group-hover:scale-105 transition-transform">
                      <img
                        src={preset.svgDataUri}
                        alt={preset.title}
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#1E172E] truncate w-full">
                      {preset.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: FINISH & 3D ================= */}
        {activeTab === 'finish' && (
          <div className="space-y-6">
            {/* 3D Drop Shadow */}
            <div className="p-4 bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#1E172E]">Realistic 3D Elevation</h4>
                  <p className="text-[11px] text-[#6B6280]">Soft drop shadow under the sticker</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effectSettings.shadowEnabled}
                    onChange={(e) =>
                      onUpdateEffectSettings((prev) => ({
                        ...prev,
                        shadowEnabled: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
                </label>
              </div>

              {effectSettings.shadowEnabled && (
                <div className="space-y-3 pt-2 border-t border-[#E7E0F4]">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#6B6280]">
                      <span>Shadow Blur</span>
                      <span className="font-mono text-xs tabular-nums text-[#1E172E]">
                        {effectSettings.shadowBlur}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="40"
                      value={effectSettings.shadowBlur}
                      onChange={(e) =>
                        onUpdateEffectSettings((prev) => ({
                          ...prev,
                          shadowBlur: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#6B6280]">
                      <span>Elevation Distance</span>
                      <span className="font-mono text-xs tabular-nums text-[#1E172E]">
                        {effectSettings.shadowDistance}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="30"
                      value={effectSettings.shadowDistance}
                      onChange={(e) =>
                        onUpdateEffectSettings((prev) => ({
                          ...prev,
                          shadowDistance: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Holographic Iridescent Foil */}
            <div className="p-4 bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#1E172E] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
                    <span>Holographic Foil Sheen</span>
                  </h4>
                  <p className="text-[11px] text-[#6B6280]">Rainbow iridescent foil effect</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effectSettings.holographicSheen}
                    onChange={(e) =>
                      onUpdateEffectSettings((prev) => ({
                        ...prev,
                        holographicSheen: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#EC4899]"></div>
                </label>
              </div>

              {effectSettings.holographicSheen && (
                <div className="space-y-1 pt-2 border-t border-[#E7E0F4]">
                  <div className="flex justify-between text-xs text-[#6B6280]">
                    <span>Foil Intensity</span>
                    <span className="font-mono text-xs tabular-nums text-[#1E172E]">
                      {Math.round(effectSettings.holographicOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={Math.round(effectSettings.holographicOpacity * 100)}
                    onChange={(e) =>
                      onUpdateEffectSettings((prev) => ({
                        ...prev,
                        holographicOpacity: parseInt(e.target.value, 10) / 100,
                      }))
                    }
                    className="w-full h-1.5 bg-[#E7E0F4] rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Gloss Dome Reflection */}
            <div className="p-4 bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#1E172E]">Glossy Resin Highlight</h4>
                <p className="text-[11px] text-[#6B6280]">Shiny dome reflection overlay</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={effectSettings.glossHighlight}
                  onChange={(e) =>
                    onUpdateEffectSettings((prev) => ({
                      ...prev,
                      glossHighlight: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
              </label>
            </div>

            {/* Realistic Sticker Peel Corner */}
            <div className="p-4 bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#1E172E]">Lifted Corner Peel</h4>
                <p className="text-[11px] text-[#6B6280]">Realistic peel-back corner tab</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={effectSettings.peelEffect}
                  onChange={(e) =>
                    onUpdateEffectSettings((prev) => ({
                      ...prev,
                      peelEffect: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
              </label>
            </div>
          </div>
        )}

        {/* ================= TAB 4: EXPORT ================= */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            {/* Format Selection */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#1E172E]">Export Format</span>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => onUpdateExportSettings((prev) => ({ ...prev, format: 'png' }))}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportSettings.format === 'png'
                      ? 'border-[#10B981] bg-[#ECFDF5] ring-2 ring-[#10B981]/20'
                      : 'border-[#E7E0F4] hover:bg-[#FAF8FE]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-[#1E172E]">High-Res PNG</span>
                    <span className="text-[10px] font-semibold text-[#065F46] bg-[#D1FAE5] px-1.5 py-0.5 rounded">
                      Print Ready
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B6280]">
                    Crisp transparent raster with full die-cut outline baked in.
                  </p>
                </button>

                <button
                  onClick={() => onUpdateExportSettings((prev) => ({ ...prev, format: 'svg' }))}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportSettings.format === 'svg'
                      ? 'border-[#8B5CF6] bg-[#F5F3FF] ring-2 ring-[#8B5CF6]/20'
                      : 'border-[#E7E0F4] hover:bg-[#FAF8FE]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-[#1E172E]">Cricut / Silhouette SVG</span>
                    <span className="text-[10px] font-semibold text-[#5B21B6] bg-[#EDE9FE] px-1.5 py-0.5 rounded">
                      Cut Contour
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B6280]">
                    Embedded hi-res graphic with precision vector CutContour path.
                  </p>
                </button>

                <button
                  onClick={() =>
                    onUpdateExportSettings((prev) => ({ ...prev, format: 'svg-cutonly' }))
                  }
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportSettings.format === 'svg-cutonly'
                      ? 'border-[#8B5CF6] bg-[#F5F3FF] ring-2 ring-[#8B5CF6]/20'
                      : 'border-[#E7E0F4] hover:bg-[#FAF8FE]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-[#1E172E]">Pure Cut Path SVG</span>
                    <span className="text-[10px] font-semibold text-[#6B6280] bg-[#F0ECF8] px-1.5 py-0.5 rounded">
                      Laser &amp; Plotter
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B6280]">
                    Vector outline only (no pixels), ready for vinyl cutters &amp; plotters.
                  </p>
                </button>
              </div>
            </div>

            {/* Resolution Scale (for PNG) */}
            {exportSettings.format === 'png' && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#1E172E]">Export Resolution</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '1x Web', scale: 1 as const, desc: 'Standard' },
                    { label: '2x Retina', scale: 2 as const, desc: 'Hi-DPI' },
                    { label: '4x Print', scale: 4 as const, desc: '300 DPI' },
                  ].map((res) => (
                    <button
                      key={res.scale}
                      onClick={() =>
                        onUpdateExportSettings((prev) => ({ ...prev, scale: res.scale }))
                      }
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        exportSettings.scale === res.scale
                          ? 'border-[#10B981] bg-[#ECFDF5] font-bold text-[#065F46]'
                          : 'border-[#E7E0F4] text-[#6B6280] hover:bg-[#FAF8FE]'
                      }`}
                    >
                      <div className="text-xs">{res.label}</div>
                      <div className="text-[10px] opacity-75">{res.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Background Transparency */}
            <div className="flex items-center justify-between p-3 bg-[#FAF8FE] border border-[#E7E0F4] rounded-xl">
              <div>
                <span className="text-xs font-bold text-[#1E172E]">Transparent Background</span>
                <p className="text-[11px] text-[#6B6280]">Export without backdrop box</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportSettings.transparentBackground}
                  onChange={(e) =>
                    onUpdateExportSettings((prev) => ({
                      ...prev,
                      transparentBackground: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#D8D0E8] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#10B981]"></div>
              </label>
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={onExport}
                disabled={isProcessing}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] shadow-sm shadow-[#10B981]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  Download {exportSettings.format === 'png' ? 'High-Res PNG' : 'SVG Cut File'}
                </span>
              </button>

              <button
                onClick={handleCopyClick}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#5B21B6] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {copiedNotification ? (
                  <>
                    <Check className="w-4 h-4 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#8B5CF6]" />
                    <span>Copy Sticker PNG to Clipboard</span>
                  </>
                )}
              </button>

              <button
                onClick={onOpenSheetModal}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Grid className="w-4 h-4 text-[#10B981]" />
                <span>Generate Print &amp; Cut Sheet (Letter/A4)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
