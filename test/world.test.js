import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { ROOT } from '../server/config.js';

const worlds = fs.readdirSync(path.join(ROOT, 'worlds')).filter(n => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b);
const newest = worlds[worlds.length - 1];
const C = await import(`../worlds/${newest}/core.js`);
const DT = 1 / 30;

test('each installed world passes the gate', async () => {
  for (const n of worlds) {
    const r = await new Promise(done => execFile(process.execPath, [path.join(ROOT, 'tools', 'check.js'), String(n), '40', '--json'], { timeout: 60000 }, (err, out) => done({ err, out })));
    const report = JSON.parse(r.out.trim().split('\n').pop());
    assert.equal(report.ok, true, `world ${n}: ${report.errors.join(' ')}`);
    assert.equal(report.world, n);
  }
});

test('a run starts at a sound place and is not over', () => {
  const S = C.create(5);
  assert.equal(S.over, null);
  assert.equal(C.audit(S), '');
  assert.equal(C.blocked(S.x, S.z), false);
  assert.doesNotThrow(() => JSON.stringify(S));
});

test('a wall stops the adventurer, and the adventurer slides along it', () => {
  const S = C.create(5);
  // The adventurer walks at an angle into a wall for 20 seconds. The state stays sound.
  for (let i = 0; i < 600 && !S.over; i++) { C.step(S, { f: 1, s: 0.4, run: true }, DT); assert.equal(C.audit(S), ''); }
  assert.ok(S.dist > 1);
});

test('wrong inputs do not break the state', () => {
  const S = C.create(5);
  for (const input of [null, undefined, {}, { f: NaN, s: Infinity }, { f: 'x', dyaw: 1e9, dpitch: -1e9 }, { turn: {}, run: 'yes', use: 7 }]) {
    assert.doesNotThrow(() => C.step(S, input, DT));
    assert.doesNotThrow(() => C.step(S, input, NaN));
    assert.doesNotThrow(() => C.step(S, input, -5));
    assert.equal(C.audit(S), '');
  }
  assert.ok(Math.abs(S.pitch) <= Math.PI / 2);
});

test('the same seed and the same inputs give the same run', () => {
  const play = () => { const S = C.create(42); for (let i = 0; i < 300; i++) C.step(S, { f: Math.sin(i / 9), s: Math.cos(i / 7), turn: Math.sin(i / 30), use: i % 40 === 0 }, DT); return JSON.stringify(S); };
  assert.equal(play(), play());
});

test('a run that is over does not change', () => {
  const S = C.create(5);
  S.over = 'exit';
  const before = JSON.stringify(S);
  assert.deepEqual(C.step(S, { f: 1 }, DT), []);
  assert.equal(JSON.stringify(S), before);
});

test('world 1: the adventurer leaves through the entrance behind the start', async () => {
  const W = await import('../worlds/1/core.js');
  const S = W.create(1);
  let events = [];
  for (let i = 0; i < 300 && !S.over; i++) events = W.step(S, { f: -1 }, DT);
  assert.equal(S.over, 'exit');
  assert.deepEqual(events, [{ t: 'over', reason: 'exit' }]);
  assert.ok(W.ENDINGS.exit.title);
});

test('world 2: the adventurer reads the journal on the lectern and then leaves', async () => {
  const W = await import('../worlds/2/core.js');
  const book = W.MAP.objects.find(o => o.id === 'journal');
  const words = [book.title, ...book.text].join(' ').split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 90, `the panel has ${words.length} words`);
  assert.ok(!/[.!?]$/.test(book.text[book.text.length - 1]), 'the page ends in the middle of a sentence');
  assert.equal(W.MAP.intro, 'Find out what happened to Orla Venn.');
  const S = W.create(1);
  assert.equal(S.near, null);
  // "Use" does nothing when the lectern is out of range.
  assert.deepEqual(W.step(S, { use: true }, DT), []);
  assert.equal(S.reading, null);
  // The first steps forward put the adventurer within 2 m.
  let near = [];
  for (let i = 0; i < 3 && !near.length; i++) near = W.step(S, { f: 1 }, DT);
  assert.deepEqual(near, [{ t: 'near', id: 'journal' }]);
  // The lectern stops the adventurer.
  for (let i = 0; i < 90; i++) W.step(S, { f: 1 }, DT);
  assert.ok(S.z > 0.5 && S.z < 0.7, `z is ${S.z}`);
  // "Use" opens the panel, and "use" again closes it. A look change does not close it.
  assert.deepEqual(W.step(S, { use: true }, DT), [{ t: 'open', id: 'journal' }]);
  assert.equal(S.reading, 'journal');
  assert.deepEqual(W.step(S, { dyaw: 0.1 }, DT), []);
  assert.equal(S.reading, 'journal');
  assert.deepEqual(W.step(S, { use: true }, DT), [{ t: 'close', id: 'journal' }]);
  assert.equal(S.reading, null);
  // A movement closes the panel.
  W.step(S, { dyaw: -0.1 }, DT);
  W.step(S, { use: true }, DT);
  assert.equal(S.reading, 'journal');
  assert.deepEqual(W.step(S, { f: -1 }, DT), [{ t: 'close', id: 'journal' }]);
  assert.equal(W.audit(S), '');
  // The entrance is the same, and the run ends there.
  let far = false;
  for (let i = 0; i < 300 && !S.over; i++) for (const e of W.step(S, { f: -1 }, DT)) if (e.t === 'far') far = true;
  assert.ok(far);
  assert.equal(S.over, 'exit');
  assert.equal(S.flags.read, true);
});

test('world 3: the compass heading follows the look direction', async () => {
  const W = await import('../worlds/3/core.js');
  assert.ok(W.MAP.hud.some(h => h.kind === 'compass'));
  const S = W.create(1);
  // A run starts with a look to the north.
  assert.equal(W.heading(S.yaw), 0);
  // A turn to the right goes from north to east.
  W.step(S, { dyaw: -Math.PI / 4 }, DT);
  W.step(S, { dyaw: -Math.PI / 4 }, DT);
  assert.ok(Math.abs(W.heading(S.yaw) - 90) < 1e-6);
  // The entrance is to the south: a walk on the heading 180 ends the run.
  W.step(S, { dyaw: -Math.PI / 4 }, DT);
  W.step(S, { dyaw: -Math.PI / 4 }, DT);
  assert.ok(Math.abs(W.heading(S.yaw) - 180) < 1e-6);
  for (let i = 0; i < 300 && !S.over; i++) W.step(S, { f: 1 }, DT);
  assert.equal(S.over, 'exit');
  // The heading is always from 0 to 360, also for a wrong value.
  for (const yaw of [0, -0, Math.PI, -Math.PI, 2 * Math.PI, 7, -7, 1e9, NaN, Infinity, undefined, 'x']) {
    const h = W.heading(yaw);
    assert.ok(h >= 0 && h < 360, `heading(${yaw}) is ${h}`);
  }
  assert.ok(Math.abs(W.heading(Math.PI / 2) - 270) < 1e-6);
});
