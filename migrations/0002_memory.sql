-- Agent memory (orchestrator-owned; idempotent so CI can re-run it).
-- Pattern: Mem0 (Apache-2.0) extract -> ADD/UPDATE/DELETE/NOOP, with Graphiti-style validity windows:
-- nothing is hard-deleted; a contradicted memory is 'superseded' (invalid_at set), a user 'forgets' one explicitly.

CREATE TABLE IF NOT EXISTS thread (
  thread_id   TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  building_id TEXT,
  title       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS thread_user ON thread(user_id, updated_at);

CREATE TABLE IF NOT EXISTS message (
  message_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id       TEXT NOT NULL REFERENCES thread(thread_id),
  role            TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content         TEXT NOT NULL,
  citations_json  TEXT,
  tool_calls_json TEXT,
  model           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS message_thread ON message(thread_id, message_id);

-- user_id 'org' = shared desk memory (e.g. decisions a human approved)
CREATE TABLE IF NOT EXISTS memory (
  memory_id      TEXT PRIMARY KEY,
  user_id        TEXT NOT NULL,
  building_id    TEXT,
  kind           TEXT NOT NULL CHECK (kind IN ('preference','fact','decision','open_question')),
  text           TEXT NOT NULL,
  provenance     TEXT NOT NULL CHECK (provenance IN ('PUBLIC','DERIVED','SIMULATED')),
  source_type    TEXT NOT NULL CHECK (source_type IN ('conversation','action','user')),
  source_ref     TEXT,            -- thread_id:message_id or run_id
  citations_json TEXT,            -- Citation[] the memory rests on
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','superseded','forgotten')),
  superseded_by  TEXT,
  valid_from     TEXT NOT NULL DEFAULT (datetime('now')),
  invalid_at     TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS memory_user ON memory(user_id, status, building_id);

CREATE TABLE IF NOT EXISTS memory_event (
  event_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  memory_id TEXT NOT NULL,
  op        TEXT NOT NULL CHECK (op IN ('ADD','UPDATE','DELETE','NOOP','FORGET','RECALL')),
  actor     TEXT NOT NULL,        -- 'agent' | actor_id
  model     TEXT,
  detail    TEXT,
  at        TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS memory_event_mem ON memory_event(memory_id, event_id);
