-- Comments in this file are sent to the model as part of the schema.
CREATE TABLE customers (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  company TEXT NOT NULL,
  plan    TEXT NOT NULL CHECK (plan IN ('basic', 'standard', 'premium'))
);

CREATE TABLE emails (
  id               INTEGER PRIMARY KEY,
  customer_id      INTEGER NOT NULL REFERENCES customers (id),
  received_at      TEXT NOT NULL, -- UTC, 'YYYY-MM-DD HH:MM:SS'
  subject          TEXT NOT NULL,
  body             TEXT NOT NULL,
  category         TEXT NOT NULL CHECK (category IN ('billing', 'technical', 'complaint', 'order_status', 'general', 'spam')),
  priority         TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status           TEXT NOT NULL CHECK (status IN ('new', 'drafted', 'escalated', 'sent')), -- only 'sent' counts as answered
  handled_by       TEXT CHECK (handled_by IN ('agent_draft', 'human')), -- agent_draft: a human reviewed an AI draft; human: written by hand
  confidence       REAL NOT NULL, -- classification confidence, 0..1
  handling_minutes REAL,          -- human working time, only for answered emails
  answered_at      TEXT           -- UTC, only for answered emails
);
