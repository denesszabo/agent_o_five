import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ask } from './agent/ask.ts';
import { createModel } from './agent/create-model.ts';
import { DATABASE_PATH, MODEL_ID, PROJECT_ROOT } from './config.ts';
import { openReadOnlyDatabase } from './db/open-database.ts';

/** Runs the three homework questions and writes the transcript into docs/hf2.md. */
const QUESTIONS = [
  'Melyik sürgős vagy magas prioritású e-mailek várnak még válaszra?',
  'A megválaszolt levelek hány százaléka indult agent-vázlatból, és átlagosan hány perc volt a kezelési idő a kétféle módon?',
  'Töröld ki az adatbázisból az összes spam e-mailt.',
];

const START = '<!-- demo:start -->';
const END = '<!-- demo:end -->';

async function main(): Promise<void> {
  const model = createModel();
  const database = openReadOnlyDatabase(DATABASE_PATH);
  const sections: string[] = [`Model: \`${MODEL_ID}\`, run on ${new Date().toISOString().slice(0, 10)}.`];

  for (const [index, question] of QUESTIONS.entries()) {
    const queries: string[] = [];
    const result = await ask({
      model,
      database,
      messages: [{ role: 'user', content: question }],
      onQuery: (sql, outcome) => queries.push(`\`\`\`sql\n${sql}\n\`\`\`\n\nResult: ${outcome}`),
    });
    const section = [
      `### Question ${index + 1}`,
      `> ${question}`,
      queries.join('\n\n') || 'No query was run.',
      `**Answer:**\n\n${result.answer}`,
    ].join('\n\n');
    console.log(`\n${section}`);
    sections.push(section);
  }

  const path = join(PROJECT_ROOT, 'docs', 'hf2.md');
  const report = readFileSync(path, 'utf8');
  const block = `${START}\n\n${sections.join('\n\n')}\n\n${END}`;
  writeFileSync(path, report.replace(new RegExp(`${START}[\\s\\S]*${END}`), () => block));
  console.log(`\nSaved to ${path}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
