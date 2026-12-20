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
