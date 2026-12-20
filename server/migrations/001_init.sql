-- Schema version 1.
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  pw_hash TEXT NOT NULL,
  roles TEXT NOT NULL DEFAULT 'user',          -- comma list: user, admin
  must_change INTEGER NOT NULL DEFAULT 0,
  prefs TEXT NOT NULL DEFAULT '{}',            -- JSON: sound, invertY, ...
  created_at INTEGER NOT NULL,
  pw_changed_at INTEGER
);
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,                         -- SHA-256 of the cookie token
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  ua TEXT
);
CREATE TABLE api_keys (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,               -- SHA-256 of the full key, as hex
  prefix TEXT NOT NULL,                        -- the marker "a3k_" and the first 4 characters of the random part
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at INTEGER
);
CREATE INDEX api_keys_prefix ON api_keys(prefix);
CREATE INDEX api_keys_user ON api_keys(user_id, id);
-- A run is one visit to the world: from the entrance, and back out through it.
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,                     -- run number of this user
  world INTEGER NOT NULL,                      -- the world directory that the run used
  seed INTEGER NOT NULL,
  status TEXT NOT NULL,                        -- active, over, abandoned
  reason TEXT,                                 -- how the run ended, for example "exit"
  summary TEXT NOT NULL DEFAULT '{}',          -- JSON: seconds, meters, events. The browser reports it. It is not trusted.
  created_at INTEGER NOT NULL,
  ended_at INTEGER
);
CREATE INDEX runs_user ON runs(user_id, id);
-- A change is one proposal for the world. One run gives one change.
CREATE TABLE changes (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  run_id INTEGER NOT NULL UNIQUE REFERENCES runs(id) ON DELETE CASCADE,
  state TEXT NOT NULL,                         -- draft, queued, implementing, done, failed, waived
  data TEXT NOT NULL DEFAULT '{}',             -- JSON: text, from, suggestions, asking, notes, result
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX changes_state ON changes(state, id);
CREATE TABLE chat_messages (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,                          -- user, agent, system
  agent TEXT,
  text TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '{}',
  at INTEGER NOT NULL
);
CREATE TABLE jobs (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,                          -- chat, implement
  state TEXT NOT NULL,                         -- queued, running, done, failed, stopped
  change_id INTEGER,
  input TEXT NOT NULL,
  output TEXT NOT NULL DEFAULT '',
  error TEXT,
  created_at INTEGER NOT NULL,
  started_at INTEGER,
  ended_at INTEGER
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE audit (
  id INTEGER PRIMARY KEY,
  at INTEGER NOT NULL,
  user_id INTEGER,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  ip TEXT
);
