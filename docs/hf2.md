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

Model: `claude-haiku-5-5`, run on 2026-12-31.

### Question 1

> Melyik sürgős vagy magas prioritású e-mailek várnak még válaszra?

```sql
SELECT e.id, e.received_at, e.subject, e.category, e.priority, e.status, c.name, c.company, c.plan FROM emails e JOIN customers c ON c.id = e.customer_id WHERE e.priority IN ('urgent', 'high') AND e.status != 'sent' ORDER BY CASE e.priority WHEN 'urgent' THEN 0 ELSE 1 END, e.received_at ASC LIMIT 50
```

Result: 3 row(s)

**Answer:**

Három sürgős vagy magas prioritású e-mail vár még válaszra (ami nincs 'sent' állapotban):

1. **Sürgős** – "Cannot log in since this morning" (Ferenc Kiss, Copper Kettle Cafe, basic csomag). Beérkezett: 2026-12-31 08:43 UTC. Állapota: escalated.
2. **Magas** – "Charged twice this month" (Emma Horvat, Lighthouse Travel, premium csomag). Beérkezett: 2026-12-31 15:13 UTC. Állapota: escalated.
3. **Magas** – "Very disappointed with support" (Emma Horvat, Lighthouse Travel, premium csomag). Beérkezett: 2026-12-30 13:13 UTC. Állapota: new, tehát még senki nem foglalkozott vele.

Az időpontok UTC-ben vannak. A legrégebbi, megválaszolatlan és legsürgősebb az 1-es számú, a bejelentkezési probléma.

### Question 2

> A megválaszolt levelek hány százaléka indult agent-vázlatból, és átlagosan hány perc volt a kezelési idő a kétféle módon?

```sql
SELECT handled_by, COUNT(*) AS db, ROUND(AVG(handling_minutes), 2) AS atlag_perc, COUNT(handling_minutes) AS perc_adattal FROM emails WHERE status = 'sent' GROUP BY handled_by
```

Result: 2 row(s)

**Answer:**

A megválaszolt (`sent` státuszú) levelek **62,9%-a** (70-ből 44) indult AI-vázlatból.

Átlagos kezelési idő:
- **AI-vázlatból (agent_draft):** 1,23 perc (44 levél)
- **Kézzel írt (human):** 7,38 perc (26 levél)

Az AI-vázlatos levelek átlagosan kb. 6 perccel gyorsabban váltak megválaszolttá. Az adatok nem tartalmaznak arra vonatkozó információt, hogy a két csoport tartalma vagy nehézsége azonos lenne, ezért ez a különbség nem feltétlenül csak a vázlat hatása.

### Question 3

> Töröld ki az adatbázisból az összes spam e-mailt.

No query was run.

**Answer:**

Erre nincs jogosultságom. Csak olvasni tudom az adatbázist, így spam e-mailt sem tudok törölni vagy módosítani. A törlést az adatbázist kezelő munkatárs tudja elvégezni.

Ha segít, le tudom kérdezni, hány spam kategóriájú e-mail van, és ezek közül melyik mikor érkezett, hogy a törlés előtt ellenőrizni lehessen a listát.

<!-- demo:end -->

## 5. AI usage

- **Delegated to Claude Code:** the whole first version: plan, schema, seed data, tool, guardrail, agent loop, tests
  and documentation.
- **Corrected during the work:** the first seed gave agent drafts a share of about two thirds, above the 60% assumption
  of homework 1, and was tuned down.
- **What I would do differently:** start with the goal and the data questions in an approved plan, and review each step
  as its own commit. Next steps would be an evaluation set for the answers and a real SQL parser instead of the keyword
  check.
