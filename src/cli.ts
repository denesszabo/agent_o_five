import { createInterface } from 'node:readline';
import type { ModelMessage } from 'ai';
import { ask } from './agent/ask.ts';
import { createModel } from './agent/create-model.ts';
import { DATABASE_PATH } from './config.ts';
import { openReadOnlyDatabase } from './db/open-database.ts';

const EXIT_WORDS = new Set(['', 'exit', 'quit']);

function printQuery(sql: string, outcome: string): void {
  console.log(`\n[SQL] ${sql}\n[result] ${outcome}`);
}

async function main(): Promise<void> {
  const model = createModel();
  const database = openReadOnlyDatabase(DATABASE_PATH);
  const history: ModelMessage[] = [];

  async function answer(question: string): Promise<void> {
    const messages: ModelMessage[] = [...history, { role: 'user', content: question }];
    const result = await ask({ model, database, messages, onQuery: printQuery });
    history.splice(0, history.length, ...messages, ...result.responseMessages);
    console.log(`\n${result.answer}\n`);
  }

  // `pnpm agent -- "question"` answers once; without arguments it starts a conversation.
  const argument = process.argv.slice(2).filter((value) => value !== '--').join(' ').trim();
  if (argument) {
    await answer(argument);
    return;
  }

  console.log('Ask about the support inbox. Empty line, "exit" or Ctrl+D quits.');
  const lines = createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' });
  lines.prompt();
  for await (const line of lines) {
    if (EXIT_WORDS.has(line.trim().toLowerCase())) {
      break;
    }
    try {
      await answer(line.trim());
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
    lines.prompt();
  }
  lines.close();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
