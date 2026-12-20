#!/usr/bin/env node
// Talks to the Claude Code sessions that the server runs (the implementor sessions). It is for an orchestrator:
// a Claude Code session in a terminal that gives work to an implementor session and reads its answer. Usage:
//   node tools/session.js list                               the sessions, with their names and states
//   node tools/session.js new <label>                        one more session: implementor-<user>-<label>
//   node tools/session.js send <name> [--write] "<message>"  send a message, wait for the job, print the answer
//   node tools/session.js send <name> [--write] --file <path>     the message from a file ("-" or no text: from standard input)
//   node tools/session.js send <name> --no-wait "<message>"  send, print the number of the job, do not wait
//   node tools/session.js job <number>                       the state and the answer of a job
//   node tools/session.js log <name> [count]                 the last messages of a session (default 20)
//   node tools/session.js reset <name>                       start a new conversation in the session
//   node tools/session.js rm <name>                          remove a session that is not the main one
// The name "main" is the main session of the user of the key: the conversation of the Chat tab.
// "--write" permits file changes in the job. Without it, the implementor can only read.
// The tool sends each request to the server on HTTP, with an API key from the environment variable A3D_API_KEY.
// It never prints the key, and it does not read the data directory. A3D_URL gives the address (default http://127.0.0.1:8800).
// One job runs at a time for all sessions, so a message can wait in the queue. "send" waits 30 minutes at most (A3D_WAIT_MIN).
import fs from 'node:fs';

const USAGE = fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => /^\/\/ {3}node /.test(l)).map(l => l.slice(3)).join('\n');
const fail = text => { console.error(text); process.exit(1); };
const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const write = flag('--write'), noWait = flag('--no-wait');
let file = null;
{ const i = args.indexOf('--file'); if (i >= 0) { file = args[i + 1] || '-'; args.splice(i, 2); } }
const [cmd, a1, ...rest] = args;

const key = process.env.A3D_API_KEY;
if (!cmd || cmd === 'help' || cmd === '--help') { console.log('Usage:\n' + USAGE); process.exit(cmd ? 0 : 1); }
if (!key) fail('The environment variable A3D_API_KEY is not set.\nAn administrator creates a key in the browser: Settings, section "API keys", "Create key".\nThen set the variable in the shell that runs this tool: export A3D_API_KEY=<the key>');
const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');

async function call(method, path, body) {
  let res, out = {};
  try {
    res = await fetch(base + path, {
      method, signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${key}`, ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}) },
      body: method !== 'GET' ? JSON.stringify(body || {}) : undefined,
    });
    try { out = await res.json(); } catch { /* no JSON body */ }
  } catch (err) {
    fail(`The server at ${base} gave no answer (${err.name === 'TimeoutError' ? 'no answer in 20 seconds' : (err.cause && err.cause.code) || err.message}). Start the server, or set A3D_URL.`);
  }
  if (res.status === 401) fail(`Error: ${out.error || 'The API key is not valid.'} Create a new key in Settings, section "API keys".`);
  if (!res.ok || out.error) fail(`Error: ${out.error || `status ${res.status}`}`);
  return out;
}
const time = ms => (ms ? new Date(ms).toISOString().replace('T', ' ').slice(0, 16) : '-');
const one = name => `/api/v1/agent-sessions/${encodeURIComponent(name)}`;
// "main" is a short form for the main session.
async function nameOf(name) {
  if (!name) fail('Give the name of a session.\n' + USAGE);
  if (name !== 'main') return name;
  return (await call('GET', '/api/v1/agent-sessions')).sessions.find(s => s.main).name;
}
function showJob(j) {
  if (j.state === 'done') { console.log(j.text); return 0; }
  if (j.state === 'queued' || j.state === 'running') { console.log(`Job ${j.id} of the session ${j.session} is ${j.state}.`); return 0; }
  if (j.text) console.log(j.text);
  console.error(`Job ${j.id} ended with the state "${j.state}"${j.error ? `: ${j.error}` : '.'}`);
  return 2;
}

if (cmd === 'list') {
  const out = await call('GET', '/api/v1/agent-sessions');
  for (const s of out.sessions) console.log(`${s.name}${s.main ? '  (main, the Chat tab)' : ''}\n    state: ${s.state}   jobs: ${s.jobs}   last: ${time(s.lastAt)}   Claude Code: ${s.claudeSession ? `${s.claudeName} (${s.claudeSession})` : 'no conversation yet'}`);
  if (out.status.busy) console.log(`A job runs now (${out.status.job.kind}). ${out.status.queued} more wait.`);
} else if (cmd === 'new') {
  const out = await call('POST', '/api/v1/agent-sessions', { label: [a1, ...rest].filter(Boolean).join('-') });
  console.log(out.session.name);
} else if (cmd === 'send') {
  const name = await nameOf(a1);
  let text = rest.join(' ');
  try { if (file) text = fs.readFileSync(file === '-' ? 0 : file, 'utf8'); else if (!text && !process.stdin.isTTY) text = fs.readFileSync(0, 'utf8'); }
  catch (err) { fail(`The message is not readable: ${err.message}`); }
  if (!text.trim()) fail('Give a message.\n' + USAGE);
  const sent = await call('POST', `${one(name)}/messages`, { text, write });
  if (noWait) { console.log(`Job ${sent.job} is in the queue of the session ${sent.session}. Read it with: node tools/session.js job ${sent.job}`); process.exit(0); }
  const end = Date.now() + (+process.env.A3D_WAIT_MIN || 30) * 60e3;
  for (;;) {
    const { job } = await call('GET', `/api/v1/jobs/${sent.job}`);
    if (job.state !== 'queued' && job.state !== 'running') process.exit(showJob(job));
    if (Date.now() > end) fail(`Job ${sent.job} did not end in the wait time. It continues on the server. Read it later with: node tools/session.js job ${sent.job}`);
    await new Promise(r => setTimeout(r, 1500));
  }
} else if (cmd === 'job' && /^\d+$/.test(a1 || '')) {
  process.exit(showJob((await call('GET', `/api/v1/jobs/${a1}`)).job));
} else if (cmd === 'log') {
  const out = await call('GET', `${one(await nameOf(a1))}?limit=${/^\d+$/.test(rest[0] || '') ? rest[0] : 20}`);
  if (!out.messages.length) console.log(`The session ${out.session.name} has no messages.`);
  for (const m of out.messages) console.log(`--- ${time(m.at)}  ${m.role === 'user' ? (m.meta.via ? `orchestrator (key "${m.meta.via}")` : 'user') : m.role === 'agent' ? 'Claude Code' : 'system'}${m.meta.job ? `  job ${m.meta.job}` : ''}\n${m.text}\n`);
} else if (cmd === 'reset') {
  const name = await nameOf(a1);
  await call('POST', `${one(name)}/reset`);
  console.log(`The session ${name} starts a new conversation with its next message.`);
} else if (cmd === 'rm') {
  await call('DELETE', one(a1 || ''));
  console.log(`The session ${a1} is removed.`);
} else fail('Usage:\n' + USAGE);
