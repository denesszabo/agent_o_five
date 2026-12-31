import type { DatabaseSync } from 'node:sqlite';
import { tool } from 'ai';
import { z } from 'zod';
import { MAX_ROWS } from '../config.ts';
import { assertReadOnlyQuery } from './sql-guard.ts';

export type QueryResult = { rows: Record<string, unknown>[]; truncated: boolean };

/** Validates and runs one query, returning at most MAX_ROWS rows. */
export function runReadOnlyQuery(database: DatabaseSync, sql: string): QueryResult {
  assertReadOnlyQuery(sql);

  const rows: Record<string, unknown>[] = [];
  for (const row of database.prepare(sql).iterate()) {
    if (rows.length === MAX_ROWS) {
      return { rows, truncated: true };
    }
    rows.push({ ...(row as Record<string, unknown>) });
  }
  return { rows, truncated: false };
}

type RunSqlToolOptions = {
  database: DatabaseSync;
  description: string;
  /** Called with every query the model asks for, including rejected ones. */
  onQuery?: (sql: string, outcome: string) => void;
};

export function createRunSqlTool({ database, description, onQuery }: RunSqlToolOptions) {
  return tool({
    description,
    inputSchema: z.object({ sql: z.string().min(1).describe('One SQLite SELECT statement') }),
    execute: async ({ sql }) => {
      try {
        const result = runReadOnlyQuery(database, sql);
        onQuery?.(sql, `${result.rows.length} row(s)${result.truncated ? ', truncated' : ''}`);
        return result;
      } catch (error) {
        // The AI SDK sends the error message back to the model, which can then correct the query.
        onQuery?.(sql, error instanceof Error ? error.message : String(error));
        throw error;
      }
    },
  });
}
