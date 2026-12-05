-- Outside public data (not in the hackathon pack), loaded by data/external.py. building_id '*' = Boston-wide.
CREATE TABLE IF NOT EXISTS external_fact (
  building_id TEXT NOT NULL, source TEXT NOT NULL, label TEXT NOT NULL, value TEXT,
  provenance TEXT NOT NULL, url TEXT, note TEXT, ord INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS external_fact_building ON external_fact(building_id);
