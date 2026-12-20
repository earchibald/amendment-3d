-- The input record of a run (telemetry). The format of a part is in public/telemetry.js.
-- One row for each run that has a record. The world, the version and the seed are the values at the first part.
CREATE TABLE run_telemetry (
  run_id INTEGER PRIMARY KEY REFERENCES runs(id) ON DELETE CASCADE,
  world INTEGER NOT NULL,
  version TEXT NOT NULL,                       -- the version of the world, from its manifest
  seed INTEGER NOT NULL,
  format INTEGER NOT NULL,                     -- the format version of the parts
  state TEXT NOT NULL DEFAULT 'open',          -- open, complete (the last part arrived), capped (the record reached the size limit)
  parts INTEGER NOT NULL DEFAULT 0,
  steps INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0,            -- the length of all parts as JSON text
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
-- The parts of a record, in the order of their sequence numbers. Part k starts at the step "first".
CREATE TABLE run_telemetry_parts (
  run_id INTEGER NOT NULL REFERENCES run_telemetry(run_id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  first INTEGER NOT NULL,
  steps INTEGER NOT NULL,
  data TEXT NOT NULL,                          -- the part as JSON text
  at INTEGER NOT NULL,
  PRIMARY KEY (run_id, seq)
);
