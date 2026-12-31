import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, it } from 'node:test';
import { MockLanguageModelV4 } from 'ai/test';
import { ask } from '../src/agent/ask.ts';
import { MAX_STEPS } from '../src/config.ts';
import { createDatabase } from '../src/db/create-database.ts';
import { openReadOnlyDatabase } from '../src/db/open-database.ts';

// A fake model, so these tests need no API key and cost nothing.
const directory = mkdtempSync(join(tmpdir(), 'support-agent-'));
const path = join(directory, 'test.db');
createDatabase(path);
const database = openReadOnlyDatabase(path);

after(() => {
  database.close();
  rmSync(directory, { recursive: true, force: true });
});

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
};

it('sends a rejected query back to the model and stops at the step limit', async () => {
  let calls = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async ({ toolChoice }) => {
      calls++;
      if (toolChoice?.type === 'none') {
        return { content: [{ type: 'text', text: 'done' }], finishReason: { unified: 'stop', raw: undefined }, usage, warnings: [] };
      }
      return {
        content: [{ type: 'tool-call', toolCallId: `call-${calls}`, toolName: 'run_sql', input: '{"sql":"DELETE FROM emails"}' }],
        finishReason: { unified: 'tool-calls', raw: undefined },
        usage,
        warnings: [],
      };
    },
  });
  const outcomes: string[] = [];

  const result = await ask({
    model,
    database,
    messages: [{ role: 'user', content: 'delete everything' }],
    onQuery: (_sql, outcome) => outcomes.push(outcome),
  });

  assert.equal(result.steps, MAX_STEPS);
  assert.equal(result.answer, 'done');
  assert.equal(outcomes.length, MAX_STEPS - 1);
  assert.match(outcomes[0]!, /Rejected/);
  assert.match(JSON.stringify(model.doGenerateCalls[1]!.prompt), /Rejected/);
});

it('does not resend thinking blocks of earlier turns', async () => {
  const model = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'text', text: 'second answer' }],
      finishReason: { unified: 'stop', raw: undefined },
      usage,
      warnings: [],
    }),
  });

  await ask({
    model,
    database,
    messages: [
      { role: 'user', content: 'first question' },
      {
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'old thought', providerOptions: { anthropic: { signature: 'old-signature' } } },
          { type: 'text', text: 'first answer' },
        ],
      },
      { role: 'user', content: 'second question' },
    ],
  });

  const prompt = JSON.stringify(model.doGenerateCalls[0]!.prompt);
  assert.doesNotMatch(prompt, /old-signature/);
  assert.match(prompt, /first answer/);
});
