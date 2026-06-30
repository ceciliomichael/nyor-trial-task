import { createOpenAI } from '@ai-sdk/openai';

// Create a custom provider pointing to your local LM Studio instance or OpenAI.
// Uses .env variables with fallbacks to local LM Studio defaults.
export const lmstudio = createOpenAI({
  baseURL: process.env.OPENAI_BASE_URL || 'http://localhost:1234/v1',
  apiKey: process.env.OPENAI_API_KEY || 'not-needed',
});

// Use .chat() because LM Studio supports the standard Chat Completions API.
const modelName = process.env.AI_MODEL || 'local-model';
export const defaultModel = lmstudio.chat(modelName);
