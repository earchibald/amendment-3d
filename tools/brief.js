#!/usr/bin/env node
// The size of the advisor brief (wiki/advisor-brief.md), as the server counts it. Usage:
//   node tools/brief.js             print the size of each part and the state. Code 0 for "ok", code 1 for "large" or "cut".
//   node tools/brief.js --compact   ask the server to start a compaction by Claude Code. This needs the API key in A3D_API_KEY.
// The count is the text that an advisor gets: no front matter, no link addresses, no "read more" column. It is smaller than the file.
// The tool reads the file of the brief only. It does not read the data directory.
import { briefState } from '../server/brief.js';

const arg = process.argv[2];
if (arg && arg !== '--compact') { console.error('Usage:\n  node tools/brief.js\n  node tools/brief.js --compact'); process.exit(1); }

if (arg === '--compact') {
  const key = process.env.A3D_API_KEY;
  if (!key) { console.error('The environment variable A3D_API_KEY is not set. An administrator creates a key in the browser: Settings, section "API keys".'); process.exit(1); }
  const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');
  let res, out = {};
  try {
    res = await fetch(`${base}/api/v1/admin/brief/compact`, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}' });
    try { out = await res.json(); } catch { /* no JSON body */ }
  } catch (err) { console.error(`The server at ${base} gave no answer: ${err.message}`); process.exit(1); }
  if (!res.ok) { console.error(out.error || `The server answered with code ${res.status}.`); process.exit(1); }
  console.log(`Job ${out.job} compacts the brief. "node tools/session.js watch --once" waits for its end.`);
  process.exit(0);
}

const s = briefState();
if (!s.length) { console.error('The advisor brief is empty or missing.'); process.exit(1); }
for (const p of s.sections) console.log(String(p.length).padStart(6) + '  ' + p.title);
console.log(String(s.length).padStart(6) + '  total. The server sends ' + s.max + ' at most. A compaction is due above ' + s.high + ', and it makes ' + s.target + ' or fewer.');
console.log({ ok: 'State: ok.', large: 'State: large. A compaction is due.', cut: `State: cut. The advisors do not get the last ${s.length - s.max} characters.` }[s.state]);
process.exit(s.state === 'ok' ? 0 : 1);
