// The autonomous improvement (server/loop.js): the ideas, the review with no names, the consensus, the build, the record,
// the pause, the stop and the feedback of an administrator.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/index.js';
import { tally, ranking } from '../server/loop.js';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'amendment-3d-loop-'));
// A stand-in advisor. Its control file gives its idea and the words that it likes in an idea. It writes each prompt to a file.
// As a reviewer, it finds the ideas in the prompt and ranks them by the first word of its list that an idea holds.
const fake = path.join(dir, 'fake-advisor.js');
fs.writeFileSync(fake, `let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{
  const fs=require('fs'),id=process.argv[2],dir=${JSON.stringify(dir)};
  const ctl=JSON.parse(fs.readFileSync(dir+'/ctl-'+id+'.json','utf8'));
  const review=/You are a reviewer now/.test(s);
  fs.appendFileSync(dir+'/prompts-'+id+'.txt',JSON.stringify({review,prompt:s})+'\\n');
  setTimeout(()=>{
    if(!review){ if(ctl.idea) console.log(JSON.stringify({proposal:ctl.idea,kind:'addition',reason:'A reason of '+id+'.'})); return; }
    if(ctl.noReview) return;
    const ideas=[...s.matchAll(/IDEA ([A-H])[^\\n]*:\\n"""\\n([\\s\\S]*?)\\n"""/g)].map(m=>({label:m[1],text:m[2]}));
    const score=t=>{const i=ctl.prefer.findIndex(w=>t.includes(w));return i<0?99:i;};
    ideas.sort((a,b)=>score(a.text)-score(b.text));
    console.log(JSON.stringify({ranking:ideas.map(i=>i.label),comments:Object.fromEntries(ideas.map(i=>[i.label,'Comment of '+id+' on the idea with '+i.text.split(' ')[1]+'.'])),reason:'The reason of '+id+'.'}));
  }, ctl.ms||30);
})`);
// A stand-in implementor: it changes no file.
const imp = path.join(dir, 'fake-claude.js'), jobsFile = path.join(dir, 'jobs.txt'), failFile = path.join(dir, 'fail');
fs.writeFileSync(imp, `#!/usr/bin/env node
const fs = require('fs');
if (process.argv.includes('--help')) { console.log('--strict-mcp-config'); process.exit(0); }
let s = '';
process.stdin.on('data', d => s += d).on('end', () => {
  fs.appendFileSync(${JSON.stringify(jobsFile)}, JSON.stringify({ prompt: s }) + '\\n');
  const bad = fs.existsSync(${JSON.stringify(failFile)});
  console.log(JSON.stringify({ type: 'system', subtype: 'init', session_id: 's1' }));
  console.log(JSON.stringify({ type: 'result', is_error: bad, result: bad ? 'I could not do it.' : 'Done. No file changed.', session_id: 's1', total_cost_usd: 0 }));
});
`, { mode: 0o755 });
const ctl = (id, o) => fs.writeFileSync(path.join(dir, `ctl-${id}.json`), JSON.stringify(o));
const prompts = id => { try { return fs.readFileSync(path.join(dir, `prompts-${id}.txt`), 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } };
const jobs = () => { try { return fs.readFileSync(jobsFile, 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } };
const IDEAS = { alpha: 'A brass bell hangs in the first room.', beta: 'A moss patch grows at the door frame.', gamma: 'A cold wind blows in the dark passage.' };
// Alpha and Beta like the moss best. Gamma likes the bell best. Thus the moss wins with 5 points, and the bell has 3.
const setUp = () => { ctl('alpha', { idea: IDEAS.alpha, prefer: ['moss', 'bell', 'wind'] }); ctl('beta', { idea: IDEAS.beta, prefer: ['moss', 'wind', 'bell'] }); ctl('gamma', { idea: IDEAS.gamma, prefer: ['bell', 'moss', 'wind'] }); };
setUp();
const agent = (name, id) => ({ label: name, name, cmd: process.execPath, args: [fake, id], prompt: 'stdin', output: 'text', roles: ['advisor'] });
const briefFile = path.join(dir, 'brief.md');
fs.writeFileSync(briefFile, '# The canon in six lines\n\n- A short brief for the tests.\n');
const app = await createApp({
  dataDir: path.join(dir, 'data'), port: 0, firstUser: 'tester', lockFile: path.join(dir, 'job.lock'), briefFile, loopGapSec: 0,
  agents: { alpha: agent('Alpha', 'alpha'), beta: agent('Beta', 'beta'), gamma: agent('Gamma', 'gamma') },
  implementor: { cmd: imp, readTools: 'Read', writeTools: 'Read,Edit', allowed: ['Read', 'Edit'], timeoutMin: 1 },
});
await new Promise(r => app.server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${app.server.address().port}`;
test.after(() => { app.server.close(); app.server.closeAllConnections(); app.db.close(); fs.rmSync(dir, { recursive: true, force: true }); });

let cookie = '', csrf = '';
async function req(method, p, body) {
  const res = await fetch(base + p, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), ...(method !== 'GET' ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : {}) }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, ...data };
}
const until = async (fn, ms = 30000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) throw new Error('The wait ended with no result.'); await new Promise(r => setTimeout(r, 30)); } };
const state = async () => (await req('GET', '/api/v1/loop')).loop;
const rest = () => until(async () => { const s = await state(); return !s.running ? s : null; });
const active = () => app.worlds.active().world;

test('the result of the rankings: points, then first places, then a draw', () => {
  const t = tally(['A', 'B', 'C'], [['B', 'A', 'C'], ['B', 'C', 'A'], ['A', 'B', 'C']]);
  assert.equal(t.winner, 'B'); assert.equal(t.tie, false);
  assert.deepEqual(t.rows.map(r => [r.label, r.points, r.firsts]), [['B', 5, 2], ['A', 3, 1], ['C', 1, 0]]);
  // Equal points: the idea with more first places wins.
  const f = tally(['A', 'B', 'C'], [['A', 'C', 'B'], ['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'B', 'A']]);
  assert.deepEqual(f.rows.map(r => [r.label, r.points, r.firsts]), [['A', 4, 2], ['B', 4, 1], ['C', 4, 1]]);
  assert.equal(f.winner, 'A'); assert.equal(f.tie, false);
  const g = tally(['A', 'B'], [['A', 'B'], ['B', 'A'], ['B']]);
  assert.deepEqual(g.rows.map(r => [r.label, r.points, r.firsts]), [['B', 2, 2], ['A', 1, 1]]);
  // All equal: a draw, and the record says so.
  const d = tally(['A', 'B', 'C'], [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']], list => list[list.length - 1]);
  assert.equal(d.tie, true); assert.equal(d.winner, 'C');
  // A ranking from an advisor is data: only the known labels count, each one time.
  assert.deepEqual(ranking(['b', 'Idea A', 'B', 'Z', 7], ['A', 'B', 'C']), ['B', 'A']);
  assert.deepEqual(ranking('A', ['A', 'B']), []);
});

test('only a signed-in administrator controls the loop', async () => {
  assert.equal((await req('GET', '/api/v1/loop')).status, 401);
  csrf = (await req('POST', '/api/v1/login', { username: 'tester', password: 'tester' })).csrf;
  csrf = (await req('POST', '/api/v1/password', { current: 'tester', next: 'Correct-horse-42!', again: 'Correct-horse-42!' })).csrf;
  const s = await state();
  assert.equal(s.on, false); assert.equal(s.current, null); assert.deepEqual(s.cycles, []); assert.deepEqual(s.advisors, ['Alpha', 'Beta', 'Gamma']);
  assert.equal((await req('POST', '/api/v1/admin/loop/pause')).status, 409);
  assert.equal((await req('POST', '/api/v1/admin/loop/stop')).status, 409);
  assert.equal((await req('GET', '/api/v1/bootstrap')).loop.on, false);
});

test('a pause takes effect between two steps, and the page gets no name of an author before the review ends', async () => {
  assert.equal((await req('POST', '/api/v1/admin/loop/start', { limit: 1 })).status, 200);
  assert.equal((await req('POST', '/api/v1/admin/loop/start', { limit: 1 })).status, 409);
  assert.equal((await req('POST', '/api/v1/admin/loop/pause')).status, 200);
  const s = await rest();
  assert.equal(s.on, true); assert.equal(s.paused, true);
  // The ideas are there, in a random order, with labels and with no names. No review and no build started.
  assert.equal(s.current.state, 'review');
  assert.deepEqual(s.current.ideas.map(i => i.label), ['A', 'B', 'C']);
  assert.deepEqual(s.current.ideas.map(i => i.text).sort(), Object.values(IDEAS).sort());
  assert.deepEqual(s.current.ideas.map(i => i.name), [null, null, null]);
  assert.equal(s.current.reviews.length, 0);
  assert.equal(jobs().length, 0);
  // No advisor saw the idea of another one, and each got its own name.
  const first = prompts('alpha');
  assert.equal(first.length, 1);
  assert.match(first[0].prompt, /You are Alpha\. This is "Amendment 3D"/);
  assert.match(first[0].prompt, /The canon in six lines/);
  assert.doesNotMatch(first[0].prompt, /Beta|Gamma/);
  assert.ok(!first[0].prompt.includes(IDEAS.beta) && !first[0].prompt.includes(IDEAS.gamma));
});

test('the reviewers rank the ideas with no names, and Claude Code builds the idea with the best rank', async () => {
  const world = active();
  assert.equal((await req('POST', '/api/v1/admin/loop/resume')).status, 200);
  const s = await until(async () => { const x = await state(); return !x.on && !x.running ? x : null; });
  assert.equal(s.reason, 'The loop made its 1 cycle.');
  assert.equal(s.made, 1); assert.equal(s.current, null);
  const cy = s.cycles[0];
  assert.equal(cy.state, 'done');
  // The review prompt has the three ideas and no name of an advisor.
  const rev = prompts('beta').filter(p => p.review);
  assert.equal(rev.length, 1);
  for (const text of Object.values(IDEAS)) assert.ok(rev[0].prompt.includes(text));
  assert.doesNotMatch(rev[0].prompt, /Alpha|Beta|Gamma|A reason of/);
  assert.match(rev[0].prompt, /One of them can be yours: judge each idea by its content only/);
  assert.equal(prompts('alpha').filter(p => p.review)[0].prompt, rev[0].prompt); // each reviewer gets the same text
  // The consensus: the moss has 5 points, the bell has 3, the wind has 1.
  const moss = cy.ideas.find(i => i.text === IDEAS.beta);
  assert.equal(cy.winner, moss.label); assert.equal(cy.tie, false);
  assert.deepEqual(cy.tally.map(t => t.points), [5, 3, 1]);
  assert.equal(cy.reviews.length, 3);
  assert.ok(cy.reviews.every(r => r.ranking.length === 3 && r.comments[moss.label].startsWith('Comment of')));
  // After the review, the record names each author.
  assert.equal(moss.name, 'Beta');
  assert.deepEqual(cy.ideas.map(i => i.name).sort(), ['Alpha', 'Beta', 'Gamma']);
  // The build: one job, with the idea and the comments of the reviewers on it. With no new world, the active world passed the gate.
  assert.equal(jobs().length, 1);
  assert.match(jobs()[0].prompt, /^IMPLEMENT IMPROVEMENT 1 of the autonomous improvement/);
  assert.ok(jobs()[0].prompt.includes(IDEAS.beta) && !jobs()[0].prompt.includes(IDEAS.alpha));
  assert.match(jobs()[0].prompt, /Comment of alpha on the idea with moss\./);
  assert.match(jobs()[0].prompt, /its source is "Improvement 1"/);
  assert.equal(cy.result.world, world);
  // The ideas that did not win stay as suggestions for the next step.
  assert.deepEqual(s.pool.map(p => [p.text, p.name, p.points]), cy.ideas.filter(i => i.label !== cy.winner).map(i => [i.text, i.name, cy.tally.find(t => t.label === i.label).points]));
  const chat = (await req('GET', '/api/v1/chat')).messages.map(m => m.text);
  assert.ok(chat.some(t => t.startsWith('Autonomous improvement, cycle 1. Build the idea of Beta:')));
});

test('feedback of an administrator goes into the next steps; the next cycle gets the ideas that did not win', async () => {
  assert.equal((await req('POST', '/api/v1/admin/loop/feedback', { text: ' ' })).status, 400);
  assert.equal((await req('POST', '/api/v1/admin/loop/feedback', { text: 'Make the world more quiet.' })).status, 200);
  const kept = await req('POST', '/api/v1/admin/loop/feedback', { text: 'No new danger.', keep: true });
  assert.deepEqual(kept.loop.feedback.map(f => [f.text, f.keep, f.by]), [['Make the world more quiet.', false, 'tester'], ['No new danger.', true, 'tester']]);
  // New ideas, so the record shows which cycle an idea is from.
  ctl('alpha', { idea: 'A bell rope hangs from the roof.', prefer: ['moss', 'bell', 'wind'] });
  ctl('beta', { idea: 'A wind chime of bone hangs at the door.', prefer: ['wind', 'moss', 'bell'] });
  ctl('gamma', { idea: '', prefer: ['wind', 'bell', 'moss'] }); // this advisor gives no idea, but it reviews
  await req('POST', '/api/v1/admin/loop/start', { limit: 1 });
  const s = await until(async () => { const x = await state(); return !x.on && !x.running ? x : null; });
  const cy = s.cycles[0];
  assert.equal(cy.id, 2); assert.equal(cy.state, 'done');
  assert.equal(cy.ideas.length, 2);
  assert.deepEqual(cy.silent, ['Gamma: The agent gave an empty answer.']);
  assert.equal(cy.ideas.find(i => i.label === cy.winner).name, 'Beta'); // two reviewers of three like the wind best
  assert.deepEqual(cy.feedback, ['Make the world more quiet.', 'No new danger.']);
  const idea = prompts('alpha').filter(p => !p.review).pop().prompt, rev = prompts('alpha').filter(p => p.review).pop().prompt, job = jobs().pop().prompt;
  for (const p of [idea, rev, job]) { assert.match(p, /The owner of the game gives this guidance/); assert.match(p, /- "Make the world more quiet\."\n- "No new danger\."/); }
  assert.match(job, /it has the weight of a wish of the administrator/);
  // The idea round reads what the loop built, and the ideas that did not win in cycle 1.
  assert.match(idea, /STEPS OF THE AUTONOMOUS IMPROVEMENT THAT ARE IN THE WORLD[^\n]*\n- A moss patch grows at the door frame\./);
  assert.match(idea, /IDEAS OF EARLIER STEPS THAT DID NOT GET THE BEST RANK/);
  assert.ok(idea.includes(`- ${IDEAS.alpha}`) && idea.includes(`- ${IDEAS.gamma}`));
  // A note with no "keep" is for one full cycle. The other one stays until an administrator removes it.
  assert.deepEqual(s.feedback.map(f => f.text), ['No new danger.']);
  assert.equal((await req('DELETE', `/api/v1/admin/loop/feedback/${s.feedback[0].id}`)).status, 200);
  assert.equal((await req('DELETE', `/api/v1/admin/loop/feedback/${s.feedback[0].id}`)).status, 404);
  assert.deepEqual((await state()).feedback, []);
});

test('a cycle that fails pauses the loop and tells the cause; a stop ends a cycle that did not get to its build', async () => {
  // One idea is not enough for a review.
  ctl('alpha', { idea: 'A stone bench stands at the wall.', prefer: ['bench'] }); ctl('beta', { idea: '', prefer: [] }); ctl('gamma', { idea: '', prefer: [] });
  await req('POST', '/api/v1/admin/loop/start', {});
  let s = await rest();
  assert.equal(s.on, true); assert.equal(s.paused, true);
  assert.match(s.reason, /^Cycle 3 failed: Fewer than two advisors gave an idea\./);
  assert.equal(s.cycles[0].state, 'failed');
  // A build that Claude Code does not finish.
  setUp(); fs.writeFileSync(failFile, '1');
  const count = jobs().length;
  await req('POST', '/api/v1/admin/loop/resume');
  s = await rest();
  assert.equal(s.paused, true);
  assert.match(s.reason, /^Cycle 4 failed: The build did not finish: I could not do it\.\.$/);
  assert.equal(jobs().length, count + 1);
  assert.equal(s.made, 0);
  fs.rmSync(failFile);
  // One reviewer is not a consensus.
  ctl('alpha', { idea: IDEAS.alpha, prefer: [], noReview: true }); ctl('beta', { idea: IDEAS.beta, prefer: [], noReview: true });
  await req('POST', '/api/v1/admin/loop/resume');
  s = await rest();
  assert.match(s.reason, /^Cycle 5 failed: Fewer than two reviewers gave a ranking\./);
  assert.equal(s.cycles[0].winner, null);
  // A stop during the idea step: the step goes to its end, the cycle ends with "stopped", and no build starts.
  setUp(); ctl('gamma', { idea: IDEAS.gamma, prefer: ['bell', 'moss', 'wind'], ms: 400 });
  await req('POST', '/api/v1/admin/loop/resume');
  await until(async () => (await state()).current);
  assert.equal((await req('POST', '/api/v1/admin/loop/stop')).status, 200);
  s = await rest();
  assert.equal(s.on, false); assert.equal(s.current, null);
  assert.equal(s.cycles[0].id, 6); assert.equal(s.cycles[0].state, 'stopped');
  assert.equal(s.cycles[0].ideas.length, 3);
  assert.equal(jobs().length, count + 1);
});

test('a new world from the build gets the gate and the activation; a failed gate gets one correction', async () => {
  const list = app.worlds.list, activate = app.worlds.activate, before = active();
  const calls = [];
  let gateOk = [false, true];
  try {
    app.worlds.list = () => [...list.call(app.worlds), ...(jobs().length > count0 ? [{ world: 9999, version: '9.9.9', title: 'A test world' }] : [])];
    app.worlds.activate = async n => { calls.push(n); return gateOk.shift() ? { ok: true, gate: { report: 'ok' } } : { ok: false, error: 'The gate failed.', gate: { error: 'The bot did not get out.' } }; };
    setUp();
    var count0 = jobs().length;
    await req('POST', '/api/v1/admin/loop/start', { limit: 1 });
    const s = await until(async () => { const x = await state(); return !x.on && !x.running ? x : null; });
    assert.deepEqual(calls, [9999, 9999]);
    assert.equal(jobs().length, count0 + 2);
    assert.match(jobs().pop().prompt, /^CORRECT IMPROVEMENT 7\. World 9999 exists, but the server did not activate it: The gate failed\. The bot did not get out\./);
    assert.equal(s.cycles[0].state, 'done');
    assert.deepEqual(s.cycles[0].result, { world: 9999, summary: 'World 9999 passed the gate and is active.' });
    assert.deepEqual(s.cycles[0].notes, ['World 9999 failed the gate one time: The gate failed. The bot did not get out.']);
    assert.equal(active(), before);
  } finally { app.worlds.list = list; app.worlds.activate = activate; }
});
