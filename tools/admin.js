#!/usr/bin/env node
// Admin commands for Claude Code in a terminal. Usage:
//   node tools/admin.js changes
//   node tools/admin.js resolve <id> [note]
// The tool sends each request to the server on HTTP, with an API key. The server does the work, with its checks and its audit rows.
// The key comes from the environment variable A3D_API_KEY only. The tool never prints the key.
// The tool does not read the data directory and does not open the database.
const USAGE = 'Usage:\n  node tools/admin.js changes\n  node tools/admin.js resolve <id> [note]';
const fail = text => { console.error(text); process.exit(1); };
const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 3) + '...' : s; };

const [cmd, ...rest] = process.argv.slice(2);
let request;
if (cmd === 'changes' && !rest.length) request = { method: 'GET', path: '/api/v1/changes' };
else if (cmd === 'resolve' && /^\d+$/.test(rest[0] || '')) request = { method: 'POST', path: `/api/v1/changes/${rest[0]}/resolve`, body: { note: rest.slice(1).join(' ') } };
else fail(USAGE);

const key = process.env.A3D_API_KEY;
if (!key) fail('The environment variable A3D_API_KEY is not set.\nAn administrator creates a key in the browser: Settings, section "API keys", "Create key".\nThen set the variable in the shell that runs this tool: export A3D_API_KEY=<the key>');
const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');

let res, out = {};
try {
  res = await fetch(base + request.path, {
    method: request.method, signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${key}`, ...(request.body ? { 'Content-Type': 'application/json' } : {}) },
    body: request.body ? JSON.stringify(request.body) : undefined,
  });
  try { out = await res.json(); } catch { /* no JSON body */ }
} catch (err) {
  fail(`The server at ${base} gave no answer (${err.name === 'TimeoutError' ? 'no answer in 15 seconds' : (err.cause && err.cause.code) || err.message}). Start the server, or set A3D_URL.`);
}
if (res.status === 401) fail(`Error: ${out.error || 'The API key is not valid.'} Create a new key in Settings, section "API keys".`);
if (!res.ok || out.error) fail(`Error: ${out.error || `status ${res.status}`}`);

if (cmd === 'resolve') console.log(`Change ${rest[0]} is marked as done.`);
else if (!out.changes.length) console.log('There are no changes.');
else {
  for (const a of out.changes) {
    console.log(`${a.id}  run ${a.number} of ${a.user}  ${a.state}${a.result ? `  world ${a.result.world}` : ''}`);
    if (a.text) console.log(`    change: ${short(a.text, 160)}`);
    const n = a.notes && a.notes[a.notes.length - 1];
    if (n) console.log(`    note: ${short(n, 200)}`);
  }
}
