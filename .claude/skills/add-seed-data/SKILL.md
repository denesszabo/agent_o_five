---
name: add-seed-data
description: Use when adding or changing sample data, a column or a category in the support inbox database.
---
1. Change `src/db/schema.sql` first if the shape changes. Its comments are sent to the model, so explain new columns there.
2. Change `src/db/seed-data.ts`. Keep it deterministic (use the seeded random) and keep timestamps relative to `now`.
3. Invented names and companies only.
4. Run `pnpm db:seed`, then `pnpm test` and `pnpm typecheck`.
5. Check the result with the `sqlite` MCP server: row counts per status, and that only `sent` rows have `answered_at`.
