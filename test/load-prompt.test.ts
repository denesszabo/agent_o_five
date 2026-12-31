import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it } from 'node:test';
import { loadPrompt } from '../src/prompts/load-prompt.ts';

it('prefers a file from the override folder and falls back to the default', () => {
  const directory = mkdtempSync(join(tmpdir(), 'prompts-'));
  writeFileSync(join(directory, 'system.md'), 'Custom prompt at {{now}}');

  assert.equal(loadPrompt('system', { now: 'noon' }, directory), 'Custom prompt at noon');
  assert.match(loadPrompt('run-sql-tool', { maxRows: '50' }, directory), /SELECT/);

  rmSync(directory, { recursive: true, force: true });
});
