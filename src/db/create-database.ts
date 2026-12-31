import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildSeedData } from './seed-data.ts';

/** Creates the database file from scratch and fills it with invented sample data. */
export function createDatabase(path: string, now: Date = new Date()): { customers: number; emails: number } {
  mkdirSync(dirname(path), { recursive: true });
  rmSync(path, { force: true });

  const database = new DatabaseSync(path);
  try {
    database.exec(readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8'));

    const { customers, emails } = buildSeedData(now);
    insertRows(database, 'customers', customers);
    insertRows(database, 'emails', emails);

    return { customers: customers.length, emails: emails.length };
  } finally {
    database.close();
  }
}

function insertRows(database: DatabaseSync, table: string, rows: object[]): void {
  const columns = Object.keys(rows[0]!);
  const placeholders = columns.map(() => '?').join(', ');
  const statement = database.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`);
  for (const row of rows) {
    statement.run(...Object.values(row));
  }
}
