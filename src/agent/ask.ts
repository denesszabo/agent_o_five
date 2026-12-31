import type { DatabaseSync } from 'node:sqlite';
import { generateText, isStepCount, pruneMessages } from 'ai';
import type { LanguageModel, ModelMessage } from 'ai';
import { MAX_OUTPUT_TOKENS, MAX_ROWS, MAX_STEPS } from '../config.ts';
import { readSchema } from '../db/open-database.ts';
import { loadPrompt } from '../prompts/load-prompt.ts';
import { createRunSqlTool } from '../tools/run-sql.ts';

type AskOptions = {
  model: LanguageModel;
  database: DatabaseSync;
  messages: ModelMessage[];
  onQuery?: (sql: string, outcome: string) => void;
};

/**
 * The agent loop: the model decides when to query. It stops when the model answers,
 * or after MAX_STEPS model calls. In the last step it may not call tools, so it has to answer.
 */
export async function ask({ model, database, messages, onQuery }: AskOptions) {
  const description = loadPrompt('run-sql-tool', { maxRows: String(MAX_ROWS) });

  const result = await generateText({
    model,
    instructions: loadPrompt('system', {
      now: new Date().toISOString().slice(0, 16).replace('T', ' '),
      schema: readSchema(database),
    }),
    // Thinking blocks of earlier turns are bound to the system prompt of that turn, which contains
    // the current time. The API rejects them later, so only the text and the tool calls are resent.
    messages: pruneMessages({ messages, reasoning: 'all' }),
    tools: { run_sql: createRunSqlTool({ database, description, onQuery }) },
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    stopWhen: isStepCount(MAX_STEPS),
    prepareStep: ({ stepNumber }) => (stepNumber === MAX_STEPS - 1 ? { toolChoice: 'none' } : undefined),
  });

  return {
    answer: result.text || 'The model returned no answer. Try to rephrase the question.',
    responseMessages: result.responseMessages,
    steps: result.steps.length,
  };
}
