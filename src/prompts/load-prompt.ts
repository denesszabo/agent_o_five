import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_PROMPTS_DIR, PROMPTS_DIR } from '../config.ts';

/**
 * Loads a prompt file and fills its {{placeholders}}.
 * A file in PROMPTS_DIR wins over the default with the same name.
 */
export function loadPrompt(
  name: string,
  variables: Record<string, string> = {},
  overrideDir: string = PROMPTS_DIR,
): string {
  const override = join(overrideDir, `${name}.md`);
  const path = existsSync(override) ? override : join(DEFAULT_PROMPTS_DIR, `${name}.md`);

  return readFileSync(path, 'utf8')
    .trim()
    .replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
      const value = variables[key];
      if (value === undefined) {
        throw new Error(`Prompt "${name}" uses unknown placeholder ${placeholder}.`);
      }
      return value;
    });
}
