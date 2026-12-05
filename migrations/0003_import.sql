-- Import tab (orchestrator-owned; idempotent so CI can re-run it).
-- Uploaded PDFs live in KV (binding UPLOADS, key = import_job.file_key) and are served at /api/files/<key>.
-- document.kind keeps its CHECK: uploads are 'fca' | 'minutes' | 'guide' | 'regulation'.

CREATE TABLE IF NOT EXISTS import_job (
  job_id      TEXT PRIMARY KEY,                 -- uuid
  kind        TEXT NOT NULL CHECK (kind IN ('document','dataset')),
  user_id     TEXT NOT NULL,                    -- X-Demo-User who uploaded
  filename    TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('extracting','done','failed','proposed','applied','rejected')),
  -- document jobs
  doc_id      TEXT,                             -- document row created for the upload
  file_key    TEXT,                             -- KV key of the PDF
  -- dataset jobs
  target      TEXT,                             -- 'work_order' | 'building_system'
  run_id      INTEGER,                          -- ImportDataset action_run
  building_id TEXT,
  provenance  TEXT NOT NULL CHECK (provenance IN ('PUBLIC','DERIVED','SIMULATED')),
  stats_json  TEXT,                             -- {pages, findings, dropped, conflicts} or {rows, valid, invalid}
  error       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS import_job_created ON import_job(created_at);

CREATE TABLE IF NOT EXISTS import_row (
  job_id      TEXT NOT NULL REFERENCES import_job(job_id),
  row_no      INTEGER NOT NULL,                 -- 1-based CSV data row
  data_json   TEXT NOT NULL,                    -- mapped {column: value} for the target table
  errors_json TEXT,                             -- string[]; NULL/[] = valid
  PRIMARY KEY (job_id, row_no)
);

INSERT OR IGNORE INTO action_type VALUES
 ('ImportDataset','Import an uploaded dataset','data_steward,facilities_director','Adds the valid rows of an uploaded CSV to the target table; logs every inserted row.');
