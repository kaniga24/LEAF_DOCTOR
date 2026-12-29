import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const AnalysisResponseSchema = z.object({
  is_plant_leaf: z.boolean(),
  plant_name: z.string().min(1),
  scientific_name: z.string().default(''),
  disease_name: z.string().min(1),
  disease_category: z.enum([
    'Healthy',
    'Fungal diseases',
    'Bacterial diseases',
    'Viral diseases',
    'Pest damage',
    'Nutrient deficiencies',
    'Environmental stress',
    'Uncertain',
    'Non-leaf image',
  ]),
  health_status: z.enum(['Healthy', 'Diseased', 'Uncertain']),
  severity: z.enum(['Healthy', 'Mild', 'Moderate', 'Severe', 'Uncertain']),
  confidence_level: z.enum(['High', 'Moderate', 'Low', 'Insufficient evidence']),
  confidence_note: z.string(),
  visual_summary: z.string(),
  observable_symptoms: z.array(z.string()).default([]),
  possible_causes: z.array(z.string()).default([]),
  treatment_recommendations: z.array(z.string()).default([]),
  prevention_guidance: z.array(z.string()).default([]),
  additional_notes: z.string().default(''),
});

export type LeafAnalysisResult = z.infer<typeof AnalysisResponseSchema>;

export class AiServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 502) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function analyseLeafImage(
  imageBuffer: Buffer,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): Promise<LeafAnalysisResult> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === '') {
    throw new AiServiceError(
      'AI vision service is not configured on the server. Please verify GEMINI_API_KEY in Settings > Secrets.',
      503,
    );
  }

  const base64Image = imageBuffer.toString('base64');

  const systemInstruction = `You are a scientific plant pathology visual analysis assistant inside PlantCare AI.
Carefully inspect the uploaded photograph and return strictly valid JSON matching the requested schema.

Rules:
1. First decide honestly if the photograph clearly shows a plant leaf or crop foliage (is_plant_leaf). If the image does NOT show a plant leaf (e.g., a car, document, human, pet, furniture, empty room, blurry unrecognizable object), set is_plant_leaf=false, plant_name="Not a plant leaf", disease_name="Non-leaf image", disease_category="Non-leaf image", health_status="Uncertain", severity="Uncertain", confidence_level="Insufficient evidence", and explain clearly in visual_summary that the user should upload a focused photograph of a plant leaf.
2. If it IS a plant leaf, assess whether it appears healthy, shows disease/pest/nutrient/stress symptoms, or lacks sufficient visual clarity (blurry, too dark, obstructed).
3. Never fabricate calibrated probability percentages or claim laboratory-confirmed diagnosis. Express confidence qualitatively (High, Moderate, Low, Insufficient evidence) and clarify in confidence_note that visual image analysis provides preliminary screening rather than calibrated statistical accuracy or laboratory PCR/microscopy confirmation.
4. Return Uncertain when evidence is genuinely ambiguous, lighting is poor, or multiple conditions look visually indistinguishable.
5. Keep observable_symptoms grounded strictly in visible visual evidence (lesion color, shape, margin halos, powdery coatings, chlorosis patterns, stippling, webbing, tunneling, curling).
6. Provide practical, cautious, science-backed treatment_recommendations and prevention_guidance aligned with integrated pest management (IPM) best practices. Avoid unsupported chemical dosage claims.
7. Tone must be calm, objective, scientific, and concise.`;

  const prompt =
    'Analyse this photograph for plant species identification, visible leaf health status, potential diseases or abiotic stress, severity, qualitative evidence level, observable symptoms, possible causes, practical treatment recommendations, and preventive guidance.';

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: base64Image,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      generation_config: {
        thinking_level: 'medium',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            is_plant_leaf: {
              type: 'boolean',
              description: 'True only if the photo clearly contains a plant leaf or foliage.',
            },
            plant_name: {
              type: 'string',
              description: 'Common plant or crop name, or "Unidentified plant" / "Not a plant leaf".',
            },
            scientific_name: {
              type: 'string',
              description: 'Scientific binomial name of the plant or suspected pathogen if visually plausible, otherwise empty.',
            },
            disease_name: {
              type: 'string',
              description: 'Likely disease/condition name, "No visible disease (Healthy)", "Uncertain assessment", or "Non-leaf image".',
            },
            disease_category: {
              type: 'string',
              enum: [
                'Healthy',
                'Fungal diseases',
                'Bacterial diseases',
                'Viral diseases',
                'Pest damage',
                'Nutrient deficiencies',
                'Environmental stress',
                'Uncertain',
                'Non-leaf image',
              ],
            },
            health_status: {
              type: 'string',
              enum: ['Healthy', 'Diseased', 'Uncertain'],
            },
            severity: {
              type: 'string',
              enum: ['Healthy', 'Mild', 'Moderate', 'Severe', 'Uncertain'],
            },
            confidence_level: {
              type: 'string',
              enum: ['High', 'Moderate', 'Low', 'Insufficient evidence'],
            },
            confidence_note: {
              type: 'string',
              description: 'Brief explanation of visual evidence strength and why this is a qualitative preliminary assessment rather than a calibrated statistical probability.',
            },
            visual_summary: {
              type: 'string',
              description: 'Concise 2-3 sentence scientific overview of what is visible in the leaf photograph.',
            },
            observable_symptoms: {
              type: 'array',
              items: { type: 'string' },
            },
            possible_causes: {
              type: 'array',
              items: { type: 'string' },
            },
            treatment_recommendations: {
              type: 'array',
              items: { type: 'string' },
            },
            prevention_guidance: {
              type: 'array',
              items: { type: 'string' },
            },
            additional_notes: {
              type: 'string',
            },
          },
          required: [
            'is_plant_leaf',
            'plant_name',
            'disease_name',
            'disease_category',
            'health_status',
            'severity',
            'confidence_level',
            'confidence_note',
            'visual_summary',
            'observable_symptoms',
            'possible_causes',
            'treatment_recommendations',
            'prevention_guidance',
          ],
        },
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Gemini leaf analysis error:', message);
    if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      throw new AiServiceError(
        'The configured AI vision API key was rejected. Please check Settings > Secrets.',
        503,
      );
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      throw new AiServiceError(
        'AI vision service quota is temporarily exhausted. Please wait a moment and try again.',
        429,
      );
    }
    throw new AiServiceError(
      'The AI vision service could not complete leaf analysis at this time. Please retry.',
      502,
    );
  }

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new AiServiceError('The AI vision service returned an empty analysis response.', 502);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new AiServiceError('The AI vision service returned an unreadable response format.', 502);
  }

  const validated = AnalysisResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    console.error('Schema validation error for Gemini response:', validated.error.flatten());
    throw new AiServiceError(
      'The AI analysis response failed structural validation. Please retry with a clearer photograph.',
      502,
    );
  }

  return validated.data;
}
