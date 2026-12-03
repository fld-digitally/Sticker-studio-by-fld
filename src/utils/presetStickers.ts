import { StickerPreset } from '../types/sticker';

export const PRESET_STICKERS: StickerPreset[] = [
  {
    id: 'boba-shiba',
    title: 'Boba Shiba',
    category: 'Kawaii',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="teaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FCD34D"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>
    <linearGradient id="cupGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#E2E8F0" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#F8FAFC" stop-opacity="0.7"/>
    </linearGradient>
  </defs>
  <!-- Shiba Ears -->
  <polygon points="110,130 80,40 170,90" fill="#F97316" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="112,120 95,65 155,95" fill="#FED7AA"/>
  <polygon points="290,130 320,40 230,90" fill="#F97316" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="288,120 305,65 245,95" fill="#FED7AA"/>
  
  <!-- Shiba Head -->
  <ellipse cx="200" cy="160" rx="110" ry="95" fill="#FB923C" stroke="#1E293B" stroke-width="8"/>
  <!-- White Cheeks -->
  <path d="M 120,180 C 120,230 160,245 200,245 C 240,245 280,230 280,180 C 280,160 250,140 200,140 C 150,140 120,160 120,180 Z" fill="#FFFFFF"/>
  <!-- Eyes -->
  <ellipse cx="155" cy="155" rx="10" ry="14" fill="#0F172A"/>
  <circle cx="158" cy="150" r="4" fill="#FFFFFF"/>
  <ellipse cx="245" cy="155" rx="10" ry="14" fill="#0F172A"/>
  <circle cx="248" cy="150" r="4" fill="#FFFFFF"/>
  <!-- Cute Eyebrows -->
  <circle cx="155" cy="130" r="7" fill="#FED7AA"/>
  <circle cx="245" cy="130" r="7" fill="#FED7AA"/>
  <!-- Nose & Mouth -->
  <ellipse cx="200" cy="178" rx="8" ry="6" fill="#0F172A"/>
  <path d="M 194,185 Q 200,192 206,185" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
  <!-- Blush -->
  <ellipse cx="135" cy="175" rx="14" ry="8" fill="#F43F5E" opacity="0.6"/>
  <ellipse cx="265" cy="175" rx="14" ry="8" fill="#F43F5E" opacity="0.6"/>

  <!-- Boba Cup Body -->
  <path d="M 140,220 L 155,360 Q 155,375 200,375 Q 245,375 245,360 L 260,220 Z" fill="url(#teaGrad)" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  <!-- Cup Lid -->
  <ellipse cx="200" cy="220" rx="65" ry="16" fill="#A855F7" stroke="#1E293B" stroke-width="8"/>
  <!-- Straw -->
  <rect x="190" y="80" width="20" height="150" rx="8" fill="#EC4899" stroke="#1E293B" stroke-width="7" transform="rotate(-8 200 150)"/>
  
  <!-- Boba Pearls -->
  <circle cx="175" cy="345" r="10" fill="#1E293B"/>
  <circle cx="205" cy="352" r="11" fill="#1E293B"/>
  <circle cx="225" cy="340" r="9" fill="#1E293B"/>
  <circle cx="185" cy="325" r="10" fill="#1E293B"/>
  <circle cx="215" cy="328" r="10" fill="#1E293B"/>
  <circle cx="165" cy="330" r="8" fill="#1E293B"/>
  
  <!-- Little Paws Holding Cup -->
  <circle cx="140" cy="250" r="18" fill="#FFFFFF" stroke="#1E293B" stroke-width="6"/>
  <circle cx="260" cy="250" r="18" fill="#FFFFFF" stroke="#1E293B" stroke-width="6"/>
</svg>
`)}`,
  },
  {
    id: 'cyber-cat',
    title: 'Cyber Cat',
    category: 'Cyberpunk',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="cyberVisor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#06B6D4"/>
      <stop offset="50%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
    <linearGradient id="neonEar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#A855F7"/>
      <stop offset="100%" stop-color="#3B82F6"/>
    </linearGradient>
  </defs>
  <!-- Cyber Ears -->
  <polygon points="90,140 60,30 160,80" fill="#1E1B4B" stroke="#06B6D4" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="98,125 78,55 145,88" fill="url(#neonEar)"/>
  <polygon points="310,140 340,30 240,80" fill="#1E1B4B" stroke="#EC4899" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="302,125 322,55 255,88" fill="url(#neonEar)"/>
  
  <!-- Cyber Cat Face -->
  <ellipse cx="200" cy="180" rx="120" ry="100" fill="#0F172A" stroke="#38BDF8" stroke-width="8"/>
  
  <!-- Cybernetic Cheek Plates -->
  <path d="M 85,170 L 125,230 L 105,250 Z" fill="#334155" stroke="#06B6D4" stroke-width="5"/>
  <path d="M 315,170 L 275,230 L 295,250 Z" fill="#334155" stroke="#EC4899" stroke-width="5"/>

  <!-- Glowing Neon Visor -->
  <path d="M 105,140 Q 200,120 295,140 L 285,195 Q 200,215 115,195 Z" fill="url(#cyberVisor)" stroke="#FFFFFF" stroke-width="4"/>
  <path d="M 120,155 L 280,155" stroke="#FFFFFF" stroke-width="3" opacity="0.8"/>
  <circle cx="150" cy="170" r="4" fill="#FFFFFF"/>
  <circle cx="250" cy="170" r="4" fill="#FFFFFF"/>
  
  <!-- Nose & Mouth -->
  <polygon points="200,225 192,215 208,215" fill="#F43F5E"/>
  <path d="M 188,230 Q 200,240 212,230" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>

  <!-- Cyber Collar -->
  <path d="M 130,270 L 270,270 L 250,330 L 150,330 Z" fill="#1E293B" stroke="#EC4899" stroke-width="7"/>
  <circle cx="200" cy="300" r="16" fill="#F59E0B" stroke="#FFFFFF" stroke-width="4"/>
</svg>
`)}`,
  },
  {
    id: 'retro-van',
    title: '70s Surf Van',
    category: 'Retro',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <!-- Surfboard on Top -->
  <path d="M 70,110 C 130,70 270,70 330,110 C 270,125 130,125 70,110 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="7"/>
  <path d="M 70,110 C 130,95 270,95 330,110" fill="none" stroke="#EF4444" stroke-width="5"/>
  <rect x="150" y="110" width="100" height="10" rx="4" fill="#334155" stroke="#1E293B" stroke-width="4"/>

  <!-- Van Main Body -->
  <path d="M 90,125 L 310,125 Q 330,125 335,160 L 340,290 Q 340,305 320,305 L 80,305 Q 60,305 60,290 L 65,160 Q 70,125 90,125 Z" fill="#38BDF8" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  
  <!-- Retro Sunset Stripes -->
  <path d="M 62,210 L 338,210 L 339,235 L 61,235 Z" fill="#F97316"/>
  <path d="M 61,235 L 339,235 L 340,260 L 60,260 Z" fill="#FACC15"/>

  <!-- Split Windshield -->
  <path d="M 85,145 L 185,145 L 185,195 L 80,195 Z" fill="#E0F2FE" stroke="#1E293B" stroke-width="6"/>
  <path d="M 215,145 L 315,145 L 320,195 L 215,195 Z" fill="#E0F2FE" stroke="#1E293B" stroke-width="6"/>

  <!-- Headlights -->
  <circle cx="95" cy="275" r="18" fill="#FEF08A" stroke="#1E293B" stroke-width="6"/>
  <circle cx="305" cy="275" r="18" fill="#FEF08A" stroke="#1E293B" stroke-width="6"/>
  <circle cx="200" cy="265" r="22" fill="#FFFFFF" stroke="#1E293B" stroke-width="6"/>
  <!-- Peace Emblem in Center -->
  <path d="M 200,245 L 200,285 M 200,265 L 185,280 M 200,265 L 215,280" stroke="#1E293B" stroke-width="4"/>

  <!-- Wheels -->
  <rect x="75" y="295" width="45" height="35" rx="10" fill="#1E293B"/>
  <rect x="280" y="295" width="45" height="35" rx="10" fill="#1E293B"/>
  <!-- Front Bumper -->
  <rect x="65" y="300" width="270" height="20" rx="8" fill="#E2E8F0" stroke="#1E293B" stroke-width="6"/>
</svg>
`)}`,
  },
  {
    id: 'holo-diamond',
    title: 'Prism Gem',
    category: 'Holographic',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="gemGrad1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EC4899"/>
      <stop offset="50%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#3B82F6"/>
    </linearGradient>
    <linearGradient id="gemGrad2" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#06B6D4"/>
      <stop offset="50%" stop-color="#10B981"/>
      <stop offset="100%" stop-color="#FACC15"/>
    </linearGradient>
  </defs>
  <!-- Sparkles around -->
  <path d="M 70,120 Q 90,120 90,100 Q 90,120 110,120 Q 90,120 90,140 Q 90,120 70,120 Z" fill="#FACC15"/>
  <path d="M 310,90 Q 325,90 325,75 Q 325,90 340,90 Q 325,90 325,105 Q 325,90 310,90 Z" fill="#38BDF8"/>
  <path d="M 300,280 Q 315,280 315,265 Q 315,280 330,280 Q 315,280 315,295 Q 315,280 300,280 Z" fill="#EC4899"/>

  <!-- Diamond Crown -->
  <polygon points="120,130 280,130 350,190 50,190" fill="url(#gemGrad1)" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  <!-- Crown Facets -->
  <polygon points="120,130 160,190 240,190 280,130" fill="#F472B6" opacity="0.6"/>
  <polygon points="160,190 200,130 240,190" fill="#FFFFFF" opacity="0.7"/>
  <polygon points="50,190 120,130 160,190" fill="#60A5FA" opacity="0.6"/>
  <polygon points="350,190 280,130 240,190" fill="#A78BFA" opacity="0.6"/>

  <!-- Diamond Pavilion (Bottom Cone) -->
  <polygon points="50,190 350,190 200,340" fill="url(#gemGrad2)" stroke="#1E293B" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="160,190 240,190 200,340" fill="#38BDF8" opacity="0.75"/>
  <polygon points="50,190 160,190 200,340" fill="#34D399" opacity="0.5"/>
  <polygon points="350,190 240,190 200,340" fill="#FBBF24" opacity="0.6"/>
</svg>
`)}`,
  },
  {
    id: 'space-astro',
    title: 'Cosmic Astro',
    category: 'Space',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="cosmicGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FCD34D"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <!-- Tiny Planet in hand -->
  <ellipse cx="310" cy="230" rx="30" ry="30" fill="#6366F1" stroke="#1E293B" stroke-width="6"/>
  <path d="M 265,230 Q 310,210 355,230 Q 310,250 265,230 Z" fill="#F43F5E" opacity="0.8"/>
  
  <!-- Backpack -->
  <rect x="120" y="140" width="160" height="150" rx="30" fill="#94A3B8" stroke="#1E293B" stroke-width="8"/>
  <rect x="100" y="180" width="30" height="80" rx="10" fill="#64748B" stroke="#1E293B" stroke-width="6"/>
  
  <!-- Suit Body -->
  <ellipse cx="200" cy="240" rx="75" ry="85" fill="#F8FAFC" stroke="#1E293B" stroke-width="8"/>
  <!-- Chest Patch -->
  <rect x="175" y="210" width="50" height="35" rx="8" fill="#38BDF8" stroke="#1E293B" stroke-width="4"/>
  <circle cx="190" cy="227" r="5" fill="#EF4444"/>
  <circle cx="210" cy="227" r="5" fill="#10B981"/>

  <!-- Helmet -->
  <circle cx="200" cy="130" r="75" fill="#FFFFFF" stroke="#1E293B" stroke-width="8"/>
  <!-- Gold Mirrored Visor -->
  <ellipse cx="200" cy="130" rx="55" ry="40" fill="url(#cosmicGold)" stroke="#1E293B" stroke-width="6"/>
  <ellipse cx="185" cy="120" rx="14" ry="7" fill="#FFFFFF" opacity="0.9" transform="rotate(-15 185 120)"/>

  <!-- Legs -->
  <path d="M 160,310 L 150,360 Q 150,375 175,375 L 180,375 L 180,310 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="8"/>
  <path d="M 240,310 L 250,360 Q 250,375 225,375 L 220,375 L 220,310 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="8"/>
  <!-- Boots -->
  <rect x="140" y="360" width="45" height="18" rx="8" fill="#0284C7" stroke="#1E293B" stroke-width="6"/>
  <rect x="215" y="360" width="45" height="18" rx="8" fill="#0284C7" stroke="#1E293B" stroke-width="6"/>
</svg>
`)}`,
  },
  {
    id: 'spicy-sauce',
    title: 'Stay Spicy',
    category: 'Vintage',
    defaultOffsetColor: '#FFFFFF',
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <!-- Flame Behind -->
  <path d="M 200,40 Q 260,110 240,170 Q 290,140 280,210 Q 300,260 250,310 Q 200,360 150,310 Q 100,260 120,210 Q 110,140 160,170 Q 140,110 200,40 Z" fill="#F97316" stroke="#1E293B" stroke-width="8"/>
  <path d="M 200,90 Q 240,140 225,180 Q 255,160 245,210 Q 260,250 220,280 Q 200,300 180,280 Q 140,250 155,210 Q 145,160 175,180 Q 160,140 200,90 Z" fill="#FACC15"/>

  <!-- Bottle Cap -->
  <rect x="180" y="100" width="40" height="25" rx="6" fill="#10B981" stroke="#1E293B" stroke-width="6"/>
  <!-- Bottle Neck -->
  <path d="M 185,125 L 215,125 L 225,170 L 175,170 Z" fill="#DC2626" stroke="#1E293B" stroke-width="7"/>
  <!-- Bottle Body -->
  <rect x="155" y="170" width="90" height="150" rx="18" fill="#EF4444" stroke="#1E293B" stroke-width="8"/>
  
  <!-- Label -->
  <rect x="165" y="195" width="70" height="90" rx="10" fill="#FEF3C7" stroke="#1E293B" stroke-width="5"/>
  <text x="200" y="230" font-family="sans-serif" font-weight="900" font-size="18" fill="#DC2626" text-anchor="middle">STAY</text>
  <text x="200" y="255" font-family="sans-serif" font-weight="900" font-size="20" fill="#1E293B" text-anchor="middle">SPICY</text>
  <polygon points="190,265 210,265 200,278" fill="#10B981"/>
</svg>
`)}`,
  },
];
