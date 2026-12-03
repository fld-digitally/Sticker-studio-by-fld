export interface OffsetSettings {
  enabled: boolean;
  thickness: number; // in pixels (0 to 80)
  color: string;
  fillHoles: boolean;
  smoothing: 'sharp' | 'smooth' | 'extra';
  borderStyle: 'solid' | 'gradient' | 'holographic' | 'glow';
  gradientColors: [string, string];
  
  // Secondary / Kiss-cut line
  secondaryEnabled: boolean;
  secondaryOffset: number; // additional distance
  secondaryColor: string;
  secondaryStyle: 'dashed' | 'solid';
}

export interface EffectSettings {
  shadowEnabled: boolean;
  shadowBlur: number;
  shadowOpacity: number;
  shadowDistance: number;
  shadowColor: string;
  
  holographicSheen: boolean;
  holographicOpacity: number;
  
  glossHighlight: boolean;
  peelEffect: boolean;
  peelCorner: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

export interface BackgroundRemovalSettings {
  autoRemoveWhite: boolean;
  tolerance: number; // 0 to 100
  edgeSmooth: number; // 0 to 10
  contiguousOnly: boolean;
  targetColor: string | null;
}

export interface CanvasSettings {
  backgroundMode: 'checker' | 'dark' | 'light' | 'grid' | 'custom';
  customColor: string;
  showCutLine: boolean;
  cutLineColor: string;
  zoom: number;
  rotate: number;
}

export interface ExportSettings {
  format: 'png' | 'svg' | 'svg-cutonly' | 'svg-layered';
  scale: 1 | 2 | 4;
  includeShadow: boolean;
  transparentBackground: boolean;
  customBackgroundColor: string;
  exportDpi: 300 | 150 | 72;
}

export interface StickerPreset {
  id: string;
  title: string;
  category: string;
  svgDataUri: string;
  defaultOffsetColor?: string;
}
