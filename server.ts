import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const PLANT_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    isPlantImage: {
      type: 'boolean',
      description: 'True only if the image clearly shows a plant, leaf, crop, stem, or foliage suitable for inspection. False if blurry, non-plant object, or unrecognizable.',
    },
    rejectionReason: {
      type: 'string',
      description: 'If isPlantImage is false, explain clearly why the image cannot be diagnosed (e.g. not a plant leaf, too blurry, severe lighting glare). Empty string if valid.',
    },
    plantName: {
      type: 'string',
      description: 'Identified plant common name and scientific species when visible, or Unidentified Plant if species cannot be confirmed.',
    },
    status: {
      type: 'string',
      enum: ['Healthy', 'Needs Attention', 'High Concern'],
      description: 'Overall health status indicator.',
    },
    classification: {
      type: 'string',
      enum: ['Healthy', 'Potentially Diseased', 'Unclear'],
      description: 'Primary diagnostic classification.',
    },
    detectedDisease: {
      type: 'string',
      description: 'Detected disease, pest, nutrient deficiency, or "No Disease Detected (Healthy)" if healthy.',
    },
    healthScore: {
      type: 'integer',
      description: 'Estimated plant foliage health score from 0 to 100.',
    },
    confidence: {
      type: 'integer',
      description: 'Model visual assessment confidence from 0 to 100.',
    },
    severity: {
      type: 'string',
      enum: ['None', 'Low', 'Moderate', 'High'],
      description: 'Severity assessment of visible symptoms.',
    },
    symptoms: {
      type: 'array',
      items: { type: 'string' },
      description: 'Specific visible leaf or stem symptoms observed in the photo.',
    },
    diseaseDescription: {
      type: 'string',
      description: 'Concise agronomic explanation of the observed condition or healthy leaf traits.',
    },
    possibleCauses: {
      type: 'array',
      items: { type: 'string' },
      description: 'Likely fungal, bacterial, viral, pest, environmental, or watering causes.',
    },
    nextSteps: {
      type: 'array',
      items: { type: 'string' },
      description: 'Prioritized practical next actions the grower should take.',
    },
    treatmentRecommendations: {
      type: 'object',
      properties: {
        careMethods: { type: 'array', items: { type: 'string' } },
        safeTreatments: { type: 'array', items: { type: 'string' } },
        organicAlternatives: { type: 'array', items: { type: 'string' } },
        watering: { type: 'string' },
        sunlight: { type: 'string' },
        soilCare: { type: 'string' },
        preventionTips: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'careMethods',
        'safeTreatments',
        'organicAlternatives',
        'watering',
        'sunlight',
        'soilCare',
        'preventionTips',
      ],
    },
  },
  required: [
    'isPlantImage',
    'rejectionReason',
    'plantName',
    'status',
    'classification',
    'detectedDisease',
    'healthScore',
    'confidence',
    'severity',
    'symptoms',
    'diseaseDescription',
    'possibleCauses',
    'nextSteps',
    'treatmentRecommendations',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = getAiClient();
    res.json({
      status: 'ok',
      aiConfigured: Boolean(ai),
    });
  });

  app.post('/api/analyze-plant', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Plant disease detection is currently unavailable because no AI model key is configured on the server.',
        unavailable: true,
      });
      return;
    }

    const body = req.body as {
      imageBase64?: unknown;
      mimeType?: unknown;
      language?: unknown;
    };

    const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const language = body.language === 'te' ? 'te' : 'en';

    const allowedMimes = new Set(['image/jpeg', 'image/jpg', 'image/png']);
    if (!allowedMimes.has(mimeType)) {
      res.status(400).json({
        error: 'Unsupported image format. Please upload a JPG, JPEG, or PNG leaf photo.',
      });
      return;
    }

    if (!rawBase64 || rawBase64.length < 100) {
      res.status(400).json({
        error: 'No valid image payload was provided.',
      });
      return;
    }

    const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;

    const languageInstruction =
      language === 'te'
        ? 'Write all descriptive string fields (rejectionReason, plantName, detectedDisease, symptoms, diseaseDescription, possibleCauses, nextSteps, and all fields inside treatmentRecommendations) in clear, natural Telugu script (తెలుగు). Keep the enum fields status, classification, and severity strictly in their exact English enum values.'
        : 'Write all descriptive string fields in clear, practical English suitable for home gardeners and farmers.';

    const systemInstruction = [
      'You are an expert agricultural plant pathologist and botanist analyzing plant leaf images.',
      'Inspect the provided image carefully and honestly.',
      'If the image does NOT show a plant, leaf, stem, or crop, or if it is too blurry, dark, or obstructed to evaluate, set isPlantImage to false, set classification to "Unclear", set confidence appropriately low, and explain clearly in rejectionReason.',
      'Never invent symptoms that are not visible in the image. Base your confidence score honestly on visual clarity and diagnostic certainty.',
      'Keep treatment advice safe, practical, and sustainable. Prioritize cultural care, sanitation, and safe organic or widely approved low-toxicity approaches; never recommend dangerous or restricted chemical dosages.',
      'Be concise and direct: provide 2 to 4 short, clear bullet points per list and 1 to 2 crisp sentences for descriptions.',
      languageInstruction,
    ].join(' ');

    const userPrompt =
      'Analyze this plant image for species identification, visible leaf symptoms, potential plant diseases or deficiencies, health score, confidence level, severity assessment, and safe personalized care and treatment recommendations.';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: userPrompt,
          },
        ],
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: PLANT_ANALYSIS_SCHEMA,
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: 'The AI model returned an empty response. Please try again with a clearer leaf photo.',
        });
        return;
      }

      const cleanedJson = rawOutput
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson);
      res.json({ analysis: parsed });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message =
        errorObj?.message || 'Unable to complete AI plant analysis right now. Please try again.';

      if (status === 403 || status === 400 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(503).json({
          error: 'Plant disease detection is currently unavailable due to an AI service configuration error. Please check your Gemini API key in Settings > Secrets.',
          unavailable: true,
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI analysis rate limit reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'PlantPulse Assistant is currently unavailable because no AI model key is configured on the server.',
        unavailable: true,
      });
      return;
    }

    const body = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
      language?: string;
      plantContext?: string;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const validMessages = messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-16);

    if (validMessages.length === 0) {
      res.status(400).json({ error: 'Please enter a message to ask PlantPulse Assistant.' });
      return;
    }

    const language = body.language === 'te' ? 'te' : 'en';
    const plantContext =
      typeof body.plantContext === 'string' && body.plantContext.trim()
        ? `\n\nActive User Plant Scan Context:\n${body.plantContext.trim().slice(0, 1500)}`
        : '';

    const systemInstruction = [
      'You are PlantPulse Assistant, a helpful, knowledgeable agronomist and plant care specialist.',
      'You answer questions about plant diseases, plant identification, watering schedules, soil health, fertilizers, sunlight requirements, plant growth, organic gardening, and disease prevention.',
      'Be practical, empathetic, clear, and concise. Use clean structured bullet points when listing steps.',
      'Never provide unsafe chemical mixing ratios or hazardous pesticide instructions; emphasize safe cultural and organic methods first, and remind users that visual advice is predictive.',
      language === 'te'
        ? 'Respond in clear, natural Telugu (తెలుగు) unless the user explicitly writes and requests English.'
        : 'Respond in clear, friendly English.',
      plantContext,
    ].join(' ');

    const interactionInput = validMessages.map((m) => ({
      type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: m.text }],
    }));

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: interactionInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'PlantPulse Assistant returned an empty reply. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message = errorObj?.message || 'Unable to reach PlantPulse Assistant right now.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlantPulse server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
