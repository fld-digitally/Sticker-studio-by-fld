import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Sticker prompt styles mapping
const STYLE_PROMPTS: Record<string, string> = {
  kawaii: 'cute kawaii anime style, pastel vibrant colors, smooth lines, chibi character, adorably expressive',
  retro: '1970s vintage retro cartoon, nostalgic groove, bold textured flat colors, groovy comic aesthetic',
  cyberpunk: 'futuristic cyberpunk sci-fi aesthetic, glowing neon accents, clean mechanical detail, tech badge',
  holographic: 'iridescent metallic holographic sheen, fantasy ethereal elements, vibrant prismatic highlights',
  graffiti: 'urban graffiti street art, dynamic spray paint splatter, bold hip-hop illustration, edgy sticker',
  badge: 'vintage heraldic scout badge emblem, circular typography frame, clean retro stamp insignia',
  minimal: 'minimalist clean vector silhouette, modern monoline illustration, crisp geometric elegance',
  chibi: 'super-deformed cute chibi mascot, oversized sparkling eyes, joyful tiny proportion, playful sticker',
};

// API Route: Generate AI sticker
app.post('/api/generate-sticker', async (req, res) => {
  try {
    const { prompt, style = 'kawaii' } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API is not configured. Please verify your GEMINI_API_KEY secret.',
      });
    }

    const styleDescription = STYLE_PROMPTS[style] || STYLE_PROMPTS.kawaii;
    const finalPrompt = `Die-cut sticker of ${prompt.trim()}. Style: ${styleDescription}. Single isolated subject, centered, pure clean white background, vibrant saturated colors, crisp vector contours, commercial sticker graphic art, no realistic photo background, no complex scenery.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [
          {
            text: finalPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: '1:1',
        },
      },
    });

    let imageUrl: string | null = null;
    const parts = response.candidates?.[0]?.content?.parts || [];

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        const mimeType = part.inlineData.mimeType || 'image/png';
        imageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      return res.status(422).json({
        error: 'No image was generated. Please try modifying your prompt.',
      });
    }

    return res.json({
      success: true,
      imageUrl,
      prompt: finalPrompt,
    });
  } catch (err: any) {
    console.error('Error generating sticker:', err);
    const errorMessage = err?.message || 'Failed to generate sticker';
    return res.status(500).json({
      error: errorMessage,
      isQuotaError: errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED'),
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(apiKey),
    models: ['gemini-3.1-flash-lite-image'],
  });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server start error:', err);
  process.exit(1);
});
