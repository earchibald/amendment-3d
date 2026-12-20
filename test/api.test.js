import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { createApp } from '../server/index.js';
import { historyChanges, shorten } from '../server/worlds.js';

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
const app = await createApp({
  dataDir: path.join(dir, 'data'), port: 0, firstUser: 'tester', lockFile: path.join(dir, 'job.lock'), // the tests must not touch the lock of the repository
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
