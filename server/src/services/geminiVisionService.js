import { readFile } from 'node:fs/promises';
import { ThinkingLevel, Type } from '@google/genai';
import {
  getGeminiClient,
  getGeminiModel,
  isGeminiConfigured,
} from '../config/gemini.js';

const ALLOWED_CATEGORIES = [
  'Electronics',
  'Wallets & IDs',
  'Keys',
  'Bags & Backpacks',
  'Clothing & Accessories',
  'Books & Stationery',
  'Water Bottles',
  'Other',
];

/**
 * Strict JSON schema requesting only generic physical item characteristics.
 * Intentionally omits arbitrary text/OCR transcription fields to avoid capturing personal info.
 */
const ITEM_VISION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    suggestedCategory: {
      type: Type.STRING,
      description: `Best matching category from: ${ALLOWED_CATEGORIES.join(', ')}.`,
    },
    objectType: {
      type: Type.STRING,
      description: 'Short generic item type, e.g., insulated water bottle, wireless headphones.',
    },
    brand: {
      type: Type.STRING,
      nullable: true,
      description: 'Manufacturer brand if clearly visible on the item, otherwise null.',
    },
    primaryColor: {
      type: Type.STRING,
      description: 'Primary dominant physical color of the item.',
    },
    secondaryColors: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Additional accent colors visible on the item.',
    },
    material: {
      type: Type.STRING,
      nullable: true,
      description: 'Primary surface material if observable, e.g., stainless steel, leather, fabric.',
    },
    generalCondition: {
      type: Type.STRING,
      description: 'Brief physical condition note, e.g., new, lightly used, scuffed.',
    },
    itemKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Lowercase generic keywords describing physical item traits for matching.',
    },
  },
  required: [
    'suggestedCategory',
    'objectType',
    'primaryColor',
    'secondaryColors',
    'generalCondition',
    'itemKeywords',
  ],
};

function sanitizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function sanitizeStringArray(values) {
  if (!Array.isArray(values)) return [];
  return Array.from(
    new Set(
      values
        .map((v) => (typeof v === 'string' ? v.trim().toLowerCase() : ''))
        .filter(Boolean)
    )
  ).slice(0, 12);
}

function normalizeAnalysisPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const suggestedCategory = ALLOWED_CATEGORIES.includes(raw.suggestedCategory)
    ? raw.suggestedCategory
    : 'Other';

  return {
    suggestedCategory,
    objectType: sanitizeString(raw.objectType),
    brand: sanitizeString(raw.brand) || null,
    primaryColor: sanitizeString(raw.primaryColor).toLowerCase(),
    secondaryColors: sanitizeStringArray(raw.secondaryColors),
    material: sanitizeString(raw.material).toLowerCase() || null,
    generalCondition: sanitizeString(raw.generalCondition),
    itemKeywords: sanitizeStringArray(raw.itemKeywords),
  };
}

/**
 * Analyzes an uploaded item image using Gemini Vision on the backend only.
 * Never receives privateClues and never invents fake AI results on fallback.
 */
export async function analyzeItemImage({ filePath, mimeType, itemContext }) {
  if (!filePath || !mimeType) {
    return { status: 'not_provided', model: null, analysis: null };
  }

  if (!isGeminiConfigured()) {
    return { status: 'not_configured', model: null, analysis: null };
  }

  const client = getGeminiClient();
  const model = getGeminiModel();
  if (!client) {
    return { status: 'not_configured', model: null, analysis: null };
  }

  try {
    const imageBuffer = await readFile(filePath);
    const base64Data = imageBuffer.toString('base64');

    const prompt = [
      'You are the ReturnRadar Vision Intake Agent for a university lost-and-found system.',
      'Inspect the uploaded item photograph and extract ONLY generic physical item characteristics.',
      'Do NOT read, transcribe, infer, or return any personal information, names, student ID numbers, card numbers, phone numbers, email addresses, barcodes, or private document text.',
      `Public report context -> Type: ${itemContext.type}; Item name: ${itemContext.itemName}; Category: ${itemContext.category}; Description: ${itemContext.description}`,
      'Return valid JSON matching the schema.',
    ].join('\n');

    const response = await client.models.generateContent({
      model,
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: ITEM_VISION_SCHEMA,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const normalized = normalizeAnalysisPayload(parsed);
    if (!normalized || !normalized.objectType) {
      return { status: 'failed', model, analysis: null };
    }

    return {
      status: 'completed',
      model,
      analysis: normalized,
    };
  } catch (err) {
    console.warn(
      `[GeminiVisionService] Vision analysis unavailable (${err?.message || 'unknown error'})`
    );
    return { status: 'failed', model, analysis: null };
  }
}
