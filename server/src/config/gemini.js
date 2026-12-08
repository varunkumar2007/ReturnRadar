import { GoogleGenAI } from '@google/genai';

const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

let cachedClient = null;
let cachedApiKey = '';

/**
 * Returns the configured Gemini API key from server environment variables, or empty string.
 */
function getGeminiApiKey() {
  return typeof process.env.GEMINI_API_KEY === 'string'
    ? process.env.GEMINI_API_KEY.trim()
    : '';
}

/**
 * Returns true when a non-empty GEMINI_API_KEY is present on the server.
 */
export function isGeminiConfigured() {
  return getGeminiApiKey().length > 0;
}

/**
 * Returns the configured Gemini model ID (defaults to gemini-4-hydrogen).
 */
export function getGeminiModel() {
  const configured =
    typeof process.env.GEMINI_MODEL === 'string'
      ? process.env.GEMINI_MODEL.trim()
      : '';
  return configured || DEFAULT_GEMINI_MODEL;
}

/**
 * Returns a backend-only GoogleGenAI client instance, or null when unconfigured.
 */
export function getGeminiClient() {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return null;
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}
