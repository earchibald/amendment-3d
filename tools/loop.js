#!/usr/bin/env node
// The autonomous improvement, from a terminal. Usage:
//   node tools/loop.js status                     the state of the loop, the cycle that runs, and the last cycles
//   node tools/loop.js start [cycles]             start the loop. With no number, it has no limit.
//   node tools/loop.js pause | resume | stop      a pause and a stop take effect after the step that runs
//   node tools/loop.js feedback [--keep] "<text>" a note for the advisors and for Claude Code. With --keep, it is for each cycle.
//   node tools/loop.js unnote <number>            remove a note
//   node tools/loop.js cycle <number>             the full record of one cycle: each idea, each ranking and each comment
//   node tools/loop.js watch [--once]             print each change of the state. With --once, end when a cycle ends or the loop stops:
//                                                 code 0 for a cycle that is done, code 2 for each other end.
// The tool sends each request to the server on HTTP, with the API key in A3D_API_KEY. It never prints the key.
const USAGE = 'Usage:\n  node tools/loop.js status | start [cycles] | pause | resume | stop\n  node tools/loop.js feedback [--keep] "<text>" | unnote <number> | cycle <number> | watch [--once]';
const fail = text => { console.error(text); process.exit(1); };
const [cmd, ...rest] = process.argv.slice(2);
const key = process.env.A3D_API_KEY;
if (!key) fail('The environment variable A3D_API_KEY is not set. An administrator creates a key in the browser: Settings, section "API keys".');
const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');
async function call(method, path, body) {
  let res, out = {};
  try {
    res = await fetch(base + path, { method, signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    try { out = await res.json(); } catch { /* no JSON body */ }
  } catch (err) { fail(`The server at ${base} gave no answer: ${err.message}`); }
  if (!res.ok) fail(out.error || `The server answered with code ${res.status}.`);
  return out.loop;
}
const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 3) + '...' : s; };
const words = s => {
  const c = s.current;
  if (!s.on) return `off. ${s.reason || ''}`.trim();
  const head = `${s.paused ? 'paused' : 'runs'}, ${s.made} ${s.made === 1 ? 'cycle' : 'cycles'} made${s.limit ? ` of ${s.limit}` : ''}.`;
  if (s.paused) return `${head} ${s.reason}`;
  if (!c) return `${head} The next cycle starts soon.`;
  return `${head} Cycle ${c.id}: ${{ ideas: 'the advisors write their ideas.', review: `the advisors rank ${c.ideas.length} ideas.`, build: `Claude Code builds idea ${c.winner}.` }[c.state]}`;
};
const line = c => {
  const win = c.ideas.find(i => i.label === c.winner);
  return `  cycle ${c.id}  ${c.state.padEnd(8)} ${c.state === 'done' ? `${win.name}: ${short(win.text, 110)} -> ${c.result.summary}` : c.state === 'failed' ? short(c.notes[c.notes.length - 1], 160) : win ? `idea ${c.winner} of ${win.name}: ${short(win.text, 110)}` : `${c.ideas.length} ideas`}`;
};
const full = c => {
  console.log(`Cycle ${c.id}: ${c.state}. World ${c.world} was active.`);
  for (const i of c.ideas) {
    const t = (c.tally || []).find(x => x.label === i.label);
    console.log(`\nIDEA ${i.label}${i.label === c.winner ? ` (best rank${c.tie ? ', by a draw' : ''})` : ''}${i.name ? `, from ${i.name}` : ''}${t ? `, ${t.points} points` : ''}:\n${i.text}`);
    for (const r of c.reviews) if (r.comments && r.comments[i.label]) console.log(`  ${r.name}, place ${r.ranking.indexOf(i.label) + 1}: ${r.comments[i.label]}`);
  }
  for (const r of c.reviews) console.log(`\n${r.name}: ${r.ranking.length ? `${r.ranking.join(', ')}. ${r.reason}` : `no ranking (${r.error})`}`);
  if (c.silent.length) console.log(`\nNo idea from: ${c.silent.join(' ')}`);
  if (c.feedback.length) console.log(`\nFeedback in this cycle: ${c.feedback.map(t => `"${t}"`).join(' ')}`);
  for (const n of c.notes) console.log(`\nNote: ${n}`);
  if (c.result) console.log(`\nResult: ${c.result.summary}`);
};
const print = s => {
  console.log(`The loop: ${words(s)}`);
  console.log(`Advisors: ${s.advisors.join(', ') || 'none'}.`);
  for (const f of s.feedback) console.log(`  note ${f.id} (${f.keep ? 'for each cycle' : 'for one full cycle'}): ${f.text}`);
  for (const c of s.cycles.slice(0, 8)) console.log(line(c));
  if (s.pool.length) { console.log('Ideas for a later step:'); for (const p of s.pool) console.log(`  cycle ${p.cycle}, ${p.name}, ${p.points} points: ${short(p.text, 120)}`); }
};

if (cmd === 'status' && !rest.length) print(await call('GET', '/api/v1/loop'));
else if (cmd === 'start' && rest.length <= 1 && /^\d*$/.test(rest[0] || '')) print(await call('POST', '/api/v1/admin/loop/start', { limit: +(rest[0] || 0) }));
else if (['pause', 'resume', 'stop'].includes(cmd) && !rest.length) print(await call('POST', `/api/v1/admin/loop/${cmd}`, {}));
else if (cmd === 'feedback' && rest.length) { const keep = rest[0] === '--keep'; print(await call('POST', '/api/v1/admin/loop/feedback', { text: rest.slice(keep ? 1 : 0).join(' '), keep })); }
else if (cmd === 'unnote' && /^\d+$/.test(rest[0] || '')) print(await call('DELETE', `/api/v1/admin/loop/feedback/${rest[0]}`));
else if (cmd === 'cycle' && /^\d+$/.test(rest[0] || '')) { const c = (await call('GET', '/api/v1/loop')).cycles.find(x => x.id === +rest[0]); if (!c) fail('The last 15 cycles do not hold this number.'); full(c); }
else if (cmd === 'watch' && (!rest.length || rest[0] === '--once')) {
  const once = rest[0] === '--once', stamp = () => new Date().toTimeString().slice(0, 8);
  let last = '', open = null;
  for (;;) {
    const s = await call('GET', '/api/v1/loop');
    const now = words(s);
    if (now !== last) { console.log(`[${stamp()}] ${now}`); last = now; }
    // A cycle that was open and has an end now.
    const ended = open ? s.cycles.find(c => c.id === open && ['done', 'failed', 'stopped'].includes(c.state)) : null;
    if (ended) { console.log(`[${stamp()}]${line(ended)}`); if (once) process.exit(ended.state === 'done' ? 0 : 2); }
    open = s.current ? s.current.id : ended ? null : open;
    if (once && !open && (!s.on || s.paused)) process.exit(2);
    await new Promise(r => setTimeout(r, 4000));
  }
} else fail(USAGE);
