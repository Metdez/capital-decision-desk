-- Capital Decision Desk ontology (D1 / SQLite). The contract every module codes against.
-- Object types = tables; Link types = the *_id columns; Actions = action_type rows + action_run.
-- Provenance per property lives in property_def (PUBLIC | DERIVED | SIMULATED).

-- ---------- Ontology registry ----------
CREATE TABLE property_def (
  object_type TEXT NOT NULL,
  property TEXT NOT NULL,
  label TEXT NOT NULL,
  provenance TEXT NOT NULL CHECK (provenance IN ('PUBLIC','DERIVED','SIMULATED')),
  source_file TEXT,
  source_column TEXT,
  note TEXT,
  PRIMARY KEY (object_type, property)
);

-- ---------- Objects (loaded by data/load.py) ----------
CREATE TABLE building (
  building_id TEXT PRIMARY KEY,           -- BPS-049
  name TEXT, address TEXT, neighborhood TEXT, lat REAL, lon REAL,
  typology TEXT, grades TEXT, year_built INTEGER, msba_year_renovated INTEGER, gsf INTEGER,
  condition_2015 TEXT, site_condition_2015 TEXT, suitability_2015 TEXT, educational_env_2015 TEXT,
  enrollment_2015 INTEGER,
  dese_code TEXT,                         -- 8-digit, NULL if unknown
  dese_code_status TEXT CHECK (dese_code_status IN ('ok','missing','stale','fixed')),
  school_name_sy2026 TEXT, enrollment_sy2026 INTEGER, low_income_pct REAL,
  site_eui_2023 REAL, energy_star_2023 INTEGER,
  ghg_t_2023 REAL,                        -- normalized to metric tonnes CO2e (source column is kg despite its name)
  design_capacity_sim INTEGER, building_status_sim TEXT, fci_sim REAL,
  featured INTEGER NOT NULL DEFAULT 0     -- 1 for the 5 demo buildings
);

CREATE TABLE building_system (
  building_id TEXT NOT NULL REFERENCES building(building_id),
  system TEXT NOT NULL,                   -- one of the 18 FCA systems, e.g. 'Roof'
  system_group TEXT,
  install_year INTEGER, expected_life_yrs INTEGER,
  condition INTEGER,                      -- 1 Excellent .. 5 Critical; NULL if not present
  condition_label TEXT, deficiency TEXT,
  repair_cost_usd REAL, replacement_cost_usd REAL,
  urgency TEXT, assessed_by TEXT, condition_basis TEXT,
  has_real_anchor INTEGER NOT NULL DEFAULT 0,  -- 1 if condition_basis cites a real BuildBPS rating
  PRIMARY KEY (building_id, system)
);

CREATE TABLE work_order (
  wo_id TEXT PRIMARY KEY, building_id TEXT, opened TEXT, trade TEXT, priority TEXT,
  description TEXT, status TEXT, closed TEXT, labor_hours REAL, material_cost_usd REAL
);
CREATE INDEX wo_building ON work_order(building_id);

CREATE TABLE cost_option (
  building_id TEXT NOT NULL, option TEXT NOT NULL,
  cost_low_usd REAL, cost_high_usd REAL, years_low REAL, years_high REAL,
  msba_path TEXT, cost_basis TEXT,
  PRIMARY KEY (building_id, option)
);

-- One row per (fiscal year, project) AFTER dedupe; raw_rows = how many published rows collapsed into it.
CREATE TABLE capital_project (
  fiscal_year INTEGER NOT NULL, project_number TEXT NOT NULL,
  title TEXT, location TEXT, description TEXT,
  total_budget_usd REAL, expended_usd REAL, publish_status TEXT,
  building_id TEXT,                       -- NULL when no confident match
  raw_rows INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (fiscal_year, project_number)
);

CREATE TABLE msba_project (
  msba_id TEXT PRIMARY KEY, soi TEXT, school_as_printed TEXT, dese_school_code TEXT,
  phase TEXT, project_type TEXT, scope TEXT, building_id TEXT
);

CREATE TABLE enrollment (
  dese_code TEXT NOT NULL, sy INTEGER NOT NULL, total INTEGER, low_income_pct REAL,
  PRIMARY KEY (dese_code, sy)
);

CREATE TABLE enrollment_projection (
  dese_code TEXT NOT NULL, grade_band TEXT NOT NULL, school_year TEXT NOT NULL, projected INTEGER,
  PRIMARY KEY (dese_code, grade_band, school_year)
);

CREATE TABLE berdo (
  building_id TEXT NOT NULL, year INTEGER NOT NULL,
  site_eui REAL, ghg_t REAL, energy_star INTEGER,
  PRIMARY KEY (building_id, year)
);

-- Real numbers worth stating out loud, each with its source (e.g. capital plan raw vs deduped total).
CREATE TABLE fact (
  fact_id TEXT PRIMARY KEY, label TEXT NOT NULL, value_num REAL, value_text TEXT,
  provenance TEXT NOT NULL, source TEXT, note TEXT
);

-- ---------- Documents and evidence (loaded by extract/) ----------
CREATE TABLE document (
  doc_id TEXT PRIMARY KEY,                -- e.g. fca-BPS-049, minutes-2026-02-11, reg-963cmr2
  kind TEXT NOT NULL CHECK (kind IN ('fca','minutes','regulation','guide')),
  title TEXT, url TEXT,                   -- /docs/<file>.pdf (served as static asset)
  building_id TEXT, doc_date TEXT,
  provenance TEXT NOT NULL, pages INTEGER
);

CREATE TABLE evidence (
  evidence_id TEXT PRIMARY KEY,           -- e.g. ev-fca-BPS-049-p2-roof
  doc_id TEXT NOT NULL REFERENCES document(doc_id),
  page INTEGER NOT NULL,
  quote TEXT NOT NULL                     -- exact substring of that page's text (validated)
);

