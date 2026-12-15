import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const getApiKey = (): string => {
  const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!key) {
    throw new Error('A API do Gemini não foi inicializada. A variável de ambiente GEMINI_API_KEY está faltando no servidor.');
  }
  return key;
};

const getGenAI = (): GoogleGenAI => {
  return new GoogleGenAI({
    apiKey: getApiKey(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const stripBase64Prefix = (base64: string): string => {
  if (base64.includes(',')) {
    return base64.split(',')[1];
  }
  return base64;
};

const extractImageFromResponse = (response: any): string | null => {
  const candidates = response?.candidates;
  if (candidates && candidates.length > 0) {
    for (const cand of candidates) {
      for (const part of cand.content?.parts || []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          return `data:${mime};base64,${part.inlineData.data}`;
        }
      }
    }
  }
  return null;
};

const handleApiError = (err: any, res: Response, defaultMessage: string) => {
  const errMsg = err?.message || String(err);
  const status = err?.status || 500;
  console.error(`[Server Error] ${defaultMessage}:`, errMsg);

  const isQuota =
    status === 429 ||
    errMsg.includes('RESOURCE_EXHAUSTED') ||
    errMsg.includes('quota') ||
    errMsg.includes('Free Tier') ||
    errMsg.includes('rate-limits');

  if (isQuota) {
    return res.status(429).json({
      error: 'Cota de geração atingida no plano gratuito da API do Google AI Studio. Os modelos de imagem (gemini-3.1-flash-lite-image) exigem uma chave de API com faturamento Pay-As-You-Go ativado.',
      isQuotaError: true,
    });
  }

  return res.status(status >= 400 && status < 600 ? status : 500).json({
    error: errMsg || defaultMessage,
  });
};

// 1. Image Generation
app.post('/api/generate-image', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { prompt, cleanPrompt, aspectRatio = '1:1', referenceImage } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const validAspectRatio = ['1:1', '3:4', '4:3', '9:16', '16:9'].includes(aspectRatio) ? aspectRatio : '1:1';

    // Reference image generation
    if (referenceImage?.base64) {
      console.log('[Server] Generating image with reference');
      const parts: any[] = [
        {
          inlineData: {
            data: stripBase64Prefix(referenceImage.base64),
            mimeType: referenceImage.mimeType || 'image/png',
          },
        },
        { text: prompt },
      ];

      let imageBytes: string | null = null;
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: { parts },
        });
        imageBytes = extractImageFromResponse(response);
      } catch (err: any) {
        console.warn('[Server] Reference generation with gemini-3.1-flash-lite-image failed, trying gemini-nano-banana-2.1:', err?.message);
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-nano-banana-2.1',
            contents: { parts },
          });
          imageBytes = extractImageFromResponse(response);
        } catch (innerErr) {
          console.error('[Server] Secondary model also failed:', innerErr);
          throw err;
        }
      }

      if (imageBytes) {
        return res.json({ imageUrl: imageBytes });
      }
      throw new Error('A geração com imagem de referência falhou ou não retornou uma imagem válida.');
    }

    // Normal generation
    console.log('[Server] Generating image with prompt:', prompt.slice(0, 120));
    let imageBytes: string | null = null;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: { aspectRatio: validAspectRatio },
        },
      });
      imageBytes = extractImageFromResponse(response);
    } catch (err: any) {
      console.warn('[Server] gemini-3.1-flash-lite-image failed:', err?.message);
      if (cleanPrompt) {
        console.log('[Server] Retrying with cleanPrompt...');
        try {
          const cleanResp = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite-image',
            contents: { parts: [{ text: cleanPrompt }] },
            config: {
              imageConfig: { aspectRatio: validAspectRatio },
            },
          });
          imageBytes = extractImageFromResponse(cleanResp);
        } catch (cleanErr: any) {
          console.warn('[Server] cleanPrompt attempt also failed:', cleanErr?.message);
        }
      }

      if (!imageBytes) {
        try {
          console.log('[Server] Trying fallback with gemini-nano-banana-2.1...');
          const nanoResp = await ai.models.generateContent({
            model: 'gemini-nano-banana-2.1',
            contents: { parts: [{ text: cleanPrompt || prompt }] },
            config: {
              imageConfig: { aspectRatio: validAspectRatio },
            },
          });
          imageBytes = extractImageFromResponse(nanoResp);
        } catch (nanoErr) {
          console.error('[Server] Fallback model failed:', nanoErr);
          throw err;
        }
      }
    }

    if (imageBytes) {
      return res.json({ imageUrl: imageBytes });
    }

    throw new Error('Não foi possível gerar a imagem. Ela pode ter sido bloqueada pelos filtros de segurança da API ou houve uma instabilidade momentânea.');
  } catch (err: any) {
    return handleApiError(err, res, 'Falha ao gerar imagem');
  }
});

