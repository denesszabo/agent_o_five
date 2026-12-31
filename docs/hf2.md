# Homework 2: development environment and first query agent

## 1. Skills and MCP servers

| Item | Why | Used for |
|---|---|---|
| Skill `add-seed-data` (own) | Sample data changes repeatedly and has rules (deterministic, relative dates, invented names) | Balancing the share of agent drafts in the seed data |
| Skill `add-prompt` (own) | Keeps every model-facing text in `prompts/` | The system prompt and the tool description |
| Skill `record-decision` (own) | Choices should stay explainable | The two decision records in `docs/adr/` |
| MCP `sqlite` (DBHub) | Lets the coding agent inspect the real schema and data | Verifying the seed: rows per status, and that only `sent` emails have `answered_at` |
| MCP `context7` | Up-to-date library documentation | Configured, but not used: its host was blocked in the build environment. The AI SDK documentation bundled in the `ai` package was read instead |

The DBHub server is a development tool and is not the agent's guardrail. The agent never goes through it.

## 2. Connection to homework 1

Homework 1 described an agent that classifies customer service emails and drafts replies. This agent is the first
piece that reads the result of that process: which emails are waiting, how urgent they are, and how they were handled.

It touches the assumptions behind the break-even calculation: 1,500 emails per month, 6 minutes of manual handling,
1 minute to review a draft, and a 60% share taken over by the agent. With real data the `handling_minutes` and
`handled_by` columns would measure the last three. The sample data is invented, so it shows how to measure them and
proves nothing about them.

## 3. How the agent is built

**Schema.** `customers(id, name, company, plan)` and `emails(id, customer_id, received_at, subject, body, category,
priority, status, handled_by, confidence, handling_minutes, answered_at)`. See `src/db/schema.sql`.

**SQL, not a query builder.** Staff questions need free filtering and aggregation (ratios, averages, joins).

**Guardrails in code.** Only one `SELECT` or `WITH` statement passes the check, writing and schema keywords and
recursive queries are rejected, the database is opened read-only, and at most 50 rows are returned.

**When it stops.** When the model answers without calling the tool, or after 6 model calls. The sixth call may not use
tools, so it has to answer. A rejected or failed query goes back to the model as an error message.

**SDK.** Vercel AI SDK (`generateText`): the tool loop is built in and stays configurable, and changing the model
provider is one line. It is also the SDK of lesson 5.

**Tests.** `test/run-sql.test.ts` proves that modifying queries are rejected and that the read-only connection refuses
writes on its own.

## 4. Three runs

<!-- demo:start -->

Run `pnpm demo` to fill this section.

<!-- demo:end -->

## 5. AI usage

- **Delegated to Claude Code:** the whole first version: plan, schema, seed data, tool, guardrail, agent loop, tests
  and documentation.
- **Corrected during the work:** the first seed gave agent drafts a share of about two thirds, above the 60% assumption
  of homework 1, and was tuned down.
- **What I would do differently:** start with the goal and the data questions in an approved plan, and review each step
  as its own commit. Next steps would be an evaluation set for the answers and a real SQL parser instead of the keyword
  check.
