import { GoogleGenerativeAI, type ModelParams } from '@google/generative-ai';

// The SDK requires a nonempty token. The local server supplies the credential.
const client = new GoogleGenerativeAI('local-proxy');

export function getGeminiModel(params: ModelParams) {
  return client.getGenerativeModel(params, { baseUrl: window.location.origin + '/api/picasso' });
}

export function getGeminiModelName(): string {
  return import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash-lite';
}
