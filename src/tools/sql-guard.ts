const FORBIDDEN_KEYWORDS =
  /\b(insert|update|delete|drop|alter|create|truncate|attach|detach|pragma|vacuum|reindex|analyze|recursive|begin|commit|rollback|savepoint|release)\b|\breplace\s+into\b/i;

/** Removes comments and quoted text, so words inside data values are not treated as SQL. */
function stripLiteralsAndComments(sql: string): string {
  return sql.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?\*\//g, ' ');
}

/** Throws unless the text is exactly one read-only SELECT statement. */
export function assertReadOnlyQuery(sql: string): void {
  const code = stripLiteralsAndComments(sql).trim().replace(/;\s*$/, '');

  if (!/^(select|with)\b/i.test(code)) {
    throw new Error('Rejected: only SELECT queries are allowed.');
  }
  if (code.includes(';')) {
    throw new Error('Rejected: only one statement per call is allowed.');
  }
  const forbidden = code.match(FORBIDDEN_KEYWORDS);
  if (forbidden) {
    throw new Error(`Rejected: "${forbidden[0]}" is not allowed in a read-only query.`);
  }
}
