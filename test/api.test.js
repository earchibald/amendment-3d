import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { createApp } from '../server/index.js';
import { historyChanges, shorten } from '../server/worlds.js';
import { localEnv } from '../server/config.js';
import { briefState, digest, BRIEF_MAX, BRIEF_HIGH, BRIEF_TARGET } from '../server/brief.js';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'amendment-3d-test-'));
// A stand-in advisor: it reads the prompt and prints the text that the test sets.
const fake = path.join(dir, 'fake-agent.js');
fs.writeFileSync(fake, `let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const fs=require('fs');fs.writeFileSync(process.env.FAKE_PROMPT_FILE,s);const f=process.env.FAKE_REPLY_FILE;console.log(fs.existsSync(f)?fs.readFileSync(f,'utf8'):'no reply')})`);
// A stand-in implementor: it has the output form of "claude -p --output-format stream-json". It changes no file.
const imp = path.join(dir, 'fake-claude.js');
// When the file FAKE_ASK_FILE exists, it first asks the advisor in that file through tools/ask.js, as a real job does.
fs.writeFileSync(imp, `#!/usr/bin/env node
const fs = require('fs'), cp = require('child_process');
if (process.argv.includes('--help')) { console.log('--strict-mcp-config\\n  -n, --name <name>'); process.exit(0); }
let s = '';
process.stdin.on('data', d => s += d).on('end', () => {
  const E = process.env;
  fs.appendFileSync(E.FAKE_JOBS_FILE, JSON.stringify({ args: process.argv.slice(2), prompt: s, token: !!E.A3D_JOB_TOKEN }) + '\\n');
  const done = () => {
    const bad = fs.existsSync(E.FAKE_FAIL_FILE);
    console.log(JSON.stringify({ type: 'system', subtype: 'init', session_id: 's1' }));
    console.log(JSON.stringify({ type: 'result', is_error: bad, result: bad ? 'I could not do it.' : 'Done. No file changed.', session_id: 's1', total_cost_usd: 0 }));
  };
  if (!fs.existsSync(E.FAKE_ASK_FILE)) return done();
  const ask = (agent, env, next) => cp.execFile(process.execPath, [E.FAKE_ASK_TOOL, agent, 'Write one line for the journal.'], { env }, (err, out, errText) => next({ code: err ? err.code : 0, out: out.trim(), err: errText.trim() }));
  ask(fs.readFileSync(E.FAKE_ASK_FILE, 'utf8').trim(), E, a => ask('fake', { ...E, A3D_JOB_TOKEN: 'wrong' }, b => { fs.writeFileSync(E.FAKE_ASK_OUT, JSON.stringify([a, b])); done(); }));
});
`, { mode: 0o755 });
const replyFile = path.join(dir, 'reply.json'), promptFile = path.join(dir, 'prompt.txt'), jobsFile = path.join(dir, 'jobs.txt'), failFile = path.join(dir, 'fail'), askFile = path.join(dir, 'ask'), askOut = path.join(dir, 'ask-out.json');
Object.assign(process.env, { FAKE_REPLY_FILE: replyFile, FAKE_PROMPT_FILE: promptFile, FAKE_JOBS_FILE: jobsFile, FAKE_FAIL_FILE: failFile, FAKE_ASK_FILE: askFile, FAKE_ASK_OUT: askOut, FAKE_ASK_TOOL: new URL('../tools/ask.js', import.meta.url).pathname });
const agent = (label, cmdArgs) => ({ label, name: label, cmd: process.execPath, args: cmdArgs, prompt: 'stdin', output: 'text', roles: ['advisor'] });
// The tests have their own advisor brief, so a test can make it large.
const briefFile = path.join(dir, 'brief.md');
fs.writeFileSync(briefFile, '---\ntype: Brief\n---\n\n# The canon in six lines\n\n- A short brief for the tests. See [the lore](/lore/x.md).\n');
const app = await createApp({
  dataDir: path.join(dir, 'data'), port: 0, firstUser: 'tester', staleMs: 40, lockFile: path.join(dir, 'job.lock'), briefFile, // the tests must not touch the lock of the repository
  agents: { fake: agent('Fake', [fake]), silent: agent('Silent', ['-e', '']) },
  implementor: { cmd: imp, readTools: 'Read', writeTools: 'Read,Edit', allowed: ['Read', 'Edit'], timeoutMin: 1 },
});
await new Promise(r => app.server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${app.server.address().port}`;
test.after(() => { app.server.close(); app.server.closeAllConnections(); app.db.close(); fs.rmSync(dir, { recursive: true, force: true }); });

let cookie = '', csrf = '';
async function req(method, p, body, opts = {}) {
  const headers = { ...(cookie && !opts.noCookie ? { Cookie: cookie } : {}), ...(method !== 'GET' ? { 'Content-Type': 'application/json', 'X-CSRF-Token': opts.csrf ?? csrf } : {}), ...(opts.headers || {}) };
  const res = await fetch(base + p, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
  const set = res.headers.get('set-cookie');
  if (set && !opts.keep) cookie = set.split(';')[0];
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, headers: res.headers, ...data };
}
const PW = 'Correct-horse-42!';
// A new database makes the newest installed world active.
const newest = Math.max(...fs.readdirSync(new URL('../worlds/', import.meta.url)).filter(n => /^\d+$/.test(n)).map(Number));
const until = async (fn, ms = 8000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) throw new Error('The wait ended with no result.'); await new Promise(r => setTimeout(r, 40)); } };
const change = async id => (await req('GET', '/api/v1/changes')).changes.find(a => a.id === id);
// One full run: start, then leave through the entrance. Returns the draft.
async function run() {
  const s = await req('POST', '/api/v1/runs');
  assert.equal(s.status, 200);
  const e = await req('POST', `/api/v1/runs/${s.run.id}/end`, { reason: 'exit', seconds: 5.5, metres: 3.6 });
  assert.equal(e.status, 200);
  return e;
}

test('the API refuses a request with no session, and an unknown host name', async () => {
  assert.equal((await req('GET', '/api/v1/run')).status, 401);
  assert.equal((await req('GET', '/worlds/1/view.js')).status, 401);
  // fetch() does not let a test set the Host header, so this request uses node:http.
  const status = await new Promise(done => http.get(base + '/api/v1/meta', { headers: { Host: 'evil.example' } }, res => { res.resume(); done(res.statusCode); }));
  assert.equal(status, 421);
  assert.equal((await fetch(base + '/vendor/three.module.min.js')).status, 200);
  assert.equal((await fetch(base + '/..%2fpackage.json')).status, 404);
});

test('the first sign-in forces a new password', async () => {
  assert.equal((await req('POST', '/api/v1/login', { username: 'tester', password: 'nope' })).status, 401);
  const r = await req('POST', '/api/v1/login', { username: 'tester', password: 'tester' });
  assert.equal(r.status, 200);
  assert.equal(r.user.mustChange, true);
  assert.match(r.headers.get('set-cookie'), /^a3d_sid=.*HttpOnly; SameSite=Strict/);
  csrf = r.csrf;
  const blocked = await req('GET', '/api/v1/run');
  assert.equal(blocked.status, 403);
  assert.equal(blocked.code, 'password_change_required');
  assert.equal((await req('POST', '/api/v1/password', { current: 'tester', next: 'tester99', again: 'tester99' })).status, 400);
  assert.equal((await req('POST', '/api/v1/password', { current: 'wrong', next: PW, again: PW })).status, 400);
  const ok = await req('POST', '/api/v1/password', { current: 'tester', next: PW, again: PW });
  assert.equal(ok.status, 200);
  assert.equal(ok.user.mustChange, false);
  csrf = ok.csrf;
  assert.equal((await req('GET', '/api/v1/run')).status, 200);
});

test('a request that changes data needs the CSRF token and the same origin', async () => {
  assert.equal((await req('POST', '/api/v1/runs', {}, { csrf: 'wrong' })).status, 403);
  assert.equal((await req('POST', '/api/v1/runs', {}, { headers: { Origin: 'http://evil.example' } })).status, 403);
});

test('the world files reach a signed-in browser, and only the public ones', async () => {
  const get = p => fetch(base + p, { headers: { Cookie: cookie } });
  assert.equal((await get('/worlds/1/view.js')).status, 200);
  assert.equal((await get('/worlds/1/core.js')).status, 200);
  assert.equal((await get('/worlds/1/notes.json')).status, 200);
  assert.equal((await get('/worlds/1/..%2f..%2fpackage.json')).status, 404);
  // A world number that is not installed. World 9 exists since change 10.
  assert.equal((await get('/worlds/9999/view.js')).status, 404);
  // The rules for the keys of the shell are a module of their own. The page loads it before the sign-in, as shell.js.
  const keys = await fetch(base + '/keys.js');
  assert.equal(keys.status, 200);
  assert.match(keys.headers.get('content-type'), /javascript/);
  assert.match(await keys.text(), /export function shortcut/);
  const w = await req('GET', '/api/v1/world');
  assert.equal(w.active.world, newest);
  assert.ok(w.notes.features.length && w.evolution.includes('evolution record'));
});

test('a run starts in the active world and ends one time; the end opens one draft', async () => {
  await req('PUT', '/api/v1/admin/options', { autoImplement: false });
  const first = await req('GET', '/api/v1/run');
  assert.equal(first.run, null);
  const s = await req('POST', '/api/v1/runs');
  assert.equal(s.run.world, newest);
  assert.equal(s.run.number, 1);
  assert.equal(s.run.status, 'active');
  assert.equal((await req('POST', '/api/v1/runs/999/end', { reason: 'exit' })).status, 404);
  const e = await req('POST', `/api/v1/runs/${s.run.id}/end`, { reason: 'exit', seconds: 4.25, metres: NaN });
  assert.equal(e.run.status, 'over');
  assert.deepEqual(e.run.summary, { seconds: 4.25, metres: 0 });
  assert.equal(e.change.state, 'draft');
  assert.deepEqual(e.change.askable.map(a => a.id), ['fake', 'silent']);
  assert.equal((await req('POST', `/api/v1/runs/${s.run.id}/end`, { reason: 'exit' })).status, 409);
  const again = await req('GET', '/api/v1/run');
  assert.equal(again.change.id, e.change.id);
  assert.equal(again.runs, 1);
});

test('a new run closes a draft that is not in the queue, and abandons a run that did not end', async () => {
  const before = (await req('GET', '/api/v1/run')).change;
  const s = await req('POST', '/api/v1/runs');
  assert.equal((await change(before.id)).state, 'waived');
  await req('POST', '/api/v1/runs');
  assert.equal(app.runs.get(s.run.id).status, 'abandoned');
});

test('a proposal goes into the queue; a short text does not', async () => {
  const e = await run();
  const id = e.change.id;
  assert.equal((await req('POST', `/api/v1/changes/${id}/propose`, { text: 'short' })).status, 409);
  assert.equal((await req('POST', `/api/v1/changes/${id}/propose`, { text: 'x'.repeat(6100) })).status, 409);
  const r = await req('POST', `/api/v1/changes/${id}/propose`, { text: '  Put a wooden chest\n in the north-east corner.  ' });
  assert.equal(r.status, 200);
  assert.equal(r.change.state, 'queued');
  assert.equal(r.change.text, 'Put a wooden chest\nin the north-east corner.'); // the text keeps its lines
  // The option is off, so no job started.
  assert.equal(r.change.lined, false);
  assert.equal(fs.existsSync(jobsFile), false);
  assert.equal((await req('POST', `/api/v1/changes/${id}/propose`, { text: 'A second text for the same run.' })).status, 409);
  assert.equal((await req('POST', `/api/v1/changes/${id}/waive`)).status, 200);
  assert.equal((await change(id)).state, 'waived');
});

test('the advisors give suggestions; an answer with no proposal is a failure, not a suggestion', async () => {
  const e = await run();
  const id = e.change.id;
  assert.equal((await req('POST', `/api/v1/changes/${id}/suggest`, { agents: [] })).status, 409);
  assert.equal((await req('POST', `/api/v1/changes/${id}/suggest`, { agents: ['nobody'] })).status, 409);
  fs.writeFileSync(replyFile, 'Here is my idea:\n```json\n{"proposal": "Hang a brass bell from the ceiling. The key E rings it.", "kind": "addition", "reason": "The room gets a first object."}\n```');
  assert.equal((await req('POST', `/api/v1/changes/${id}/suggest`, { agents: ['fake', 'silent'], guide: 'Something that makes a sound.' })).status, 200);
  assert.equal((await req('POST', `/api/v1/changes/${id}/suggest`, { agents: ['fake'] })).status, 409); // a round runs
  const a = await until(async () => { const x = await change(id); return !x.asking && x.suggestions && x.suggestions.items.length === 2 ? x : null; });
  const good = a.suggestions.items.find(i => i.agent === 'fake'), bad = a.suggestions.items.find(i => i.agent === 'silent');
  assert.equal(good.text, 'Hang a brass bell from the ceiling. The key E rings it.');
  assert.equal(good.kind, 'addition');
  assert.equal(bad.text, '');
  assert.ok(bad.error);
  // The advisor read the world, the guiding text and the fixed point about the entrance.
  const prompt = fs.readFileSync(promptFile, 'utf8');
  assert.match(prompt, /THE WORLD NOW \(world \d+/);
  assert.match(prompt, /W1: /);
  assert.match(prompt, /Something that makes a sound\./);
  assert.match(prompt, /The entrance must stay/);
  // The advisor also gets the digest of the wiki, with no markdown link in it.
  assert.match(prompt, /Background from the wiki of the project/);
  assert.match(prompt, /The canon in six lines/);
  assert.doesNotMatch(prompt, /\]\(\//);
  // The user cannot use a failed suggestion. The text of a used suggestion comes from the server.
  assert.equal((await req('POST', `/api/v1/changes/${id}/use`, { index: a.suggestions.items.indexOf(bad) })).status, 409);
  const u = await req('POST', `/api/v1/changes/${id}/use`, { index: a.suggestions.items.indexOf(good) });
  assert.equal(u.change.state, 'queued');
  assert.equal(u.change.text, good.text);
  assert.equal(u.change.from.name, 'Fake');
  assert.equal(u.change.suggestions, null);
});

test('an advisor that is off cannot be asked', async () => {
  const off = await req('PUT', '/api/v1/admin/options', { advisors: { silent: false } });
  assert.deepEqual(off.options.advisorsOff, ['silent']);
  assert.equal((await req('PUT', '/api/v1/admin/options', { advisors: { nobody: false } })).status, 400);
  const e = await run();
  assert.deepEqual(e.change.askable.map(a => a.id), ['fake']);
  assert.equal((await req('POST', `/api/v1/changes/${e.change.id}/suggest`, { agents: ['silent'] })).status, 409);
  await req('POST', `/api/v1/changes/${e.change.id}/waive`);
});

test('the implementor builds a queued change; with no new world, the active world must still pass the gate', async () => {
  const queued = (await req('GET', '/api/v1/changes')).changes.find(a => a.state === 'queued');
  assert.equal((await req('POST', `/api/v1/changes/${queued.id}/implement`)).status, 200);
  assert.equal((await req('POST', `/api/v1/changes/${queued.id}/implement`)).status, 409); // it is in the line
  assert.equal((await req('POST', `/api/v1/changes/${queued.id}/waive`)).status, 409);
  const done = await until(async () => { const x = await change(queued.id); return x.state === 'done' && !x.lined ? x : null; }, 30000);
  assert.equal(done.result.world, newest);
  const job = JSON.parse(fs.readFileSync(jobsFile, 'utf8').trim().split('\n').pop());
  assert.match(job.prompt, /IMPLEMENT CHANGE/);
  assert.match(job.prompt, /Hang a brass bell from the ceiling/);
  assert.match(job.prompt, /Fake suggested this text/);
  assert.ok(job.args.includes('acceptEdits') && !job.args.some(a => /dangerously|bypass/i.test(a)));
  const chat = await req('GET', '/api/v1/chat');
  assert.ok(chat.messages.some(m => m.role === 'agent' && m.text === 'Done. No file changed.'));
  assert.equal(fs.existsSync(path.join(dir, 'job.lock')), false);
});

test('a running job can ask an advisor through the server; no other caller can', async () => {
  // With no job, no token is valid.
  const none = await fetch(base + '/api/v1/job/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 'x'.repeat(48), agent: 'fake', prompt: 'Write one line for the journal.' }) });
  assert.equal(none.status, 403);
  const jobAsk = async who => {
    fs.writeFileSync(askFile, who);
    fs.rmSync(askOut, { force: true });
    await req('POST', '/api/v1/chat', { text: 'Ask an advisor for one line.', write: true });
    await until(async () => fs.existsSync(askOut) && !(await req('GET', '/api/v1/chat')).status.busy, 30000);
    return JSON.parse(fs.readFileSync(askOut, 'utf8'));
  };
  fs.writeFileSync(replyFile, 'The lamp is low, and the door is not a door.');
  const [good, wrong] = await jobAsk('fake');
  assert.deepEqual(good, { code: 0, out: 'The lamp is low, and the door is not a door.', err: '' });
  assert.match(fs.readFileSync(promptFile, 'utf8'), /Write one line for the journal/);
  assert.equal(wrong.code, 1);
  assert.match(wrong.err, /No job runs with this token/);
  // An advisor that is off, and a name that is not an advisor, give no text.
  assert.equal((await req('PUT', '/api/v1/admin/options', { advisors: { fake: false } })).status, 200);
  assert.match((await jobAsk('fake'))[0].err, /not known, or it is off/);
  assert.equal((await req('PUT', '/api/v1/admin/options', { advisors: { fake: true } })).status, 200);
  assert.match((await jobAsk('nobody'))[0].err, /not known, or it is off/);
  fs.rmSync(askFile, { force: true });
  const jobs = fs.readFileSync(jobsFile, 'utf8').trim().split('\n').map(l => JSON.parse(l));
  assert.ok(jobs.every(j => j.token));
});

test('a failed build keeps the change; an administrator can try again or mark it as done', async () => {
  const e = await run();
  const id = e.change.id;
  await req('PUT', '/api/v1/admin/options', { autoImplement: true });
  fs.writeFileSync(failFile, '1');
  // With the option on, the proposal of an administrator starts the build.
  const r = await req('POST', `/api/v1/changes/${id}/propose`, { text: 'Paint the north wall with a large red sun.' });
  assert.equal(r.change.lined, true);
  const failed = await until(async () => { const x = await change(id); return x.state === 'failed' && !x.lined ? x : null; }, 30000);
  assert.match(failed.notes[failed.notes.length - 1], /did not finish/);
  await req('PUT', '/api/v1/admin/options', { autoImplement: false });
  fs.rmSync(failFile);
  assert.equal((await req('POST', `/api/v1/changes/${id}/resolve`, { note: 'Made by hand.' })).status, 200);
  const done = await change(id);
  assert.equal(done.state, 'done');
  assert.equal(done.result.summary, 'Made by hand.');
});

test('a user who is not an administrator can queue a change but cannot build it or see the chat', async () => {
  assert.equal((await req('POST', '/api/v1/admin/users', { username: 'x' })).status, 400);
  assert.equal((await req('POST', '/api/v1/admin/users', { username: 'guest' })).status, 200);
  assert.equal((await req('POST', '/api/v1/admin/users', { username: 'guest' })).status, 400);
  const adminCookie = cookie, adminCsrf = csrf;
  const l = await req('POST', '/api/v1/login', { username: 'guest', password: 'guest' });
  csrf = l.csrf;
  assert.equal(l.user.mustChange, true);
  csrf = (await req('POST', '/api/v1/password', { current: 'guest', next: PW, again: PW })).csrf;
  assert.equal((await req('GET', '/api/v1/chat')).status, 403);
  assert.equal((await req('GET', '/api/v1/admin')).status, 403);
  assert.equal((await req('GET', '/api/v1/me')).user.prefs.crosshair, true); // the crosshair is on until the user turns it off
  await req('PUT', '/api/v1/prefs', { invertY: true, sound: 'no', crosshair: false });
  assert.deepEqual((await req('GET', '/api/v1/me')).user.prefs, { sound: true, invertY: true, crosshair: false });
  const e = await run();
  assert.equal(e.run.number, 1);
  const q = await req('POST', `/api/v1/changes/${e.change.id}/propose`, { text: 'Add a window to the east wall.' });
  assert.equal(q.change.state, 'queued');
  assert.equal(q.change.user, 'guest');
  assert.equal((await req('POST', `/api/v1/changes/${e.change.id}/implement`)).status, 403);
  // The top bar of a user shows the active world. The user can read the list of worlds, but cannot activate a world.
  const b = await req('GET', '/api/v1/bootstrap');
  assert.equal(b.worlds[b.worlds.length - 1].world, newest);
  assert.ok(b.worlds.every(w => w.title && w.version && w.change));
  assert.equal((await req('POST', '/api/v1/admin/worlds/1/activate')).status, 403);
  // A user cannot act on the change of another user.
  const other = (await req('GET', '/api/v1/changes')).changes.find(a => a.user === 'tester');
  assert.equal((await req('POST', `/api/v1/changes/${other.id}/waive`)).status, 404);
  cookie = adminCookie; csrf = adminCsrf;
  assert.equal((await req('POST', `/api/v1/changes/${e.change.id}/waive`)).status, 200); // an administrator can remove it
});

test('an API key lists the changes and cannot manage keys', async () => {
  const k = await req('POST', '/api/v1/admin/keys', { name: 'test tool' });
  assert.match(k.key, /^a3k_/);
  const auth = { Authorization: `Bearer ${k.key}` };
  const r = await fetch(base + '/api/v1/changes', { headers: auth });
  assert.equal(r.status, 200);
  assert.ok((await r.json()).changes.length);
  assert.equal((await fetch(base + '/api/v1/admin/keys', { headers: auth })).status, 403);
  assert.equal((await fetch(base + '/api/v1/changes', { headers: { Authorization: 'Bearer a3k_wrong' } })).status, 401);
});

test('the input record of a run arrives in parts, and an administrator reads it with an API key', async () => {
  const { Recorder, joinParts } = await import('../public/telemetry.js');
  const rec = new Recorder(1500);
  for (let i = 0; i < 300; i++) rec.step({ f: i < 100 ? 1 : 0, dyaw: i % 3 ? 0.0023 * i : 0, use: i === 150, aspect: 1.5 }, 1 / 60 + i * 1e-9, i === 150 ? [{ t: 'open', id: 'journal' }] : []);
  const parts = rec.cut(false);
  assert.ok(parts.length >= 3);
  rec.step({ f: 1, use: true }, 0.02, [{ t: 'over', reason: 'exit' }]);
  const last = rec.cut(true)[0];
  const s = await req('POST', '/api/v1/runs');
  const id = s.run.id, send = (p, opts) => req('POST', `/api/v1/runs/${id}/telemetry`, p, opts);
  // The parts join in the order of their sequence numbers. A repeated part with the same data is not an error.
  assert.equal((await send(parts[0])).status, 200);
  const again = await send(parts[0]);
  assert.equal(again.status, 200);
  assert.equal(again.duplicate, true);
  assert.equal((await send({ ...parts[0], part: { ...parts[0].part, steps: 1, dt: [0.1], in: {}, ev: [] } })).status, 409);
  // A lost part: the server expects the part 1.
  const gap = await send(parts[2]);
  assert.equal(gap.status, 409);
  assert.equal(gap.expected, 1);
  assert.match(gap.error, /expects the part 1/);
  // A part that is not valid, and a sequence number that is not valid.
  assert.equal((await send({ seq: 1, part: { v: 1, first: 0, steps: 2, dt: [1], in: {}, ev: [] } })).status, 400);
  assert.equal((await send({ seq: -1, part: parts[1].part })).status, 400);
  for (const p of parts.slice(1)) assert.equal((await send(p)).status, 200);
  // The run ends. The last part can arrive after the end.
  assert.equal((await req('POST', `/api/v1/runs/${id}/end`, { reason: 'exit', seconds: 5.02, metres: 1.6 })).status, 200);
  const fin = await send(last);
  assert.equal(fin.status, 200);
  assert.equal(fin.state, 'complete');
  assert.equal(fin.steps, 301);
  assert.equal((await send({ seq: parts.length + 1, final: true, part: { v: 1, first: 301, steps: 0, dt: [], in: {}, ev: [] } })).status, 409);

  // An administrator reads the list and the record with an API key. The record joins to the same steps.
  const k = await req('POST', '/api/v1/admin/keys', { name: 'replay' });
  const key = { Authorization: `Bearer ${k.key}` };
  const list = await (await fetch(base + '/api/v1/admin/runs?limit=5', { headers: key })).json();
  const row = list.runs.find(r => r.id === id);
  assert.equal(row.user, 'tester');
  assert.deepEqual([row.record.state, row.record.steps, row.record.parts, row.record.format], ['complete', 301, parts.length + 1, 1]);
  assert.equal(row.record.version, app.worlds.list().find(w => w.world === row.world).version);
  assert.ok(list.runs.some(r => r.record === null), 'a run with no record has the flag null');
  const one = await (await fetch(base + `/api/v1/admin/runs/${id}`, { headers: key })).json();
  assert.equal(one.seed, s.run.seed);
  assert.deepEqual(one.summary, { seconds: 5.02, metres: 1.6 });
  const joined = joinParts(one.record.data);
  assert.equal(joined.steps, 301);
  assert.deepEqual(joined.inputs[150], { f: 0, dyaw: 0, use: true, aspect: 1.5 });
  assert.equal(joined.inputs[151].dyaw, 0.0023 * 151);
  assert.equal(joined.dt[299], 1 / 60 + 299 * 1e-9);
  assert.deepEqual(joined.events, [[150, { t: 'open', id: 'journal' }], [300, { t: 'over', reason: 'exit' }]]);
  assert.equal((await fetch(base + '/api/v1/admin/runs/999999', { headers: key })).status, 404);
  assert.equal((await fetch(base + '/api/v1/admin/runs')).status, 401);

  // After the grace time, the record of an ended run is closed. An abandoned run takes no part.
  const late = (await req('POST', '/api/v1/runs')).run;
  const p0 = { seq: 0, part: { v: 1, first: 0, steps: 1, dt: [0.02], in: { f: [1] }, ev: [] } };
  assert.equal((await req('POST', `/api/v1/runs/${late.id}/end`, { reason: 'exit', seconds: 1, metres: 0 })).status, 200);
  app.db.prepare('UPDATE runs SET ended_at = ? WHERE id = ?').run(Date.now() - 10 * 60e3, late.id);
  assert.match((await req('POST', `/api/v1/runs/${late.id}/telemetry`, p0)).error, /Its record is closed/);
  const left = (await req('POST', '/api/v1/runs')).run;
  await req('POST', '/api/v1/runs');
  assert.equal((await req('POST', `/api/v1/runs/${left.id}/telemetry`, p0)).status, 409);

  // The size limit: a part over the limit gets a clear answer, and the record takes no more parts.
  const big = (await req('POST', '/api/v1/runs')).run;
  app.telemetry.cap = 3000;
  try {
    const r2 = new Recorder(1400);
    for (let i = 0; i < 200; i++) r2.step({ dyaw: 0.001 + i * 1e-9 }, 0.0167 + i * 1e-9, []);
    const ps = r2.cut(false);
    let res, n = 0;
    for (const p of ps) { res = await req('POST', `/api/v1/runs/${big.id}/telemetry`, p); if (res.status !== 200) break; n++; }
    assert.ok(n >= 1 && n < ps.length);
    assert.equal(res.status, 413);
    assert.match(res.error, /reached the limit of .* MB/);
    assert.equal((await req('POST', `/api/v1/runs/${big.id}/telemetry`, ps[n])).status, 413);
    assert.equal(app.telemetry.get(big.id).record.state, 'capped');
  } finally { app.telemetry.cap = 4 * 1024 * 1024; }

  // Another user cannot add a part to the run, and cannot read a record, also not an own one.
  const adminCookie = cookie, adminCsrf = csrf;
  const l = await req('POST', '/api/v1/login', { username: 'guest', password: PW });
  assert.equal(l.status, 200);
  csrf = l.csrf;
  try {
    assert.equal((await req('POST', `/api/v1/runs/${big.id}/telemetry`, { seq: 0, part: p0.part })).status, 404);
    const mine = (await req('POST', '/api/v1/runs')).run;
    assert.equal((await req('POST', `/api/v1/runs/${mine.id}/telemetry`, p0)).status, 200);
    assert.equal((await req('GET', '/api/v1/admin/runs')).status, 403);
    assert.equal((await req('GET', `/api/v1/admin/runs/${mine.id}`)).status, 403);
  } finally { cookie = adminCookie; csrf = adminCsrf; }
});

test('an administrator restarts the server in the browser, when a supervisor runs it', async () => {
  const meta = await (await fetch(base + '/api/v1/meta')).json();
  assert.ok(meta.startedAt > 0 && meta.server);
  // With no supervisor, the server cannot start again by itself.
  assert.equal((await req('POST', '/api/v1/admin/restart')).status, 409);
  let calls = 0;
  app.cfg.restart = () => { calls++; };
  assert.equal((await req('GET', '/api/v1/bootstrap')).system.canRestart, true);
  const r = await req('POST', '/api/v1/admin/restart');
  assert.equal(r.status, 200);
  assert.equal(r.system.startedAt, meta.startedAt);
  await until(() => calls === 1);
  delete app.cfg.restart;
});

test('the gate refuses a world that is not installed', async () => {
  const r = await req('POST', '/api/v1/admin/worlds/99/activate');
  assert.equal(r.status, 409);
  const ok = await req('POST', '/api/v1/admin/worlds/1/activate');
  assert.equal(ok.status, 200);
  assert.equal(ok.gate.report.walk.solver, 'path search');
});

test('an orchestrator with an API key talks to named implementor sessions', async () => {
  const k = await req('POST', '/api/v1/admin/keys', { name: 'orchestrator' });
  const auth = { Authorization: `Bearer ${k.key}`, 'Content-Type': 'application/json' };
  const api = async (method, p, body) => { const r = await fetch(base + p, { method, headers: auth, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }); return { ...(await r.json()), status: r.status }; };
  const lastJob = () => JSON.parse(fs.readFileSync(jobsFile, 'utf8').trim().split('\n').pop());
  const wait = id => until(async () => { const j = (await api('GET', `/api/v1/jobs/${id}`)).job; return j.state === 'done' ? j : null; });
  // The register has the main session of the user, with a fixed name.
  const list = await api('GET', '/api/v1/agent-sessions');
  assert.equal(list.status, 200);
  assert.deepEqual(list.sessions.map(s => [s.name, s.main, s.claudeName]), [['implementor-tester', true, 'a3d-implementor-tester']]);
  // A new session gets the name of the main session and the label.
  const made = await api('POST', '/api/v1/agent-sessions', { label: 'Sound fix!' });
  assert.equal(made.session.name, 'implementor-tester-sound-fix');
  assert.equal(made.session.claudeSession, null);
  assert.equal((await api('POST', '/api/v1/agent-sessions', { label: 'sound fix' })).status, 400);
  assert.equal((await api('POST', '/api/v1/agent-sessions', { label: '!!' })).status, 400);
  // A message to the new session starts a new conversation of Claude Code with the name of the session.
  const one = '/api/v1/agent-sessions/implementor-tester-sound-fix';
  const a = await api('POST', `${one}/messages`, { text: 'Read the sound code.' });
  assert.equal(a.status, 200);
  assert.equal((await wait(a.job)).text, 'Done. No file changed.');
  let j = lastJob();
  assert.ok(!j.args.includes('--resume'));
  assert.equal(j.args[j.args.indexOf('--name') + 1], 'a3d-implementor-tester-sound-fix');
  assert.equal(j.args[j.args.indexOf('--tools') + 1], 'Read');
  assert.match(j.prompt, /^\[This message comes from an orchestrator session.*API key "orchestrator".*tester\.\]\n\nRead the sound code\.$/s);
  // The second message continues the same conversation, and it can permit file changes.
  const b = await api('POST', `${one}/messages`, { text: 'Now change it.', write: true });
  await wait(b.job);
  j = lastJob();
  assert.equal(j.args[j.args.indexOf('--resume') + 1], 's1');
  assert.equal(j.args[j.args.indexOf('--tools') + 1], 'Read,Edit');
  // The messages are in the log of the session, and not in the Chat tab.
  const log = await api('GET', `${one}?limit=10`);
  assert.deepEqual(log.messages.map(m => [m.role, m.text]), [['user', 'Read the sound code.'], ['agent', 'Done. No file changed.'], ['user', 'Now change it.'], ['agent', 'Done. No file changed.']]);
  assert.equal(log.messages[0].meta.via, 'orchestrator');
  assert.equal(log.session.claudeSession, 's1');
  assert.equal(log.session.jobs, 2);
  const chatText = () => req('GET', '/api/v1/chat').then(r => r.messages.map(m => m.text));
  assert.ok(!(await chatText()).includes('Read the sound code.'));
  // A message to the main session shows in the Chat tab, with the name of the key.
  const c = await api('POST', '/api/v1/agent-sessions/implementor-tester/messages', { text: 'A word from the orchestrator.' });
  await wait(c.job);
  const shown = (await req('GET', '/api/v1/chat')).messages.find(m => m.text === 'A word from the orchestrator.');
  assert.equal(shown.meta.via, 'orchestrator');
  // A new conversation, a removal, and the limits.
  assert.equal((await api('POST', `${one}/reset`)).ok, true);
  const d = await api('POST', `${one}/messages`, { text: 'A new start.' });
  await wait(d.job);
  assert.ok(!lastJob().args.includes('--resume'));
  assert.equal((await api('POST', '/api/v1/agent-sessions/unknown/messages', { text: 'x' })).status, 404);
  assert.equal((await api('POST', `${one}/messages`, { text: ' ' })).status, 400);
  assert.equal((await api('DELETE', '/api/v1/agent-sessions/implementor-tester')).status, 400);
  assert.equal((await api('DELETE', one)).ok, true);
  { const g = await api("GET", one); assert.equal(g.status, 404, JSON.stringify(g).slice(0, 300)); }
  assert.equal((await api('GET', '/api/v1/jobs/999999')).status, 404);
  assert.equal((await fetch(base + '/api/v1/agent-sessions')).status, 401);
});

test('each world has a short change text from the version history; a bad document gives no text and no error', async () => {
  const md = ['# Record', '## Version history', '', '| Version | World | Server | Date | Content |', '|---|---|---|---|---|',
    '| 0.1.0 | 1 | 1.0.0 | d | The first room. |', '| 0.2.0 | 2 | 1.0.0 | d | Issue 7: each `door` asks first. |', '| 0.2.1 | 2 | 1.0.0 | d | T1: a later fix. |',
    '| 0.3.0 | 3 | 1.0.0 | d | Change 3: ' + 'A long sentence about the room. '.repeat(20) + '|', '', '## Next', '| 0.9.0 | 9 | x | d | Not in the table. |'].join('\n');
  const m = historyChanges(md);
  assert.equal(m.get(1), 'The first room.');
  assert.equal(m.get(2), 'Each door asks first.'); // the first row of a world, with no name of the request
  assert.ok(m.get(3).length <= 300 && m.get(3).endsWith('room.'));
  assert.equal(m.has(9), false);
  for (const bad of [undefined, null, 42, {}, '', '## Version history', '## Version history\n| x |\n| y |', '| 1 | 2 |']) assert.equal(historyChanges(bad).size, 0);
  assert.equal(shorten('word '.repeat(100)).slice(-1), '…');
  assert.ok(shorten('word '.repeat(100)).length <= 300);
  // The server reads docs/EVOLUTION.md. An administrator gets the same list.
  const b = await req('GET', '/api/v1/bootstrap');
  assert.match(b.worlds.find(w => w.world === 1).change, /^The first room/);
  assert.ok(b.worlds.every(w => w.change && w.change.length <= 300));
});

test('the event stream gives each state of a job, and "tools/session.js watch" prints it', async () => {
  const { spawn } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const k = await req('POST', '/api/v1/admin/keys', { name: 'watcher' });
  const auth = { Authorization: `Bearer ${k.key}`, 'Content-Type': 'application/json' };
  const api = async (method, p, body) => { const r = await fetch(base + p, { method, headers: auth, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }); return { ...(await r.json()), status: r.status }; };
  // The stream needs a sign-in or a key.
  assert.equal((await fetch(base + '/api/v1/events')).status, 401);
  // The tool reads the stream with the key. It ends after one job with "--once".
  const tool = fileURLToPath(new URL('../tools/session.js', import.meta.url));
  const watch = (...args) => {
    const child = spawn(process.execPath, [tool, 'watch', ...args], { env: { ...process.env, A3D_API_KEY: k.key, A3D_URL: base }, stdio: ['ignore', 'pipe', 'pipe'] });
    const w = { out: '', child };
    child.stdout.on('data', d => { w.out += d; });
    child.stderr.on('data', d => { w.out += d; });
    w.code = new Promise(ok => child.on('close', ok));
    return w;
  };
  const made = await api('POST', '/api/v1/agent-sessions', { label: 'watched' });
  const other = made.session.name;
  const all = watch('--once', '--tools'), one = watch(other, '--once'), main = watch('main', '--once');
  await until(() => [all, one, main].every(w => /Connected to .*No job runs now\./.test(w.out)));
  assert.doesNotMatch(all.out, new RegExp(k.key));
  // A job of the main session: the watch of all sessions and the watch of the main session end with code 0. The watch of the other session waits.
  const a = await api('POST', '/api/v1/agent-sessions/implementor-tester/messages', { text: 'Say a word.' });
  assert.equal(await all.code, 0);
  assert.equal(await main.code, 0);
  for (const state of ['queued', 'running', 'done']) assert.match(all.out, new RegExp(`Job ${a.job} \\(chat, implementor-tester\\) is ${state}\\.`));
  assert.match(all.out, /Done\. No file changed\./);
  assert.doesNotMatch(one.out, /Job /);
  // A job of the other session that fails: its watch ends with code 2 and shows the state.
  fs.writeFileSync(failFile, '1');
  try {
    const b = await api('POST', `/api/v1/agent-sessions/${other}/messages`, { text: 'Fail now.', write: true });
    assert.equal(await one.code, 2);
    assert.match(one.out, new RegExp(`Job ${b.job} \\(chat, ${other}, with file changes\\) is failed\\. I could not do it\\.`));
  } finally { fs.rmSync(failFile, { force: true }); }
  // The first event of the stream has the state of the jobs. A wrong key gets no stream.
  const res = await fetch(base + '/api/v1/events', { headers: auth });
  const first = new TextDecoder().decode((await res.body.getReader().read()).value);
  assert.equal(JSON.parse(first.match(/^data: (.*)$/m)[1]).chat.busy, false);
  await res.body.cancel().catch(() => {});
  assert.equal((await fetch(base + '/api/v1/events', { headers: { Authorization: 'Bearer a3k_wrong' } })).status, 401);
  await api('DELETE', `/api/v1/agent-sessions/${other}`);
});

test('the event stream tells an administrator when the server needs a restart', async () => {
  const events = async headers => {
    const res = await fetch(base + '/api/v1/events', { headers });
    const reader = res.body.getReader(), text = new TextDecoder();
    let buf = '';
    const next = async type => {
      for (;;) {
        const m = buf.match(new RegExp(`event: ${type}\\ndata: (.*)\\n\\n`));
        if (m) { buf = buf.slice(m.index + m[0].length); return JSON.parse(m[1]); }
        const { value, done } = await reader.read();
        if (done) throw new Error('The stream ended.');
        buf += text.decode(value, { stream: true });
      }
    };
    return { next, close: () => reader.cancel().catch(() => {}) };
  };
  const admin = await events({ Cookie: cookie });
  try {
    // The first event has the state. The server of the tests has no supervisor.
    const hello = await admin.next('hello');
    assert.equal(hello.stale, false);
    assert.equal(hello.canRestart, false);
    // The files become newer than the process: one event. With a supervisor, the browser can offer the restart.
    app.cfg.restart = () => {};
    app.cfg.stale = () => true;
    assert.deepEqual(await admin.next('system'), { stale: true, canRestart: true });
    // A second administrator stream gets the state in its first event.
    const late = await events({ Cookie: cookie });
    try { assert.equal((await late.next('hello')).stale, true); } finally { await late.close(); }
  } finally { delete app.cfg.stale; delete app.cfg.restart; await admin.close(); }
});

test('a chat job that builds a new world gets the gate and the activation, as a job of the queue does', async () => {
  const before = (await req('GET', '/api/v1/bootstrap')).active.world;
  const list = app.worlds.list.bind(app.worlds), activate = app.worlds.activate;
  let extra = false, gateOk = true;
  const calls = [];
  // A stand-in for a new world directory and for the gate. The tests must not write in worlds/.
  app.worlds.list = () => (extra ? [...list(), { world: 9999, version: '9.9.9', title: 'A test world' }] : list());
  app.worlds.activate = async n => { calls.push(n); return gateOk ? { ok: true, gate: { ok: true, report: {} }, before } : { ok: false, error: 'The gate failed.', gate: { ok: false, error: 'The bot did not get out.' } }; };
  const chatJob = async (text, write) => {
    const n = (await req('GET', '/api/v1/chat')).messages.length;
    assert.equal((await req('POST', '/api/v1/chat', { text, write })).ok, true);
    extra = true; // the "new world" appears during the job
    await until(async () => (await req('GET', '/api/v1/chat')).status.busy === false);
    extra = false;
    return (await req('GET', '/api/v1/chat')).messages.slice(n).map(m => [m.role, m.text]);
  };
  try {
    // A job that cannot change files gets no gate.
    await chatJob('Only read.', false);
    assert.deepEqual(calls, []);
    // A job with file changes and a new world: the gate runs, and a message tells the result.
    const good = await chatJob('Build a world.', true);
    assert.deepEqual(calls, [9999]);
    assert.deepEqual(good.pop(), ['system', 'World 9999 passed the gate and is active now.']);
    // A gate that fails: the old world stays, and the message says so.
    gateOk = false;
    const bad = await chatJob('Build a bad world.', true);
    assert.deepEqual(calls, [9999, 9999]);
    assert.deepEqual(bad.pop(), ['system', `World 9999 exists, but it is not active: The gate failed. The bot did not get out. World ${before} stays active.`]);
    // A job with file changes and no new world gets no gate.
    app.worlds.list = list;
    await chatJob('Change a text.', true);
    assert.deepEqual(calls, [9999, 9999]);
  } finally { app.worlds.list = list; app.worlds.activate = activate; }
});

test('the advisor brief of the repository is not cut, and its size has three states', () => {
  // The brief of the repository: the advisors must get all of it.
  const real = briefState();
  assert.ok(real.length > 1000, 'the brief of the repository is missing');
  assert.notEqual(real.state, 'cut', `wiki/advisor-brief.md gives ${real.length} characters, and the server sends ${BRIEF_MAX}. Compact it: see "The advisor brief" in CLAUDE.md.`);
  assert.equal(real.sections.reduce((n, p) => n + p.length, 0), real.length);
  // The count is the text that an advisor gets, not the file.
  assert.equal(digest('---\ntype: Brief\n---\n\n# A\n\n| No. | Lesson | Read more |\n|---|---|---|\n| 1 | Text. | [x](/y.md) |\n\nSee [the lore](/lore/x.md).\n'), '# A\n\n| No. | Lesson | Read more |\n\n| 1 | Text. |\nSee the lore.');
  const file = path.join(dir, 'brief-size.md');
  const write = n => { fs.writeFileSync(file, '# A\n\n' + 'x'.repeat(n - 5)); fs.utimesSync(file, new Date(), new Date(Date.now() + n)); return briefState(file); };
  assert.deepEqual([write(BRIEF_HIGH).state, write(BRIEF_HIGH + 1).state, write(BRIEF_MAX).state, write(BRIEF_MAX + 1).state], ['ok', 'large', 'large', 'cut']);
  assert.equal(write(BRIEF_MAX + 1).length, BRIEF_MAX + 1);
  assert.ok(BRIEF_TARGET < BRIEF_HIGH && BRIEF_HIGH < BRIEF_MAX);
  assert.equal(briefState(path.join(dir, 'no-such-file.md')).length, 0);
});

test('an administrator starts a compaction of the brief; the server starts one after a job when the brief is large', async () => {
  const jobs = () => fs.readFileSync(jobsFile, 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const idle = () => until(async () => { const s = (await req('GET', '/api/v1/chat')).status; return !s.busy && !s.queued; }, 30000);
  const state = async () => (await req('GET', '/api/v1/admin')).brief;
  await idle();
  assert.equal((await state()).state, 'ok');
  assert.equal((await req('GET', '/api/v1/admin')).options.autoBrief, true);
  // By hand: the job has the kind "brief", it can change files, and its prompt has the sizes.
  const count = jobs().length;
  const go = await req('POST', '/api/v1/admin/brief/compact');
  assert.equal(go.status, 200);
  assert.equal(go.brief.job, go.job);
  assert.equal((await req('POST', '/api/v1/admin/brief/compact')).status, 409); // one at a time
  await idle();
  await until(async () => !(await state()).job);
  assert.equal(jobs().length, count + 1);
  const job = jobs().pop();
  assert.match(job.prompt, /^COMPACT THE ADVISOR BRIEF/);
  assert.match(job.prompt, new RegExp(`Make the brief ${BRIEF_TARGET} characters or shorter`));
  assert.ok(job.args.includes('acceptEdits'));
  assert.equal((await req('GET', `/api/v1/jobs/${go.job}`)).job.kind, 'brief');
  const said = (await req('GET', '/api/v1/chat')).messages.map(m => m.text);
  assert.ok(said.some(t => /^Compact the advisor brief: \d+ characters now/.test(t)));
  assert.ok(said.some(t => /^The advisor brief has \d+ characters now\. It had \d+\.$/.test(t)));
  // A chat job that cannot change files starts no compaction, also with a large brief.
  fs.writeFileSync(briefFile, '# The game\n\n' + 'x'.repeat(BRIEF_HIGH)); fs.utimesSync(briefFile, new Date(), new Date(Date.now() + 5000));
  assert.equal((await state()).state, 'large');
  await req('POST', '/api/v1/chat', { text: 'A question.' });
  await idle();
  assert.equal(jobs().length, count + 2);
  // The option is off: a job that can change files starts no compaction.
  assert.equal((await req('PUT', '/api/v1/admin/options', { autoBrief: false })).options.autoBrief, false);
  await req('POST', '/api/v1/chat', { text: 'Change a text.', write: true });
  await idle();
  assert.equal(jobs().length, count + 3);
  // The option is on: the compaction goes into the line behind the job, and the Chat tab says who started it.
  await req('PUT', '/api/v1/admin/options', { autoBrief: true });
  await req('POST', '/api/v1/chat', { text: 'Change a text again.', write: true });
  await until(async () => jobs().length === count + 5, 30000);
  assert.match(jobs().pop().prompt, /^COMPACT THE ADVISOR BRIEF/);
  await idle();
  await until(async () => !(await state()).job);
  const after = (await req('GET', '/api/v1/chat')).messages.map(m => m.text);
  assert.ok(after.some(t => /The server started this, because the brief is large\./.test(t)));
  // The stand-in implementor changed no file, and the message says that the aim was not reached. No second compaction starts by itself.
  assert.ok(after.some(t => new RegExp(`The aim was ${BRIEF_TARGET} or fewer\\.$`).test(t)));
  await req('POST', '/api/v1/chat', { text: 'Change one more text.', write: true });
  await idle();
  assert.equal(jobs().length, count + 6);
  fs.writeFileSync(briefFile, '# The game\n\n- Short again.\n'); fs.utimesSync(briefFile, new Date(), new Date(Date.now() + 9000));
});

test('the server reads only the four network variables from the file .env', () => {
  const file = path.join(dir, 'env-test');
  fs.writeFileSync(file, 'A3D_API_KEY=a3d_secret\nA3D_HOST=0.0.0.0\nexport A3D_PORT = "8801"\n# A3D_SECURE_COOKIE=1\nA3D_ALLOWED_HOSTS=\'game.example\'\nA3D_DATA=/tmp/x\nPATH=/bin\n');
  assert.deepEqual(localEnv(file), { A3D_HOST: '0.0.0.0', A3D_PORT: '8801', A3D_ALLOWED_HOSTS: 'game.example' });
  assert.deepEqual(localEnv(path.join(dir, 'no-such-env')), {});
});
