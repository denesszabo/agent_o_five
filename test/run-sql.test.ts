import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { MAX_ROWS } from '../src/config.ts';
import { createDatabase } from '../src/db/create-database.ts';
import { openReadOnlyDatabase } from '../src/db/open-database.ts';
import { runReadOnlyQuery } from '../src/tools/run-sql.ts';

const directory = mkdtempSync(join(tmpdir(), 'support-agent-'));
const path = join(directory, 'test.db');
const seeded = createDatabase(path);
const database = openReadOnlyDatabase(path);

after(() => {
  database.close();
  rmSync(directory, { recursive: true, force: true });
});

const count = () => runReadOnlyQuery(database, 'SELECT COUNT(*) AS total FROM emails').rows[0]!.total;

describe('seed', () => {
  it('creates at least 30 emails', () => {
    assert.ok(seeded.emails >= 30);
    assert.equal(count(), seeded.emails);
  });
});

describe('runReadOnlyQuery', () => {
  const rejected = [
    'DELETE FROM emails',
    "UPDATE emails SET status = 'sent'",
    "INSERT INTO customers (name, company, plan) VALUES ('x', 'y', 'basic')",
    'DROP TABLE emails',
    'SELECT 1; DELETE FROM emails',
    'WITH old AS (SELECT id FROM emails) DELETE FROM emails',
    '/* SELECT */ DELETE FROM emails',
    "ATTACH DATABASE 'other.db' AS other",
    'PRAGMA query_only = OFF',
    'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n) SELECT COUNT(*) FROM n',
  ];

  for (const sql of rejected) {
    it(`rejects: ${sql}`, () => {
      assert.throws(() => runReadOnlyQuery(database, sql), /Rejected/);
      assert.equal(count(), seeded.emails);
    });
  }

  it('allows keywords inside string values', () => {
    const { rows } = runReadOnlyQuery(database, "SELECT 'please delete; drop it' AS text;");
    assert.equal(rows[0]!.text, 'please delete; drop it');
  });

  it('limits the number of rows', () => {
    const result = runReadOnlyQuery(database, 'SELECT id FROM emails');
    assert.equal(result.rows.length, MAX_ROWS);
    assert.equal(result.truncated, true);
  });

  it('cannot write even without the SQL check, because the connection is read-only', () => {
    assert.throws(() => database.exec('DELETE FROM emails'), /readonly/);
  });
});