// 2. Image Editing
app.post('/api/edit-image', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { prompt, fallbackPrompt, image } = req.body;

    if (!image?.base64) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const imagePart = {
      inlineData: {
        data: stripBase64Prefix(image.base64),
        mimeType: image.mimeType || 'image/png',
      },
    };

    let imageBytes: string | null = null;

    // Try primary prompt
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts: [imagePart, { text: prompt }] },
      });
      imageBytes = extractImageFromResponse(response);
    } catch (err: any) {
      console.warn('[Server] Primary edit failed:', err?.message);
    }

    // Try fallback prompt if primary failed
    if (!imageBytes && fallbackPrompt) {
      console.warn('[Server] Retrying edit with fallback prompt');
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: { parts: [imagePart, { text: fallbackPrompt }] },
        });
        imageBytes = extractImageFromResponse(response);
      } catch (err: any) {
        console.warn('[Server] Fallback edit failed:', err?.message);
      }
    }

    // Try gemini-nano-banana-2.1 as additional model fallback
    if (!imageBytes) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-nano-banana-2.1',
          contents: { parts: [imagePart, { text: fallbackPrompt || prompt }] },
        });
        imageBytes = extractImageFromResponse(response);
      } catch (err: any) {
        console.error('[Server] gemini-nano-banana-2.1 edit failed:', err?.message);
      }
    }

    if (imageBytes) {
      return res.json({ imageUrl: imageBytes });
    }

    throw new Error('Não foi possível editar a imagem. A instrução pode ter violado filtros de segurança ou falhou.');
  } catch (err: any) {
    return handleApiError(err, res, 'Falha ao editar imagem');
  }
});

// 3. Compose Images
app.post('/api/compose-images', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { prompt, image1, image2 } = req.body;

    if (!image1?.base64 || !image2?.base64) {
      return res.status(400).json({ error: 'Both image1 and image2 are required' });
    }

    const parts = [
      { inlineData: { data: stripBase64Prefix(image1.base64), mimeType: image1.mimeType || 'image/png' } },
      { inlineData: { data: stripBase64Prefix(image2.base64), mimeType: image2.mimeType || 'image/png' } },
      { text: prompt },
    ];

    let imageBytes: string | null = null;
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts },
      });
      imageBytes = extractImageFromResponse(response);
    } catch (err: any) {
      console.warn('[Server] Compose with gemini-3.1-flash-lite-image failed, trying gemini-nano-banana-2.1:', err?.message);
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-nano-banana-2.1',
          contents: { parts },
        });
        imageBytes = extractImageFromResponse(response);
      } catch (innerErr) {
        console.error('[Server] Secondary model compose failed:', innerErr);
        throw err;
      }
    }

    if (imageBytes) {
      return res.json({ imageUrl: imageBytes });
    }

    throw new Error('Falha ao compor as duas imagens.');
  } catch (err: any) {
    return handleApiError(err, res, 'Falha ao compor imagens');
  }
});

// 4. Suggest Details
app.post('/api/suggest-details', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { instruction } = req.body;

    if (!instruction) {
      return res.status(400).json({ error: 'Instruction is required' });
    }

    let response: any = null;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: instruction,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
              description: 'Uma frase descritiva curta para enriquecer um prompt de imagem.',
            },
          },
        },
      });
    } catch (primaryErr: any) {
      console.warn('[Server] gemini-3.8-flash suggestion failed, falling back to gemini-3.1-flash-lite:', primaryErr?.message);
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: instruction,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
              description: 'Uma frase descritiva curta para enriquecer um prompt de imagem.',
            },
          },
        },
      });
    }

    const jsonStr = response?.text?.trim() || '[]';
    let parsed = [];
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      console.error('[Server] Failed to parse suggestions JSON:', e);
    }

    return res.json({ suggestions: Array.isArray(parsed) ? parsed : [] });
  } catch (err: any) {
    console.error('[Server Error /api/suggest-details]:', err);
    res.status(500).json({ error: err.message || 'Falha ao sugerir detalhes' });
  }
});

