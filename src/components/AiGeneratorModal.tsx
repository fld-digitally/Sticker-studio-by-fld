import React, { useState } from 'react';
import { X, Sparkles, Wand2, AlertCircle, Loader2 } from 'lucide-react';

interface AiGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStickerGenerated: (dataUri: string) => void;
}

const STYLES = [
  { id: 'kawaii', name: 'Kawaii Anime', tag: 'Cute, pastel & expressive' },
  { id: 'retro', name: '70s Vintage', tag: 'Groovy, warm & comic' },
  { id: 'cyberpunk', name: 'Cyberpunk', tag: 'Neon, tech & metallic' },
  { id: 'holographic', name: 'Holographic', tag: 'Prismatic & ethereal' },
  { id: 'chibi', name: 'Chibi Mascot', tag: 'Tiny body & sparkly eyes' },
  { id: 'graffiti', name: 'Street Art', tag: 'Bold outlines & spray' },
  { id: 'badge', name: 'Vintage Badge', tag: 'Emblem insignia design' },
  { id: 'minimal', name: 'Minimal Vector', tag: 'Clean monoline graphic' },
];

const PROMPT_INSPIRATIONS = [
  'Kawaii baby dino drinking matcha boba tea',
  'Cyberpunk kitten wearing neon visor and jetpack',
  'Groovy 70s psychedelic magic mushroom with sunglasses',
  'Holographic iridescent crystal butterfly with sparkles',
  'Retro pixel art heart potion bottle',
  'Cozy sleeping red panda on a giant donut',
];

export const AiGeneratorModal: React.FC<AiGeneratorModalProps> = ({
  isOpen,
  onClose,
  onStickerGenerated,
}) => {
  const [prompt, setPrompt] = useState('Kawaii Shiba Inu puppy eating a strawberry mochi');
  const [selectedStyle, setSelectedStyle] = useState('kawaii');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/generate-sticker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          style: selectedStyle,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate sticker.');
      }

      onStickerGenerated(data.imageUrl);
      onClose();
    } catch (err: any) {
      console.error('AI Generation Error:', err);
      setErrorMessage(
        err.message || 'Something went wrong while generating the image. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E172E]/50 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#E7E0F4] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#E7E0F4] flex items-center justify-between bg-gradient-to-r from-[#FAF8FE] to-[#F3FDF8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#8B5CF6] to-[#10B981] p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#8B5CF6]" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1E172E]">AI Sticker Creator</h3>
              <p className="text-xs text-[#6B6280]">
                Describe your dream sticker — generated with isolated clean borders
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Prompt Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#1E172E]">Sticker Prompt</label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="E.g. Cute baby dragon curled around a crystal gemstone..."
                className="w-full p-3.5 text-xs text-[#1E172E] bg-[#FAF8FE] border border-[#E7E0F4] rounded-2xl focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* Quick Inspirations */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#6B6280]">Inspiration Ideas:</span>
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_INSPIRATIONS.map((insp) => (
                <button
                  key={insp}
                  onClick={() => setPrompt(insp)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-[#5B21B6] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] transition-colors text-left"
                >
                  {insp}
                </button>
              ))}
            </div>
          </div>

          {/* Style Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#1E172E]">Artistic Style</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStyle(st.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    selectedStyle === st.id
                      ? 'border-[#10B981] bg-[#ECFDF5] ring-2 ring-[#10B981]/20'
                      : 'border-[#E7E0F4] hover:bg-[#FAF8FE]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#1E172E]">{st.name}</div>
                  <div className="text-[10px] text-[#6B6280] truncate">{st.tag}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Error Message if quota or network issue */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold">Generation Notice:</span>
                <p className="text-[11px] leading-relaxed">{errorMessage}</p>
                <p className="text-[10px] text-red-500">
                  Tip: You can also upload any image directly or test our curated starter sticker library in the Cutout tab!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#E7E0F4] bg-[#FAF8FE] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#6B6280] hover:bg-[#F0ECF8] transition-colors"
          >
            Cancel
          </button>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] shadow-sm shadow-[#10B981]/25 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Crafting Sticker...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Sticker</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
