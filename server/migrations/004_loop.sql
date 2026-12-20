-- The autonomous improvement (server/loop.js). One row for each cycle: the ideas of the advisors, the rankings and the comments of the review,
-- the result of the build, and the notes. The settings of the loop are in the table "settings", under the key "loop".
CREATE TABLE loop_cycles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  state TEXT NOT NULL,                         -- ideas, review, build (open), then done, failed or stopped
  data TEXT NOT NULL,                          -- the record of the cycle as JSON text
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX loop_cycles_state ON loop_cycles (state);
