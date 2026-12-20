-- The register of the Claude Code conversations that the server starts (the implementor sessions).
-- Each one has a fixed name. An orchestrator session addresses a conversation by this name (tools/session.js).
CREATE TABLE agent_sessions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,                   -- implementor-<user>, or implementor-<user>-<label>
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'implementor',
  main INTEGER NOT NULL DEFAULT 0,             -- 1: the conversation of the Chat tab. Each user has one.
  claude_session TEXT,                         -- the session id of Claude Code, or NULL before the first job
  created_at INTEGER NOT NULL,
  last_at INTEGER
);
CREATE INDEX agent_sessions_user ON agent_sessions(user_id, id);
-- A message and a job of a session that is not the main one have the name of the session here. NULL is the main session.
ALTER TABLE chat_messages ADD COLUMN session TEXT;
ALTER TABLE jobs ADD COLUMN session TEXT;
