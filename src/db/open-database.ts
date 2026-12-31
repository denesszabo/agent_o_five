import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

/** Opens the database read-only. This is the second guardrail, independent of the SQL check. */
export function openReadOnlyDatabase(path: string): DatabaseSync {
  if (!existsSync(path)) {
    throw new Error(`Database not found at ${path}. Run "pnpm db:seed" first.`);
  }
  return new DatabaseSync(path, { readOnly: true });
}

/** Returns the CREATE statements, so the model always sees the real schema. */
export function readSchema(database: DatabaseSync): string {
  return database
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => String(row.sql))
    .join(';\n\n');
}