// 5. Enhance Prompt
app.post('/api/enhance-prompt', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { instruction } = req.body;

    if (!instruction) {
      return res.status(400).json({ error: 'Instruction is required' });
    }

    let response: any = null;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: instruction,
      });
    } catch (primaryErr: any) {
      console.warn('[Server] gemini-3.8-flash enhancement failed, falling back to gemini-3.1-flash-lite:', primaryErr?.message);
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: instruction,
      });
    }

    const enhanced = (response?.text || '').trim().replace(/^"|"$/g, '');
    return res.json({ enhancedPrompt: enhanced });
  } catch (err: any) {
    console.error('[Server Error /api/enhance-prompt]:', err);
    res.status(500).json({ error: err.message || 'Falha ao aprimorar prompt' });
  }
});

// 6. Generic Image Transformation (Quick Edits: Pose, Background, Angle, Face, Style, Lighting, Outfit, Body, etc.)
app.post('/api/transform-image', async (req: Request, res: Response) => {
  try {
    const ai = getGenAI();
    const { image, instruction } = req.body;

    if (!image?.base64 || !instruction) {
      return res.status(400).json({ error: 'Image and instruction are required' });
    }

    const parts = [
      {
        inlineData: {
          data: stripBase64Prefix(image.base64),
          mimeType: image.mimeType || 'image/png',
        },
      },
      { text: instruction },
    ];

    let imageBytes: string | null = null;
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts },
      });
      imageBytes = extractImageFromResponse(response);
    } catch (err: any) {
      console.warn('[Server] Transform with gemini-3.1-flash-lite-image failed, trying gemini-nano-banana-2.1:', err?.message);
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-nano-banana-2.1',
          contents: { parts },
        });
        imageBytes = extractImageFromResponse(response);
      } catch (innerErr) {
        console.error('[Server] Secondary transform model failed:', innerErr);
        throw err;
      }
    }

    if (imageBytes) {
      return res.json({ imageUrl: imageBytes });
    }

    throw new Error('A transformação da imagem falhou ou não retornou uma imagem.');
  } catch (err: any) {
    return handleApiError(err, res, 'Falha ao transformar imagem');
  }
});

// 7. Generate Video from Image (Veo)
app.post('/api/generate-video', async (req: Request, res: Response) => {
  try {
    const apiKey = getApiKey();
    const ai = getGenAI();
    const { image, prompt, aspectRatio = '16:9' } = req.body;

    if (!image?.base64 || !prompt) {
      return res.status(400).json({ error: 'Image and prompt are required' });
    }

    console.log(`[Server] Generating video with prompt: "${prompt}" and aspect: ${aspectRatio}`);
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-lite-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: stripBase64Prefix(image.base64),
        mimeType: image.mimeType || 'image/png',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9',
      },
    });

    while (!operation.done) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error('A geração do vídeo foi concluída, mas nenhum link de download foi retornado.');
    }

    // Securely download the video bytes on the server using server-side API key
    const videoFetch = await fetch(`${downloadLink}&key=${apiKey}`);
    if (!videoFetch.ok) {
      throw new Error(`Falha ao baixar o arquivo de vídeo gerado: ${videoFetch.statusText}`);
    }

    const arrayBuffer = await videoFetch.arrayBuffer();
    const videoBase64 = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:video/mp4;base64,${videoBase64}`;

    return res.json({ videoUrl: dataUrl });
  } catch (err: any) {
    console.error('[Server Error /api/generate-video]:', err);
    res.status(500).json({ error: err.message || 'Falha na geração do vídeo' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Forja de Imagens server running on port ${PORT}`);
  });

  // Set timeout to 5 minutes to handle long video and image generation
  server.setTimeout(300000);
}

startServer();
