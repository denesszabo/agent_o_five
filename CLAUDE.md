# Support inbox agent

A small command line query agent for a customer service inbox (homework, AI agent course, lesson 5).
A staff member asks a question, the model queries SQLite with a read-only tool and answers from the result.

## Commands

| Goal | Command |
|---|---|
| Install | `pnpm install` |
| Create and seed the database | `pnpm db:seed` |
| Ask one question | `pnpm agent -- "question"` |
| Conversation | `pnpm agent` |
| Tests (no API key needed) | `pnpm test` |
| Type check | `pnpm typecheck` |
| Demo transcript into docs/hf2.md | `pnpm demo` (paid API calls) |

Node 22.18+ runs the `.ts` files directly. There is no build step.

## Layout

- `src/agent/` agent loop (Vercel AI SDK) and model
- `src/tools/` the `run_sql` tool and its guardrail
- `src/db/` schema, seed data, read-only connection
- `prompts/` all text sent to the model (Hungarian)
- `docs/` plan, homework report, decisions (`docs/adr/`)

## Code style

- Everything in the repository is English, except the files in `prompts/` and the Hungarian demo questions.
- Prompts never live in TypeScript. Edit `prompts/`, or override them with `PROMPTS_DIR`.
- Small modules, plain functions, no classes. Only erasable TypeScript syntax (no `enum`, no `namespace`).
- Relative imports end in `.ts`.

## Rules

- Never read, print or commit `.env`.
- Only read-only queries may run. Keep both guards (SQL check and read-only connection) and their tests.
- Data is invented. No real customer or company data.
- Run `pnpm typecheck` and `pnpm test` before a commit.
- Small commits with `feat:`, `fix:`, `docs:`, `test:`, `chore:` prefixes. No co-author or AI attribution lines.
