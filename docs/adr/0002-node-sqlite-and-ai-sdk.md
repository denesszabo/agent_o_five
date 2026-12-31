# 0002 Built-in node:sqlite and the Vercel AI SDK

## Context
The app has to start from a fresh clone on macOS with as few steps as possible.

## Decision
Use `node:sqlite` (no native build, no database server) and `generateText` from the Vercel AI SDK
(lesson 5, provider is one line). Postgres was rejected: it needs Docker or a server.

## Consequences
Node 22.18+ is required. `node:sqlite` still prints an experimental warning, which the scripts silence.
