# Support inbox agent

> Agent 005 — Licensed to complete Lesson 5.

A command line agent that answers questions about a customer service inbox. The model writes a SQL query,
the code runs it read-only on SQLite, and the answer comes from the result. Every query is printed, so you
can check the answer.

All data is invented.

## Requirements

- Node.js 22.18 or newer and pnpm (`brew install node pnpm` on macOS)
- An Anthropic API key (set a spending limit in the Anthropic Console)

## Setup

```bash
pnpm install
cp .env.example .env      # then fill in ANTHROPIC_API_KEY
pnpm db:seed              # creates data/support.db with 8 customers and 80 emails
```

## Run

```bash
pnpm agent -- "Melyik sürgős vagy magas prioritású e-mailek várnak még válaszra?"
pnpm agent                # conversation, empty line or "exit" quits
pnpm test                 # no API key needed
pnpm typecheck
```

## Environment variables

| Variable | Required | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | |
| `MODEL` | no | `claude-haiku-5-5` |
| `PROMPTS_DIR` | no | `prompts` |
| `DATABASE_PATH` | no | `data/support.db` |

## Overriding prompts

The prompts are Markdown files in `prompts/` (Hungarian). To change one without touching the defaults,
copy it into another folder, edit it and point `PROMPTS_DIR` at that folder:

```bash
mkdir my-prompts && cp prompts/system.md my-prompts/
PROMPTS_DIR=my-prompts pnpm agent
```

Files missing from your folder fall back to the defaults.

## Documents

- [Homework report](docs/hf2.md)
- [Plan and decisions](docs/plan.md)
