import { dirname, join, resolve } from 'node:path';

export const PROJECT_ROOT = resolve(dirname(import.meta.filename), '..');
export const DEFAULT_PROMPTS_DIR = join(PROJECT_ROOT, 'prompts');

export const MODEL_ID = process.env.MODEL || 'claude-haiku-5-5';
export const DATABASE_PATH = process.env.DATABASE_PATH || join(PROJECT_ROOT, 'data', 'support.db');
export const PROMPTS_DIR = process.env.PROMPTS_DIR || DEFAULT_PROMPTS_DIR;

/** Upper limit of model calls for one question. */
export const MAX_STEPS = 6;
export const MAX_OUTPUT_TOKENS = 2000;
/** Upper limit of rows returned to the model by one query. */
export const MAX_ROWS = 50;