CREATE TABLE extraction_run (
  run_id TEXT PRIMARY KEY, model TEXT, prompt_hash TEXT, started_at TEXT, doc_count INTEGER, notes TEXT
);

CREATE TABLE finding (
  finding_id TEXT PRIMARY KEY,
  building_id TEXT,                       -- NULL if a minutes item names no single building
  doc_id TEXT NOT NULL REFERENCES document(doc_id),
  kind TEXT NOT NULL CHECK (kind IN ('fca_system','minutes_concern','minutes_request','minutes_decision')),
  system TEXT,                            -- same 18-system vocabulary as building_system.system
  install_year INTEGER, condition INTEGER, rating_raw TEXT, life_remaining_pct REAL,
  deficiency TEXT, repair_cost_usd REAL, priority TEXT,
  summary TEXT,                           -- one plain sentence
  evidence_id TEXT REFERENCES evidence(evidence_id),
  provenance TEXT NOT NULL,
  extraction_run_id TEXT,
  status TEXT NOT NULL DEFAULT 'needs_review' CHECK (status IN ('needs_review','accepted','rejected'))
);
CREATE INDEX finding_building ON finding(building_id);

-- Document says X, table says Y, for the same building + system.
CREATE VIEW conflict_v AS
SELECT f.building_id, f.system, 'install_year' AS field,
       CAST(f.install_year AS TEXT) AS doc_value, CAST(s.install_year AS TEXT) AS table_value,
       f.finding_id, f.evidence_id
FROM finding f JOIN building_system s ON s.building_id = f.building_id AND s.system = f.system
WHERE f.kind = 'fca_system' AND f.install_year IS NOT NULL AND s.install_year IS NOT NULL
  AND f.install_year <> s.install_year
UNION ALL
SELECT f.building_id, f.system, 'condition',
       CAST(f.condition AS TEXT), CAST(s.condition AS TEXT), f.finding_id, f.evidence_id
FROM finding f JOIN building_system s ON s.building_id = f.building_id AND s.system = f.system
WHERE f.kind = 'fca_system' AND f.condition IS NOT NULL AND s.condition IS NOT NULL
  AND abs(f.condition - s.condition) >= 2;

-- ---------- Actions and audit (PROV-O shaped) ----------
CREATE TABLE actor (
  actor_id TEXT PRIMARY KEY, display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('agent','facilities_director','capital_planner','data_steward','superintendent')),
  kind TEXT NOT NULL CHECK (kind IN ('person','software')),
  model_id TEXT
);
INSERT INTO actor VALUES
 ('agent','Desk AI (Grok)','agent','software','xai/grok-4.7'),
 ('director','Facilities Director (demo)','facilities_director','person',NULL),
 ('planner','Capital Planner (demo)','capital_planner','person',NULL),
 ('steward','Data Steward (demo)','data_steward','person',NULL),
 ('super','Superintendent (demo)','superintendent','person',NULL);

CREATE TABLE action_type (
  action_type TEXT PRIMARY KEY, label TEXT NOT NULL,
  approver_roles TEXT NOT NULL,           -- comma list of roles allowed to approve
  description TEXT
);
INSERT INTO action_type VALUES
 ('ConfirmDataCorrection','Confirm a data correction','data_steward,facilities_director','Resolve a conflict between sources; writes the corrected value to the object and logs old/new.'),
 ('AcceptFinding','Accept an extracted finding','data_steward,facilities_director','Mark an AI-extracted finding as checked against its PDF quote.'),
 ('FlagForSOI','Include in MSBA Statement of Interest draft','capital_planner,facilities_director','Adds the building and program to the SOI draft list. Never submits to MSBA.'),
 ('ApproveCommitteeBrief','Approve brief for School Committee','facilities_director,superintendent','Marks an AI-drafted brief as approved for publication.');

CREATE TABLE action_run (
  run_id INTEGER PRIMARY KEY AUTOINCREMENT,
  action_type TEXT NOT NULL REFERENCES action_type(action_type),
  object_type TEXT NOT NULL, object_id TEXT NOT NULL,
  params_json TEXT NOT NULL DEFAULT '{}',
  rationale TEXT,
  evidence_ids_json TEXT NOT NULL DEFAULT '[]',
  check_results_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN ('proposed','approved','rejected','applied')),
  proposed_by TEXT NOT NULL REFERENCES actor(actor_id),
  proposed_on_behalf_of TEXT REFERENCES actor(actor_id),
  proposed_at TEXT NOT NULL DEFAULT (datetime('now')),
  decided_by TEXT REFERENCES actor(actor_id),
  decided_at TEXT, decision_note TEXT,
  model_id TEXT
);

CREATE TABLE edit_log (
  edit_id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER REFERENCES action_run(run_id),
  object_type TEXT NOT NULL, object_id TEXT NOT NULL, property TEXT NOT NULL,
  old_value TEXT, new_value TEXT,
  actor_id TEXT NOT NULL, edited_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE brief (
  brief_id INTEGER PRIMARY KEY AUTOINCREMENT,
  building_id TEXT NOT NULL, audience TEXT NOT NULL CHECK (audience IN ('committee','family')),
  body_md TEXT NOT NULL,
  claims_json TEXT NOT NULL DEFAULT '[]', -- [{text, provenance, citations:[...]}]
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','rejected')),
  run_id INTEGER, model_id TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE ai_call (
  call_id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  model TEXT, purpose TEXT, prompt_hash TEXT,
  input_tokens INTEGER, output_tokens INTEGER, latency_ms INTEGER, ok INTEGER
);
