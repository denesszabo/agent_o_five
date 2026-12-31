# 0001 Model-written SQL instead of a query builder

## Context
The homework allows SQL or a query builder. Staff questions vary (filters, ratios, averages, joins).

## Decision
The model writes SQLite SELECT statements and the code checks and runs them. A query builder was rejected:
every new kind of aggregation would need a new parameter.

## Consequences
Flexible answers, but the guardrail must be strict: one statement, SELECT only, read-only connection, row limit.
The keyword check can reject a harmless query. The model then rewrites it.
