import { anthropic } from '@ai-sdk/anthropic';
import { MODEL_ID } from '../config.ts';

export function createModel() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is missing. Copy .env.example to .env and fill it in.');
  }
  return anthropic(MODEL_ID);
}
