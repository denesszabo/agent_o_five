# Plan

## Requirements (lesson 5 homework, 50 points)

| Area | Requirement | Where |
|---|---|---|
| Environment (10) | CLAUDE.md, permissions that deny reading `.env`, `.env.example`, no secrets in git | `CLAUDE.md`, `.claude/settings.json`, `.env.example`, `.gitignore` |
| Skills (10) | At least three skills or plugins, one own | `.claude/skills/` (three own skills) |
| MCP (10) | Two servers in `.mcp.json`, at least one used | `.mcp.json` |
| Agent (10) | Starts from the README, runs a good query, answers correctly | `src/`, `README.md` |
| Database and tool (5) | Fitting schema, 30+ rows, one command, read-only, tested | `src/db/`, `src/tools/`, `test/` |
| Report and commits (5) | `docs/hf2.md`, small commits | `docs/hf2.md`, git history |

## Business decisions

- Use case: the one from homework 1, classification and reply drafts for customer service emails.
- Built here: the read side only. "What is waiting, how urgent, and does the business case hold?"
- Not built: classifying new emails, writing drafts, sending, web UI, deployment, RAG.
- Users: customer service staff and their lead. Questions and answers are Hungarian.

## Structural decisions

- TypeScript run directly by Node, no build step, same style of pnpm scripts as the course code.
- Vercel AI SDK `generateText` with one tool; at most 6 steps, the last one without tool calls.
- SQLite through `node:sqlite`; two tables, `customers` and `emails`.
- Prompts in files, overridable per file.

See [docs/adr](adr/) for the reasons.

## How to

1. `pnpm install`, `cp .env.example .env`, add the key.
2. `pnpm db:seed`, `pnpm test`.
3. `pnpm demo` to record the three questions into `docs/hf2.md`.
4. Commit, push, submit the repository link in the LMS.
