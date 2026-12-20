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

// Helpers for world 4. They give inputs to step() only. They do not change the state directly.
function w4(W) {
  const all = [];
  const run = (S, input, n = 1) => { for (let i = 0; i < n && !S.over; i++) all.push(...W.step(S, input, DT)); };
  // Turns to a compass heading in small parts.
  const face = (S, deg) => {
    for (let i = 0; i < 20; i++) {
      const d = ((deg - W.heading(S.yaw) + 540) % 360) - 180;
      if (Math.abs(d) < 1e-9) break;
      run(S, { dyaw: -Math.max(-0.9, Math.min(0.9, d * Math.PI / 180)) });
    }
  };
  // Walks in a straight line to a point, with a look to the north.
  const go = (S, x, z) => {
    face(S, 0);
    for (let i = 0; i < 400 && !S.over; i++) {
      const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
      if (d < 0.06) break;
      const k = Math.min(1, d / (W.PLAYER.speed * DT));
      run(S, { f: -dz / d * k, s: dx / d * k });
    }
  };
  const take = () => all.splice(0).filter(e => ['eye', 'reset', 'door', 'over'].includes(e.t));
  return { run, face, go, take };
}

test('world 4: the three sightings open the north wall, and the adventurer can walk in and leave', async () => {
  const W = await import('../worlds/4/core.js');
  const { run, face, go, take } = w4(W);
  const S = W.create(3);
  const hold = Math.ceil(1.5 / DT) + 1;
  // The slab is up: the adventurer cannot go through the north wall.
  go(S, 1.5, 1); go(S, 1.5, -2); go(S, 0, -2.6);
  run(S, { f: 1 }, 60);
  assert.ok(S.z > -2.71, `z is ${S.z}`);
  // Far from the lectern, a look does nothing.
  face(S, 90); run(S, {}, hold);
  assert.deepEqual(take(), []);
  // At the lectern: east, west, north.
  go(S, 1.5, -2); go(S, 1.5, 1); go(S, 0, 0.6);
  take();
  face(S, 90); run(S, {}, hold - 3);
  assert.deepEqual(take(), [], 'a look that is too short does nothing');
  run(S, {}, 3);
  assert.deepEqual(take(), [{ t: 'eye', dir: 'east', n: 1 }]);
  run(S, {}, hold * 2);
  assert.deepEqual(take(), [], 'a longer look at an open eye does nothing');
  face(S, 180); run(S, {}, hold);
  assert.deepEqual(take(), [], 'south does nothing');
  face(S, 262); run(S, {}, hold);
  assert.deepEqual(take(), [{ t: 'eye', dir: 'west', n: 2 }], '8 degrees from west is a sighting');
  face(S, 349); run(S, {}, hold);
  assert.deepEqual(take(), [], '11 degrees from north is no sighting');
  face(S, 0); run(S, {}, hold);
  assert.deepEqual(take(), [{ t: 'eye', dir: 'north', n: 3 }, { t: 'door', id: 'door-north' }]);
  assert.equal(W.audit(S), '');
  // The slab needs 3 seconds. Then the adventurer walks to the end of the passage.
  run(S, {}, Math.ceil(3 / DT) + 1);
  assert.equal(S.puzzle.door, W.MAP.puzzle.grind);
  go(S, 1.5, 1); go(S, 1.5, -2); go(S, 0, -2.6);
  run(S, { f: 1 }, 120);
  assert.ok(S.z < -6.9 && S.z > -7.01, `z is ${S.z}`);
  assert.equal(W.audit(S), '');
  assert.deepEqual(take(), [], 'the eyes stay open away from the lectern');
  assert.equal(S.puzzle.n, 3);
  // The adventurer goes back and leaves through the entrance.
  go(S, 0, -2.6); go(S, 1.5, -2); go(S, 1.5, 1); go(S, 0, 2.5);
  run(S, { f: -1 }, 200);
  assert.equal(S.over, 'exit');
  // A new run starts with the eyes closed and the slab up.
  const N = W.create(4);
  assert.deepEqual(N.puzzle, { n: 0, dir: null, held: 0, fired: false, door: 0 });
  assert.equal(W.blocked(0, -3.15), true);
});

test('world 4: a wrong direction or a walk away closes the eyes', async () => {
  const W = await import('../worlds/4/core.js');
  const { run, face, go, take } = w4(W);
  const S = W.create(9);
  const hold = Math.ceil(1.5 / DT) + 1;
  go(S, 0, 0.6);
  // With no open eye, a wrong direction does nothing.
  face(S, 270); run(S, {}, hold);
  assert.deepEqual(take(), []);
  // East opens. Then north is wrong: the east eye closes.
  face(S, 90); run(S, {}, hold);
  face(S, 0); run(S, {}, hold);
  assert.deepEqual(take(), [{ t: 'eye', dir: 'east', n: 1 }, { t: 'reset', why: 'wrong' }]);
  assert.equal(S.puzzle.n, 0);
  // East and west open. Then the adventurer walks more than 2 m from the lectern.
  face(S, 90); run(S, {}, hold);
  face(S, 270); run(S, {}, hold);
  assert.equal(S.puzzle.n, 2);
  take();
  go(S, 0, 2.3);
  assert.deepEqual(take(), [{ t: 'reset', why: 'far' }]);
  assert.equal(S.puzzle.n, 0);
  assert.equal(W.audit(S), '');
  // The torn page is in the north-east corner, and E opens it.
  go(S, 3.4, 1); go(S, 3.4, -1.5);
  assert.equal(S.near, 'torn-page');
  run(S, { use: true });
  assert.equal(S.reading, 'torn-page');
  const page = W.MAP.objects.find(o => o.id === 'torn-page');
  assert.equal(page.text.join(' '), 'Stand at the book. Look east, then west, then north. Hold each look for a breath. The wall will hear you.');
});

// World 5: the tools for a run with the Listener. Each step has a check of the state.
function w5(W) {
  const all = [];
  const run = (S, input, n = 1) => { for (let i = 0; i < n && !S.over; i++) { all.push(...W.step(S, input, DT)); assert.equal(W.audit(S), ''); } };
  const face = (S, deg) => { S.yaw = -deg * Math.PI / 180; };
  // Turns the look to the Listener.
  const stare = S => { S.yaw = Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)); };
  // Walks in a straight line to a point. "look" sets the look before each step.
  const go = (S, x, z, look, fast) => {
    for (let i = 0; i < 900 && !S.over; i++) {
      const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
      if (d < 0.08) break;
      if (look) look(S);
      const sin = Math.sin(S.yaw), cos = Math.cos(S.yaw), k = Math.min(1, d / 0.1);
      run(S, { f: (-sin * dx - cos * dz) / d * k, s: (cos * dx - sin * dz) / d * k, run: !!fast });
    }
  };
  const take = (...types) => all.splice(0).filter(e => types.includes(e.t));
  // Opens the north wall and goes to the lantern.
  const toLantern = S => {
    go(S, 0, 0.6);
    for (const d of [90, 270, 0]) { face(S, d); run(S, {}, Math.ceil(1.5 / DT) + 1); }
    run(S, {}, Math.ceil(3 / DT) + 1);
    for (const [x, z] of [[1.5, 1], [1.5, -2], [0, -2.6], [0, -8], [0, -10.6]]) go(S, x, z);
  };
  const WAY_OUT = [[0, -8], [0, -2.6], [1.5, -2], [1.5, 1], [0, 2.5], [0, 6]];
  return { run, face, stare, go, take, toLantern, WAY_OUT };
}

test('world 5: the adventurer takes the lantern, the Listener wakes, and a constant look brings the adventurer out', async () => {
  const W = await import('../worlds/5/core.js');
  const { run, stare, go, take, toLantern, WAY_OUT } = w5(W);
  const S = W.create(3);
  // The chamber is behind the place of the old end wall. The sleeping Listener is solid.
  assert.equal(W.blocked(0, -7.45), false);
  assert.equal(W.blocked(-2.2, -11.5), true);
  toLantern(S);
  assert.equal(S.near, 'lantern');
  assert.deepEqual(S.carried, []);
  // Before the take, the Listener does not move, also with no look at it.
  S.yaw = Math.PI; run(S, {}, 90);
  assert.deepEqual([S.listener.x, S.listener.z, S.listener.awake], [-2.2, -11.5, false]);
  take('take', 'wake', 'step', 'over');
  run(S, { use: true });
  assert.deepEqual(S.carried, ['lantern']);
  assert.equal(S.near, null);
  assert.deepEqual(take('take', 'wake', 'step', 'over'), [{ t: 'take', id: 'lantern' }]);
  // It wakes 2 seconds after the take.
  stare(S); run(S, {}, Math.ceil(2 / DT) - 2);
  assert.equal(S.listener.awake, false);
  run(S, {}, 3);
  assert.deepEqual(take('take', 'wake', 'step', 'over'), [{ t: 'wake', id: 'listener' }]);
  // With the look on it, it stands still and is silent, all the way to the entrance.
  for (const [x, z] of WAY_OUT) go(S, x, z, stare);
  assert.equal(S.over, 'exit');
  assert.deepEqual([S.listener.x, S.listener.z], [-2.2, -11.5]);
  assert.deepEqual(take('step'), []);
  // A new run starts with the lantern in its place and the Listener asleep.
  const N = W.create(4);
  assert.deepEqual(N.carried, []);
  assert.deepEqual(N.listener, { x: -2.2, z: -11.5, yaw: Math.PI, since: null, awake: false, seen: false, walk: 0 });
});

test('world 5: the Listener walks when the adventurer does not look, and it ends the run', async () => {
  const W = await import('../worlds/5/core.js');
  const { run, face, stare, go, take, toLantern } = w5(W);
  const S = W.create(3);
  toLantern(S);
  run(S, { use: true }); stare(S); run(S, {}, Math.ceil(2 / DT) + 1);
  assert.equal(S.listener.awake, true);
  take('step');
  // 31 degrees from the Listener is no look: it walks. 29 degrees is a look: it stops.
  const to = () => W.heading(Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)));
  face(S, to() + 31); run(S, {}, 3);
  const a = [S.listener.x, S.listener.z];
  assert.ok(Math.hypot(a[0] + 2.2, a[1] + 11.5) > 0.3, 'it moved');
  assert.ok(Math.hypot(a[0] + 2.2, a[1] + 11.5) <= 6 * 3 * DT + 1e-9, 'it moved 6 m/s at most');
  face(S, to() + 29); run(S, {}, 30);
  assert.deepEqual([S.listener.x, S.listener.z], a);
  assert.equal(S.listener.seen, true);
  // The adventurer turns the back and walks. The Listener is faster, makes step sounds, and ends the run.
  face(S, 180); take('step'); run(S, { f: 1 }, 400);
  assert.equal(S.over, 'caught');
  assert.ok(take('step').length >= 1);
  assert.ok(Math.hypot(S.listener.x - S.x, S.listener.z - S.z) <= 0.8 + 1e-9);
  assert.ok(W.ENDINGS.caught.title);
});

test('world 5: the Listener goes around the lectern, and it does not go into the entrance passage', async () => {
  const W = await import('../worlds/5/core.js');
  const { run, face, stare, go, toLantern, WAY_OUT } = w5(W);
  const S = W.create(3);
  toLantern(S);
  run(S, { use: true }); stare(S); run(S, {}, Math.ceil(2 / DT) + 1);
  // The adventurer goes to the entrance passage with the look on the Listener, 1.5 m behind the doorway, and then looks away.
  for (const [x, z] of WAY_OUT.slice(0, 5)) go(S, x, z, stare);
  go(S, 0, 4.5, stare);
  face(S, 180); run(S, {}, 300);
  assert.equal(S.over, null);
  assert.ok(S.listener.z <= 2.6 + 1e-9 && S.listener.z > 2.3, `the Listener is at z ${S.listener.z}`);
  assert.ok(Math.abs(S.listener.x) < 0.31);
  // The adventurer leaves.
  go(S, 0, 6);
  assert.equal(S.over, 'exit');
});

test('world 6: the entrance asks for a confirmation, and a step back removes the prompt', async () => {
  const W = await import('../worlds/6/core.js');
  const { run, go, take } = w5(W);
  const S = W.create(3);
  const exit = W.MAP.zones.find(q => q.ends === 'exit');
  assert.equal(exit.prompt, 'E: Leave the dungeon');
  assert.equal(S.leaving, null);
  // The adventurer walks into the exit zone. The run does not end, and the state names the zone.
  go(S, 0, 6);
  assert.equal(S.over, null);
  assert.equal(S.leaving, 'exit');
  assert.deepEqual(take('exit-near', 'exit-far', 'over'), [{ t: 'exit-near', id: 'exit' }]);
  run(S, {}, 90);
  assert.equal(S.over, null, 'a wait in the zone does not end the run');
  // A step back out of the zone removes the prompt.
  go(S, 0, 5);
  assert.equal(S.leaving, null);
  assert.deepEqual(take('exit-near', 'exit-far', 'over'), [{ t: 'exit-far', id: 'exit' }]);
  // "Use" outside the zone does nothing.
  run(S, { use: true });
  assert.equal(S.over, null);
  // "Use" in the same step as the entry does nothing: the prompt did not show before.
  let entered = false;
  for (let i = 0; i < 60 && !entered; i++) {
    const was = S.leaving;
    run(S, { f: -1, use: true });
    entered = was === null && S.leaving === 'exit';
  }
  assert.ok(entered);
  assert.equal(S.over, null);
  // "Use" in the zone ends the run with "exit".
  take('exit-near', 'exit-far', 'over');
  run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.deepEqual(take('over'), [{ t: 'over', reason: 'exit' }]);
  assert.ok(W.ENDINGS.exit.title);
  assert.equal(W.audit(S), '');
});

test('world 6: an undefined area is an exit with its own ending, and an object in range wins over it', async () => {
  const W = await import('../worlds/6/core.js');
  // The pure helpers, with map entries that world 6 does not have.
  const dark = { id: 'dark', x0: 2, z0: 1, x1: 3, z1: 2, undefined: true };
  const own = { id: 'own', x0: -1, z0: -1, x1: 0, z1: 0, undefined: true, ends: 'exit', prompt: 'E: Climb out' };
  const plain = { id: 'plain', x0: 2, z0: 1, x1: 3, z1: 2 };
  assert.equal(W.endsOf(dark), 'unknown');
  assert.equal(W.endsOf(own), 'exit');
  assert.equal(W.endsOf(plain), null);
  assert.equal(W.zonePrompt(dark), 'E: Go into the dark');
  assert.equal(W.zonePrompt(own), 'E: Climb out');
  assert.equal(W.zoneAt(2.5, 1.5, [plain, dark]), dark, 'a zone with no ending is not an exit');
  assert.equal(W.zoneAt(2.5, 2.5, [plain, dark]), null);
  assert.equal(W.zoneAt(-0.5, -0.5, [own]), own);
  assert.equal(W.zoneAt(0, 0, null), null);
  // The ending of an undefined area has a text, different from the entrance, with no winner and no loser.
  assert.ok(W.ENDINGS.unknown.title && W.ENDINGS.unknown.title !== W.ENDINGS.exit.title);
  assert.match(W.ENDINGS.unknown.text, /No player wins, and no player loses\./);
  // World 6 has no undefined area. The test adds one to the map for the time of the test, as a later change does with data only.
  // A second area is in front of the lectern, in the range of the journal.
  const front = { id: 'front', x0: -0.5, z0: 0.4, x1: 0.5, z1: 1.2, undefined: true };
  W.MAP.zones.push(dark, front);
  try {
    const { run, go, take } = w5(W);
    const S = W.create(5);
    go(S, 2.5, 1.5);
    assert.equal(S.over, null);
    assert.equal(S.leaving, 'dark');
    assert.equal(S.near, null);
    run(S, { use: true });
    assert.equal(S.over, 'unknown');
    assert.deepEqual(take('over'), [{ t: 'over', reason: 'unknown' }]);
    assert.equal(W.audit(S), '');
    // In front of the lectern, the journal is in range: E opens the journal and does not end the run.
    const R = W.create(5);
    go(R, 0, 0.8);
    assert.deepEqual([R.leaving, R.near], ['front', 'journal']);
    run(R, { use: true });
    assert.equal(R.over, null);
    assert.equal(R.reading, 'journal');
    run(R, { use: true });
    assert.equal(R.reading, null);
    assert.equal(R.over, null, 'E closes the panel and does not end the run');
  } finally {
    W.MAP.zones.splice(W.MAP.zones.indexOf(dark), 1);
    W.MAP.zones.splice(W.MAP.zones.indexOf(front), 1);
  }
  assert.deepEqual(W.MAP.zones.map(q => q.id), ['exit']);
  // The audit finds a prompt state that does not agree with the map or with the place of the adventurer.
  const B = W.create(5);
  B.leaving = 'dark';
  assert.match(W.audit(B), /not an exit zone/);
  B.leaving = 'exit';
  assert.match(W.audit(B), /not in it/);
});

test('world 6: with the Listener awake, the adventurer waits at the exit and then confirms', async () => {
  const W = await import('../worlds/6/core.js');
  const { run, face, stare, go, toLantern, WAY_OUT } = w5(W);
  const S = W.create(3);
  toLantern(S);
  run(S, { use: true }); stare(S); run(S, {}, Math.ceil(2 / DT) + 1);
  assert.equal(S.listener.awake, true);
  for (const [x, z] of WAY_OUT) go(S, x, z, stare);
  assert.equal(S.over, null);
  assert.equal(S.leaving, 'exit');
  // The adventurer turns the back to the room for 10 seconds. The Listener comes, but it cannot reach the exit.
  face(S, 180); run(S, {}, 300);
  assert.equal(S.over, null);
  assert.ok(S.listener.z <= 2.6 + 1e-9);
  run(S, { use: true });
  assert.equal(S.over, 'exit');
});

test('world 7: the Listener stands still only while its eye is in the field of view', async () => {
  const W = await import('../worlds/7/core.js');
  const { run, face, stare, take, toLantern } = w5(W);
  const S = W.create(3);
  toLantern(S);
  run(S, { use: true }); stare(S); run(S, {}, Math.ceil(2 / DT) + 1);
  assert.equal(S.listener.awake, true);
  take('step');
  const place = () => [S.listener.x, S.listener.z];
  // The compass direction from the adventurer to the eye of the Listener.
  const to = () => { const e = W.eyeOf(S.listener); return W.heading(Math.atan2(-(e.x - S.x), -(e.z - S.z))); };
  const start = place();
  // The eye is 1.9 m above the floor, on the front of the head.
  assert.equal(W.eyeOf(S.listener).y, 1.9);
  // A view of 16 to 9 is 104.5 degrees wide. The eye at 50 degrees from the middle is in view: the Listener stands still and is silent.
  // In worlds 5 and 6, a look of more than 30 degrees away let it walk.
  face(S, to() + 50); run(S, {}, 30);
  assert.deepEqual(place(), start);
  assert.equal(S.listener.seen, true);
  face(S, to() - 50); run(S, { aspect: 16 / 9 }, 30);
  assert.deepEqual(place(), start);
  assert.deepEqual(take('step'), []);
  // A narrow view of 1 to 1 is 72 degrees wide. The eye at 50 degrees is out of it: the Listener walks.
  run(S, { aspect: 1 }, 2);
  assert.equal(S.listener.seen, false);
  const a = place();
  assert.ok(Math.hypot(a[0] - start[0], a[1] - start[1]) > 0.2, 'it moved');
  // A wide view of 21 to 9 is 119 degrees wide. The eye at 57 degrees is in it, but not in a view of 16 to 9.
  face(S, to() + 57); run(S, { aspect: 21 / 9 }, 30);
  assert.deepEqual(place(), a);
  run(S, {}, 2);
  const b = place();
  assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.2, 'it moved');
  // A wrong aspect counts as 16 to 9.
  stare(S); run(S, {}, 5);
  for (const aspect of [NaN, -3, 0, Infinity, 'wide', null]) { face(S, to() + 50); run(S, { aspect }, 5); assert.equal(S.listener.seen, true); }
  assert.deepEqual(place(), b);
  // A look down takes the eye out of the view, also when the compass pointer is on the Listener. A look back up stops it.
  stare(S); S.pitch = -1.2; run(S, {}, 2);
  assert.equal(S.listener.seen, false);
  const c = place();
  assert.ok(Math.hypot(c[0] - b[0], c[1] - b[1]) > 0.2, 'it moved');
  stare(S); S.pitch = 0; run(S, {}, 30);
  assert.equal(S.listener.seen, true);
  assert.deepEqual(place(), c);
  // The adventurer turns the back. The Listener walks, makes step sounds, and ends the run.
  take('step');
  S.yaw += Math.PI; run(S, {}, 400);
  assert.equal(S.over, 'caught');
  assert.ok(take('step').length >= 1);
});

test('world 7: with the eye in view, the adventurer gets out, and the entrance passage is safe', async () => {
  const W = await import('../worlds/7/core.js');
  const { run, face, stare, go, take, toLantern, WAY_OUT } = w5(W);
  const S = W.create(3);
  toLantern(S);
  run(S, { use: true }); stare(S); run(S, {}, Math.ceil(2 / DT) + 1);
  take('step');
  // The eye stays in view all the way to the exit, also through the walls. The Listener does not move.
  for (const [x, z] of WAY_OUT) go(S, x, z, stare);
  assert.equal(S.over, null);
  assert.equal(S.leaving, 'exit');
  assert.deepEqual([S.listener.x, S.listener.z], [-2.2, -11.5]);
  assert.deepEqual(take('step'), []);
  // The adventurer turns the back to the room for 10 seconds. The Listener comes, but it cannot reach the exit.
  face(S, 180); run(S, {}, 300);
  assert.equal(S.over, null);
  assert.ok(S.listener.z <= 2.6 + 1e-9 && S.listener.z > 2.3);
  run(S, { use: true });
  assert.equal(S.over, 'exit');
  // The pure function: a point in front is in view, and a point behind, far to the side or far above is not.
  // The adventurer is at x 0, z 2.1 and looks north, from a height of 1.6 m.
  const P = W.create(1);
  assert.equal(W.inView(P, { x: 0, y: 1.6, z: -1 }), true);
  assert.equal(W.inView(P, { x: 0, y: 1.6, z: 4 }), false, 'a point behind is not in view');
  assert.equal(W.inView(P, { x: 1.2, y: 1.6, z: 1.13 }), true, '51 degrees to the right is in a view of 16 to 9');
  assert.equal(W.inView(P, { x: 1.2, y: 1.6, z: 1.13 }, 1), false, '51 degrees to the right is not in a view of 1 to 1');
  assert.equal(W.inView(P, { x: 0, y: 2.9, z: 0.1 }), true, '33 degrees up is in view');
  assert.equal(W.inView(P, { x: 0, y: 3.3, z: 0.1 }), false, '40 degrees up is over the top edge');
  P.pitch = 0.3;
  assert.equal(W.inView(P, { x: 0, y: 3.3, z: 0.1 }), true, 'a look up brings the point into view');
});

test('world 8: a chalk sign points to the Listener, and a take with a look along the sign is safe', async () => {
  const W = await import('../worlds/8/core.js');
  const { run, face, take, toLantern } = w5(W);
  const words = W.MAP.texts.find(t => t.id === 'chalk'), sign = W.MAP.texts.find(t => t.id === 'chalk-sign'), L = W.MAP.actors[0];
  // The words of Orla Venn are the same.
  assert.deepEqual(words.lines, ['It walks when you do not look.', 'Do not turn your back.', 'O.V.']);
  // The sign is on the same wall, at the same height, to the west of the words, and it does not cover them.
  assert.deepEqual([sign.z, sign.y, sign.face], [words.z, words.y, words.face]);
  assert.ok(sign.x + sign.width / 2 <= words.x - words.width / 2);
  assert.deepEqual(sign.signs, ['arrow-west', 'eye']);
  // The sign is between the words and the Listener: its west end is near the place of the Listener, and it is on the wall of the chamber.
  const west = sign.x - sign.width / 2;
  assert.ok(Math.abs(west - L.x) < 0.3 && west > -3);
  // The usual take: the adventurer stands in front of the lantern and looks north, at the words. The eye of the Listener is not in view.
  const A = W.create(3);
  toLantern(A);
  face(A, 0);
  assert.equal(W.inView(A, W.eyeOf(A.listener)), false);
  run(A, { use: true }); run(A, {}, 120);
  assert.equal(A.over, 'caught', 'a look to the north is not safe');
  // The take that the sign shows: the adventurer turns west, along the arrow, until the Listener is in the middle of the view. Then E.
  const B = W.create(3);
  toLantern(B);
  const to = W.heading(Math.atan2(-(L.x - B.x), -(L.z - B.z)));
  assert.ok(to > 270 && to < 330, `the Listener is to the north-west, at ${to.toFixed(0)} degrees`);
  face(B, to);
  assert.equal(W.inView(B, W.eyeOf(B.listener)), true);
  assert.equal(B.near, 'lantern');
  take('take', 'wake', 'step', 'over');
  run(B, { use: true }); run(B, {}, 300);
  assert.deepEqual(B.carried, ['lantern']);
  assert.equal(B.listener.awake, true);
  assert.equal(B.over, null);
  assert.deepEqual([B.listener.x, B.listener.z], [L.x, L.z]);
  assert.deepEqual(take('take', 'wake', 'step', 'over'), [{ t: 'take', id: 'lantern' }, { t: 'wake', id: 'listener' }]);
});

test('world 9: the Listener does not hunt for 0.25 seconds after its eye opens', async () => {
  const W = await import('../worlds/9/core.js');
  const { run, face, stare, take, toLantern } = w5(W);
  const L = W.MAP.actors[0];
  assert.equal(L.grace, 0.25);
  // The adventurer takes the lantern with a look to the north. The Listener is not in view.
  const S = W.create(3);
  toLantern(S);
  face(S, 0);
  run(S, { use: true });
  for (let i = 0; i < 90 && !S.listener.awake; i++) run(S, {});
  assert.equal(S.listener.awake, true);
  assert.equal(S.listener.seen, false);
  assert.equal(S.listener.lit, 0);
  // For 0.25 seconds, it stands still and is silent, also with no look at it. The first step after that time moves it.
  take('step', 'over');
  let steps = 0;
  while (S.listener.x === L.x && S.listener.z === L.z && steps < 60) { run(S, {}); steps++; }
  assert.ok(steps * DT > 0.25 && steps * DT <= 0.25 + 2 * DT, `it started to walk after ${(steps * DT).toFixed(3)} s`);
  assert.equal(S.listener.lit, 0.25);
  // With no look, it then ends the run, as before.
  run(S, {}, 120);
  assert.equal(S.over, 'caught');
  // The adventurer who turns to it in the 0.25 seconds is safe.
  const B = W.create(3);
  toLantern(B);
  face(B, 0);
  run(B, { use: true });
  for (let i = 0; i < 90 && !B.listener.awake; i++) run(B, {});
  run(B, {}, 4);
  stare(B); run(B, {}, 300);
  assert.equal(B.over, null);
  assert.deepEqual([B.listener.x, B.listener.z], [L.x, L.z]);
  // A new run starts with the time at 0.
  assert.deepEqual(W.create(4).listener, { x: -2.2, z: -11.5, yaw: Math.PI, since: null, awake: false, lit: 0, seen: false, walk: 0 });
});

test('world 9: a wall hides the eye of the Listener, and then the Listener walks', async () => {
  const W = await import('../worlds/9/core.js');
  const { run, stare, go, take, toLantern, WAY_OUT } = w5(W);
  const L = W.MAP.actors[0];
  // The slab hides a point in the dark passage until it is down. The lectern does not hide a point above it.
  const P = W.create(1);
  assert.equal(W.lineOfSight(P, { x: 0, y: 1.7, z: -5 }), false);
  assert.equal(W.lineOfSight(P, { x: 0, y: 1.7, z: -2 }), true, 'the lectern is lower than the line');
  assert.equal(W.lineOfSight(P, { x: 0, y: 0.5, z: -2 }), false, 'the lectern hides a low point behind it');
  assert.equal(W.lineOfSight(P, { x: 3.5, y: 1.6, z: 2.5 }), true);
  assert.equal(W.lineOfSight(P, { x: 3.5, y: 1.6, z: 5 }), false, 'the south wall hides a point behind it');
  const S = W.create(3);
  toLantern(S);
  assert.equal(W.lineOfSight(S, { x: 0, y: 1.7, z: 0.6 }), true, 'with the slab down, the line through the doorway is free');
  // In the chamber, the adventurer sees the eye. The Listener wakes and stands still.
  stare(S); run(S, { use: true }); run(S, {}, 90);
  assert.equal(S.listener.awake, true);
  assert.equal(S.listener.seen, true);
  assert.deepEqual([S.listener.x, S.listener.z], [L.x, L.z]);
  // The adventurer walks backward into the dark passage, with the look to the Listener.
  // 1.5 m in the passage, the eye is still in view through the opening.
  go(S, 0, -8, stare); go(S, 0, -6, stare);
  assert.equal(S.listener.seen, true);
  assert.deepEqual([S.listener.x, S.listener.z], [L.x, L.z]);
  take('step', 'over');
  // Deeper in the passage, the wall of the chamber is in the line. The eye is in the field of view, but the adventurer does not see it.
  // The look is to the Listener before each step, so the field of view always holds the eye.
  // A step back takes the adventurer behind the edge of the wall. In the same step, the Listener walks until the eye is in sight again.
  let moved = false;
  for (let i = 0; i < 200 && !moved; i++) {
    stare(S);
    assert.equal(W.inView(S, W.eyeOf(S.listener)), true);
    run(S, { f: -0.5 });
    moved = S.listener.x !== L.x || S.listener.z !== L.z;
  }
  assert.ok(moved, 'the wall hid the eye, and the Listener walked');
  assert.ok(S.z > -6 && S.z < -3.5, `the adventurer is at z ${S.z}`);
  // The adventurer goes 1 m more. The Listener follows.
  for (let i = 0; i < 20; i++) { stare(S); run(S, { f: -0.5 }); }
  // Thus the Listener walks, with step sounds, until the adventurer sees its eye again. Then it stands still.
  for (let i = 0; i < 60; i++) { stare(S); run(S, {}); }
  assert.equal(S.over, null);
  assert.equal(S.listener.seen, true);
  assert.ok(Math.hypot(S.listener.x - L.x, S.listener.z - L.z) > 0.5, 'it moved');
  assert.ok(take('step').length >= 1);
  const at = [S.listener.x, S.listener.z];
  for (let i = 0; i < 60; i++) { stare(S); run(S, {}); }
  assert.deepEqual([S.listener.x, S.listener.z], at);
  // The adventurer goes on to the entrance, backward, with the look to the Listener. The Listener follows from corner to corner and does not catch.
  for (const [x, z] of WAY_OUT.slice(1)) go(S, x, z, stare);
  assert.equal(S.over, null);
  assert.equal(S.leaving, 'exit');
  assert.ok(S.listener.z <= L.zmax + 1e-9);
  run(S, { use: true });
  assert.equal(S.over, 'exit');
});

test('world 10: Q makes a quarter turn to the left, and E makes one to the right when it has no other use', async () => {
  const W = await import('../worlds/10/core.js');
  const { run, face, go, take } = w5(W);
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 1e-6;
  const turnSteps = Math.ceil(W.PLAYER.quarter / DT) + 1;
  const S = W.create(3);
  // At the start, no object is in range. The look is to the north.
  assert.equal(S.near, null);
  assert.equal(S.spin, 0);
  // Q: 90 degrees to the left, from north to west. The turn needs 0.2 seconds and is not a jump.
  run(S, { quarter: 1 });
  assert.deepEqual(take('quarter'), [{ t: 'quarter', dir: 1 }]);
  run(S, {}, 3);
  const mid = W.heading(S.yaw);
  assert.ok(mid > 270 && mid < 360, `in the middle of the turn, the heading is ${mid}`);
  run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 270));
  assert.equal(S.spin, 0);
  // E with no prompt: 90 degrees to the right, back to north.
  run(S, { use: true });
  assert.deepEqual(take('quarter', 'open', 'take', 'over'), [{ t: 'quarter', dir: -1 }]);
  run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 0));
  // The turn is 90 degrees from the look, not to a compass point. The look up or down stays.
  face(S, 30); S.pitch = 0.4;
  run(S, { use: true }); run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 120));
  assert.equal(S.pitch, 0.4);
  // Two presses in a turn give 180 degrees. More presses do not add more than a half turn.
  face(S, 0); S.pitch = 0;
  run(S, { quarter: 1 }); run(S, { quarter: 1 }); run(S, { quarter: 1 }); run(S, { quarter: 1 });
  assert.ok(Math.abs(S.spin) <= Math.PI);
  run(S, {}, 3 * turnSteps);
  assert.equal(S.spin, 0);
  // A key that the player holds is one press in the view. A wrong value does nothing or is one turn, and the state stays sound.
  for (const quarter of [NaN, 'left', null, {}, 1e9, -Infinity]) run(S, { quarter });
  run(S, {}, 3 * turnSteps);
  assert.equal(W.audit(S), '');
  // The adventurer walks during a turn.
  face(S, 0);
  const z0 = S.z;
  run(S, { quarter: -1, f: 1 }); run(S, { f: 1 }, 3);
  assert.ok(S.z < z0);
  run(S, {}, turnSteps);
  // Near the lectern, the prompt "E: Read" shows: E opens the journal and does not turn. Q turns, and the panel stays open.
  go(S, 0, 0.6); face(S, 0); take('quarter', 'open', 'close');
  assert.equal(S.near, 'journal');
  run(S, { use: true });
  assert.equal(S.reading, 'journal');
  assert.deepEqual(take('quarter', 'open', 'close'), [{ t: 'open', id: 'journal' }]);
  run(S, { quarter: 1 }); run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 270));
  assert.equal(S.reading, 'journal');
  run(S, { use: true });
  assert.equal(S.reading, null);
  assert.ok(near(W.heading(S.yaw), 270), 'E closes the panel and does not turn');
  assert.deepEqual(take('quarter', 'open', 'close'), [{ t: 'quarter', dir: 1 }, { t: 'close', id: 'journal' }]);
  // In the exit, the prompt "E: Leave the dungeon" shows: E ends the run and does not turn. Also the step into the exit does not turn.
  go(S, 0, 2.5); go(S, 0, 5.4); face(S, 0);
  let entered = false;
  for (let i = 0; i < 60 && !entered; i++) { run(S, { f: -1, use: true }); entered = S.leaving === 'exit'; }
  assert.ok(entered);
  assert.equal(S.over, null);
  run(S, {}, turnSteps);
  take('quarter', 'over');
  run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.deepEqual(take('quarter', 'over'), [{ t: 'over', reason: 'exit' }]);
});

test('world 11: F is "use", and E is a quarter turn to the right at each place', async () => {
  const W = await import('../worlds/11/core.js');
  const { run, face, go, take } = w5(W);
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 1e-6;
  const turnSteps = Math.ceil(W.PLAYER.quarter / DT) + 1;
  // Each prompt names the key F.
  for (const o of W.MAP.objects) if (o.prompt) assert.match(o.prompt, /^F: /);
  for (const q of W.MAP.zones) if (W.endsOf(q)) assert.match(W.zonePrompt(q), /^F: /);
  assert.match(W.UNDEFINED_PROMPT, /^F: /);
  const S = W.create(3);
  // "Use" with no prompt does nothing: no turn and no event.
  assert.equal(S.near, null);
  run(S, { use: true }); run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 0));
  assert.deepEqual(take('quarter', 'open', 'take', 'over'), []);
  // Q turns left, and E (quarter: -1) turns right.
  run(S, { quarter: 1 }); run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 270));
  run(S, { quarter: -1 }); run(S, {}, turnSteps);
  assert.ok(near(W.heading(S.yaw), 0));
  assert.deepEqual(take('quarter'), [{ t: 'quarter', dir: 1 }, { t: 'quarter', dir: -1 }]);
  // Near the lectern, E turns and does not open the journal. F opens it. E turns while the panel is open, and F closes the panel.
  go(S, 0, 0.6); face(S, 0); take('quarter', 'open', 'close');
  assert.equal(S.near, 'journal');
  run(S, { quarter: -1 }); run(S, {}, turnSteps);
  assert.equal(S.reading, null);
  assert.ok(near(W.heading(S.yaw), 90));
  run(S, { use: true });
  assert.equal(S.reading, 'journal');
  run(S, { quarter: -1 }); run(S, {}, turnSteps);
  assert.equal(S.reading, 'journal');
  assert.ok(near(W.heading(S.yaw), 180));
  run(S, { use: true });
  assert.equal(S.reading, null);
  assert.ok(near(W.heading(S.yaw), 180), 'F closes the panel and does not turn');
  // In the exit, E turns and does not end the run. F ends it.
  go(S, 0, 2.5); go(S, 0, 5.4); face(S, 0);
  for (let i = 0; i < 60 && S.leaving !== 'exit'; i++) run(S, { f: -1 });
  assert.equal(S.leaving, 'exit');
  run(S, { quarter: -1 }); run(S, {}, turnSteps);
  assert.equal(S.over, null);
  assert.ok(near(W.heading(S.yaw), 90));
  run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.equal(W.audit(S), '');
});

// The worlds 13, 14 and 15 have the same rules as world 12 for the plate and the Draught Room, so the two tests of world 12 run for the four worlds.
for (const n of [12, 13, 14, 15]) test(`world ${n}: the plate locks the Listener, and the Draught Room opens to the dark`, async () => {
  const W = await import(`../worlds/${n}/core.js`);
  const { run, face, stare, go, take, toLantern } = w5(W);
  const R = W.PLAYER.radius, L = W.MAP.actors[0], plate = W.MAP.plates[0];
  const all = ['plate-down', 'plate-up', 'lock', 'gate', 'gate-move', 'gate-open', 'fall', 'climb', 'set', 'take', 'latch', 'clack', 'dark', 'light', 'over'];
  // Each prompt names the key F. The plate is 2 m from the west wall and 1.8 m from the south wall.
  for (const o of W.MAP.objects) assert.match(o.prompt, /^F: /);
  assert.deepEqual([plate.x, plate.z, plate.size], [-2, 1.2, 1.2]);
  const S = W.create(3);
  // The adventurer presses the plate and does not lock it.
  go(S, -2, 1.2);
  assert.equal(S.plate.pressed, true);
  go(S, -0.5, 1.2);
  assert.deepEqual([S.plate.pressed, S.plate.locked], [false, false]);
  assert.deepEqual(take(...all), [{ t: 'plate-down', id: 'plate' }, { t: 'plate-up', id: 'plate' }]);
  // The slab in the east wall of the chamber is closed, and the door of the Draught Room too.
  assert.equal(W.blocked(3.15, -9.8, R, S), true);
  assert.equal(W.blocked(10.95, -9.8, R, S), true);
  // The adventurer takes the lantern, and the Listener wakes.
  toLantern(S);
  stare(S); run(S, { use: true }); for (let i = 0; i < 90; i++) { stare(S); run(S, {}); }
  assert.equal(S.listener.awake, true);
  // The adventurer goes back to the first room with the look on the Listener, to the place south of the plate.
  for (const [x, z] of [[0, -8], [0, -2.6], [-2, -2], [-2, 2.6]]) go(S, x, z, stare);
  assert.equal(S.over, null);
  assert.equal(S.listener.locked, false);
  take(...all);
  // The adventurer turns the back. The Listener walks to the adventurer, over the plate. The plate locks it before it reaches the adventurer.
  face(S, 180); run(S, {}, 150);
  assert.equal(S.over, null);
  assert.equal(S.listener.locked, true);
  assert.equal(S.plate.locked, true);
  assert.ok(Math.hypot(S.listener.x - plate.x, S.listener.z - plate.z) <= plate.radius + 1e-9);
  assert.ok(Math.hypot(S.listener.x - S.x, S.listener.z - S.z) > L.reach);
  const events = take(...all);
  assert.deepEqual(events.slice(0, 2), [{ t: 'lock', id: 'plate', actor: 'listener' }, { t: 'gate', id: 'slab-east' }]);
  assert.deepEqual(events.slice(2), [{ t: 'gate-move', id: 'slab-east' }, { t: 'gate-open', id: 'slab-east' }]);
  assert.equal(S.gates['slab-east'], 3.5);
  // The locked Listener stands still, also with no look at it and with the adventurer next to it. It stays solid.
  const at = [S.listener.x, S.listener.z];
  go(S, S.listener.x, S.listener.z + 0.55);
  face(S, 180); run(S, {}, 120);
  assert.equal(S.over, null);
  assert.deepEqual([S.listener.x, S.listener.z], at);
  assert.equal(W.blocked(at[0], at[1], R, S), true);
  // The slab is open. The adventurer goes through the chamber and the east passage into the Draught Room, with the lantern.
  assert.equal(W.blocked(3.15, -9.8, R, S), false);
  for (const [x, z] of [[-0.8, 2.4], [1.5, 1], [1.5, -2], [0, -2.6], [0, -8], [0, -9.8], [4, -9.8], [5.6, -9.8]]) go(S, x, z);
  assert.deepEqual(S.carried, ['lantern']);
  assert.equal(S.dark, false);
  // At the shelf, "use" puts the lantern down. Then the lantern is in range, with the prompt to take it.
  go(S, 5.6, -8.6);
  assert.equal(S.near, 'shelf');
  take(...all);
  run(S, { use: true }); run(S, {});
  assert.deepEqual(S.carried, []);
  assert.deepEqual(S.placed, { lantern: 'shelf' });
  assert.equal(S.near, 'lantern');
  assert.deepEqual(W.placeOf(S, W.MAP.objects.find(o => o.id === 'lantern')), { x: 5, y: 1, z: -8.2 });
  assert.deepEqual(take(...all), [{ t: 'set', id: 'lantern', on: 'shelf' }]);
  // More than 3 m from the lantern, the adventurer is in the dark.
  go(S, 5.6, -9.8); go(S, 6.6, -9.8);
  assert.equal(S.dark, false);
  go(S, 8, -9.8);
  assert.equal(S.dark, true);
  // The north pit. The adventurer falls in, cannot go out to the east, the north or the south, and climbs out to the west.
  go(S, 6.6, -9.8); go(S, 6.6, -11);
  assert.equal(S.pit, 'pit-north');
  face(S, 90); run(S, { f: 1 }, 60);
  assert.ok(S.x < 7.4 && S.pit === 'pit-north', 'the east edge is a wall');
  face(S, 0); run(S, { f: 1 }, 60); face(S, 180); run(S, { f: 1 }, 90);
  assert.equal(S.pit, 'pit-north');
  face(S, 270); run(S, { f: 1 }, 60);
  assert.equal(S.pit, null);
  assert.ok(S.x < 5.8);
  assert.deepEqual(take('fall', 'climb'), [{ t: 'fall', id: 'pit-north' }, { t: 'climb', id: 'pit-north' }]);
  // The way of the chalk marks goes between the pits to the pedestals. The north and the middle pedestal do nothing.
  for (const [x, z] of [[5.3, -9.8], [8, -9.8], [8, -10.6], [9.6, -10.6]]) go(S, x, z);
  assert.equal(S.pit, null);
  assert.equal(S.near, 'pedestal-north');
  run(S, { use: true });
  go(S, 9.6, -9.8);
  assert.equal(S.near, 'pedestal-middle');
  run(S, { use: true });
  assert.equal(S.gates['door-draught'], null);
  assert.deepEqual(take('latch', 'clack', 'gate'), [{ t: 'clack', id: 'pedestal-north' }, { t: 'clack', id: 'pedestal-middle' }]);
  // The south pedestal is the latch. The door slides open in 2 seconds.
  go(S, 9.6, -8.3);
  assert.equal(S.near, 'pedestal-south');
  assert.equal(S.dark, true);
  run(S, { use: true });
  assert.deepEqual(take('latch', 'clack', 'gate', 'gate-move'), [{ t: 'latch', id: 'pedestal-south' }, { t: 'gate', id: 'door-draught' }, { t: 'gate-move', id: 'door-draught' }]);
  run(S, {}, 30);
  assert.equal(W.blocked(10.95, -9.8, R, S), true, 'the door is not open after 1 second');
  run(S, {}, 35);
  assert.equal(W.blocked(10.95, -9.8, R, S), false);
  assert.equal(S.near, null, 'the latch has no more use');
  // Behind the door is an undefined area. "Use" there ends the run with "unknown".
  go(S, 9.6, -9.8); go(S, 11.7, -9.8);
  assert.equal(S.leaving, 'dark-east');
  assert.equal(W.zonePrompt(W.MAP.zones.find(q => q.id === 'dark-east')), 'F: Go into the dark');
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'unknown');
});

for (const n of [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59]) test(`world ${n}: the south pit is at the latch, the lantern goes back in the hand, and a new run starts closed`, async () => {
  const W = await import(`../worlds/${n}/core.js`);
  const { run, face, go, take } = w5(W);
  const R = W.PLAYER.radius;
  // The test puts the adventurer in the Draught Room with the lantern. The way there has its own test.
  const S = W.create(5);
  Object.assign(S, { x: 5.6, z: -9.8 });
  S.carried = ['lantern']; S.flags.took = true;
  Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  S.plate.locked = true; S.gates['slab-east'] = 3.5;
  assert.equal(W.audit(S), '');
  // With the lantern in the hand, the adventurer is not in the dark at any place.
  go(S, 8, -9.8);
  assert.equal(S.dark, false);
  // The south pit is in front of the south pedestal. From its wooden floor, the latch is in range.
  go(S, 8, -8.6);
  assert.equal(S.pit, 'pit-south');
  assert.equal(S.near, 'pedestal-south');
  face(S, 90); run(S, { f: 1 }, 60);
  assert.equal(S.pit, 'pit-south');
  assert.ok(S.x < 8.6 - R * 0.9, `the pedestal stands in the pit and stops the adventurer, at x ${S.x}`);
  go(S, 7.6, -8.6); face(S, 270); run(S, { f: 1 }, 30);
  assert.equal(S.pit, null);
  // The adventurer sets the lantern down and takes it again. The Listener stays locked.
  go(S, 7, -8.6); go(S, 5.6, -8.6);
  run(S, { use: true }); run(S, {});
  assert.deepEqual([S.carried, S.placed], [[], { lantern: 'shelf' }]);
  run(S, { use: true }); run(S, {});
  assert.deepEqual([S.carried, S.placed], [['lantern'], {}]);
  assert.equal(S.near, 'shelf');
  assert.equal(S.listener.locked, true);
  assert.deepEqual(take('set', 'take', 'wake'), [{ t: 'set', id: 'lantern', on: 'shelf' }, { t: 'take', id: 'lantern' }]);
  // The audit finds a state that does not agree.
  const B = W.create(1);
  B.plate.locked = true;
  assert.match(W.audit(B), /does not agree/);
  // A new run starts with the plate up, the gates closed, the lantern at its first place and no pit.
  const N = W.create(9);
  assert.deepEqual([N.plate, N.placed, N.pit, N.dark], [{ pressed: false, locked: false }, {}, null, false]);
  // Each gate of the map is closed. World 20 has a third gate, the service door.
  assert.deepEqual(Object.keys(N.gates), W.MAP.gates.map(g => g.id));
  assert.ok(Object.keys(N.gates).includes('slab-east') && Object.keys(N.gates).includes('door-draught'));
  assert.ok(Object.values(N.gates).every(v => v === null));
  assert.equal(N.listener.locked, false);
  // Wrong parts of the state do not break a step.
  for (const k of ['plate', 'gates', 'placed', 'pit']) { const X = W.create(2); X[k] = k === 'pit' ? 'no-pit' : null; assert.doesNotThrow(() => W.step(X, { f: 1, use: true }, DT)); assert.equal(W.audit(X), ''); }
});

test('world 13: coal marks each pit and the latch in the dark, and a drawing above the shelf shows where the lantern goes', async () => {
  const W = await import('../worlds/13/core.js'), O = await import('../worlds/12/core.js');
  const { run, go } = w5(W);
  // Each pit has a seam of coal. Its place and its size are as in world 12.
  assert.deepEqual(W.MAP.pits.map(p => p.coal), [true, true]);
  assert.deepEqual(W.MAP.pits.map(({ coal, ...p }) => p), O.MAP.pits);
  // Among the pedestals, only the latch has veins.
  assert.deepEqual(W.MAP.objects.filter(o => o.veins).map(o => o.id), ['pedestal-south']);
  assert.deepEqual(W.MAP.objects.filter(o => o.opens).map(o => o.id), ['pedestal-south']);
  // The drawing is on the west wall, directly above the place of the lantern on the shelf, and it has no words.
  const sign = W.MAP.texts.find(t => t.id === 'chalk-shelf'), shelf = W.MAP.objects.find(o => o.id === 'shelf');
  assert.deepEqual(sign.signs, ['lamp', 'arrow-down']);
  assert.equal(sign.lines, undefined);
  assert.deepEqual([sign.z, sign.face], [shelf.z, 'east']);
  assert.ok(sign.y - sign.width / 8 > shelf.y + 0.3, 'the drawing is above the lantern on the shelf');
  assert.equal(W.blocked(sign.x - 0.1, sign.z), true, 'the drawing is on a wall');
  // The words of Orla Venn are the same as in world 12.
  assert.deepEqual(W.MAP.texts.filter(t => t.lines).map(t => t.lines), O.MAP.texts.filter(t => t.lines).map(t => t.lines));
  // The coal shows in the dark only: the state "dark" is true more than 3 m from the lantern on the shelf, in the Draught Room.
  const S = W.create(5);
  Object.assign(S, { x: 5.6, z: -8.6 });
  S.carried = ['lantern']; S.flags.took = true;
  Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  S.plate.locked = true; S.gates['slab-east'] = 3.5;
  run(S, {}); assert.equal(S.dark, false);
  run(S, { use: true }); go(S, 5.6, -9.8); go(S, 7.2, -9.8);
  assert.equal(S.dark, false, 'near the lantern, the adventurer is not in the dark');
  go(S, 8.2, -9.8);
  assert.equal(S.dark, true);
  // From this place between the pits, each pit and the latch are near: the coal on them is in view at a short distance.
  for (const p of W.MAP.pits) assert.ok(Math.hypot((p.x0 + p.x1) / 2 - S.x, (p.z0 + p.z1) / 2 - S.z) < 2.5);
  // With the lantern in the hand again, the adventurer is not in the dark.
  go(S, 5.6, -9.8); go(S, 5.6, -8.6); run(S, { use: true }); run(S, {});
  assert.deepEqual(S.carried, ['lantern']);
  go(S, 5.6, -9.8); go(S, 8.2, -9.8);
  assert.equal(S.dark, false);
});

test('world 14: the drawing above the shelf is a small lantern with no arrow, and all other things are as in world 13', async () => {
  const W = await import('../worlds/14/core.js'), O = await import('../worlds/13/core.js');
  const sign = W.MAP.texts.find(t => t.id === 'chalk-shelf'), shelf = W.MAP.objects.find(o => o.id === 'shelf');
  // Only a lantern: no arrow and no words.
  assert.deepEqual(sign.signs, ['lamp']);
  assert.equal(sign.lines, undefined);
  // The view draws the lantern 132 points wide on a canvas of 256 points in height. Thus the drawn lantern is 0.3 m wide.
  const canvasWidth = Math.round(256 * sign.width / sign.height);
  assert.ok(canvasWidth >= 150, 'the lantern fits on the canvas');
  assert.ok(Math.abs(132 / canvasWidth * sign.width - 0.3) < 0.005);
  // It is directly above the shelf, on the west wall. Its foot, at 212 of 256 points from the top, is 0.3 m above the top of the shelf.
  assert.deepEqual([sign.x, sign.z, sign.face], [4.8, shelf.z, 'east']);
  const foot = sign.y + sign.height / 2 - sign.height * 212 / 256;
  assert.ok(Math.abs(foot - (shelf.y + 0.3)) < 0.005, `the foot is at ${foot}`);
  // All other parts of the map are the same as in world 13.
  const rest = M => JSON.stringify({ ...M, texts: M.texts.filter(t => t.id !== 'chalk-shelf') });
  assert.equal(rest(W.MAP), rest(O.MAP));
  assert.deepEqual(W.ENDINGS, O.ENDINGS);
  // The same inputs give the same run in the two worlds.
  const play = C => { const S = C.create(42); for (let i = 0; i < 400; i++) C.step(S, { f: Math.sin(i / 9), s: Math.cos(i / 7), turn: Math.sin(i / 30), use: i % 40 === 0, quarter: i % 55 === 0 ? 1 : 0 }, DT); return JSON.stringify({ ...S, world: 0 }); };
  assert.equal(play(W), play(O));
});

test('world 15: a door frame with daylight closes the entrance passage, and only F in the exit ends the run there', async () => {
  const W = await import('../worlds/15/core.js');
  const { run, face, go, take } = w5(W);
  const R = W.PLAYER.radius, door = 3.3, solid = id => W.MAP.solids.find(s => s.id === id);
  // The frame: its back is 3 m from the doorway. Each jamb is 0.2 m wide and 0.2 m deep, and the lintel is 0.2 m high.
  const west = solid('frame-west'), east = solid('frame-east'), lintel = solid('frame-lintel'), plane = solid('daylight');
  for (const j of [west, east]) assert.deepEqual([+(j.x1 - j.x0).toFixed(3), +(j.z1 - j.z0).toFixed(3), +(j.z1 - door).toFixed(3)], [0.2, 0.2, 3]);
  assert.deepEqual([+(east.x0 - west.x1).toFixed(3), lintel.y0, +(lintel.y1 - lintel.y0).toFixed(3)], [0.8, 2.2, 0.2]);
  assert.equal(+(plane.z0 - door).toFixed(3), 3);
  assert.deepEqual(plane.opening, { x0: -0.4, x1: 0.4, y0: 0, y1: 2.2 });
  // The light of the daylight: 2.6 m from the doorway, in the middle, 2 m high, with a reach of 2.5 m.
  const light = W.MAP.lights.find(l => l.id === 'daylight');
  assert.deepEqual([light.x, light.y, +(light.z - door).toFixed(3), light.reach], [0, 2, 2.6, 2.5]);
  // The exit starts 2.3 m from the doorway and is 0.7 m long. The entrance passage has no undefined area.
  const exit = W.MAP.zones.find(q => q.id === 'exit');
  assert.deepEqual([+(exit.z0 - door).toFixed(3), +(exit.z1 - exit.z0).toFixed(3), exit.prompt], [2.3, 0.7, 'F: Leave the dungeon']);
  assert.deepEqual(W.MAP.zones.filter(q => q.undefined).map(q => q.id), ['dark-east']);
  // The adventurer walks south into the light for 10 seconds. No step ends the run, and no step goes past the plane.
  const S = W.create(3);
  face(S, 180);
  let wind = 0, far = 0;
  for (let i = 0; i < 300; i++) {
    run(S, { f: 1 });
    assert.equal(S.over, null);
    assert.ok(S.z + R <= plane.z0 + 1e-9, `z is ${S.z}`);
    // The text shows from the start of the exit up to the frame.
    assert.equal(S.leaving, S.z >= exit.z0 ? 'exit' : null);
    far = Math.max(far, S.z);
  }
  assert.ok(Math.abs(far + R - plane.z0) < 0.05, 'in the middle of the frame, the body of the adventurer gets to the plane');
  // The wind sounds one time, when the centre of the adventurer is within 0.5 m of the plane.
  const winds = take('wind', 'over');
  assert.deepEqual(winds, [{ t: 'wind', id: 'daylight', seconds: 2 }]);
  go(S, 0, 4.5); face(S, 180); run(S, { f: 1 }, 90);
  assert.deepEqual(take('wind', 'over'), [], 'the wind does not sound a second time');
  // At the side of the passage, a jamb stops the adventurer 0.2 m earlier. The text still shows.
  go(S, 0, 5); go(S, 0.3, 5); face(S, 180); run(S, { f: 1 }, 90);
  assert.ok(S.z > 5.7 && S.z < 5.9 && S.z < far - 0.1, `at the jamb, z is ${S.z}`);
  assert.equal(S.leaving, 'exit');
  // A quarter turn and a wait do not end the run. F ends it with "exit".
  run(S, { quarter: 1 }); run(S, {}, 60);
  assert.equal(S.over, null);
  run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.deepEqual(take('over'), [{ t: 'over', reason: 'exit' }]);
  // A new run has no wind yet: before the first step near the plane, the flag is not set.
  assert.equal(W.create(4).flags.wind, undefined);
  // The undefined area behind the door of the Draught Room. The adventurer walks into its end for 5 seconds:
  // the run goes on, and the text stays. F ends the run with "unknown".
  const D = W.create(5);
  Object.assign(D, { x: 10.2, z: -9.8 });
  D.carried = ['lantern']; D.flags.took = true;
  Object.assign(D.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  D.plate.locked = true; D.gates['slab-east'] = 3.5; D.gates['door-draught'] = 2;
  assert.equal(W.audit(D), '');
  const dark = W.MAP.zones.find(q => q.id === 'dark-east');
  face(D, 90);
  for (let i = 0; i < 150; i++) { run(D, { f: 1 }); assert.equal(D.over, null); if (D.x >= dark.x0) assert.equal(D.leaving, 'dark-east'); }
  assert.ok(D.x > 11.9 && D.x + R <= W.MAP.bounds.x1 + 1e-9);
  assert.equal(W.zonePrompt(dark), 'F: Go into the dark');
  run(D, { use: true });
  assert.equal(D.over, 'unknown');
  assert.equal(W.ENDINGS.unknown.title, 'You went into the dark.');
});

// World 16: a state in the Draught Room at the open east door, with the Listener locked. The way there has its own tests (worlds 12 to 15).
function atGalleryDoor(W, lantern) {
  const S = W.create(5);
  Object.assign(S, { x: 10.2, z: -9.8 });
  S.flags.took = true;
  if (lantern === 'hand') S.carried = ['lantern']; else S.placed = { lantern: 'shelf' };
  Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  S.plate.locked = true; S.gates['slab-east'] = 3.5; S.gates['door-draught'] = 2;
  // The three eyes are open and the north slab is down, so the way back to the first room is free.
  S.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind };
  assert.equal(W.audit(S), '');
  return S;
}

test('world 16: the Survey Gallery is behind the east door, with the survey sheet, the plug and the way into the dark', async () => {
  const W = await import('../worlds/16/core.js');
  const { run, face, go, take } = w5(W);
  const R = W.PLAYER.radius, floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id);
  // The passage is 1.2 m wide and 1.5 m long behind the wall. The gallery is 5 m by 8 m, and the passage meets the middle of its west wall.
  const door = solid('door-draught'), pass = floor('passage-gallery'), hall = floor('gallery');
  assert.deepEqual([+(pass.z1 - pass.z0).toFixed(2), +(pass.x1 - door.x1).toFixed(2)], [1.2, 1.5]);
  assert.deepEqual([+(hall.x1 - hall.x0).toFixed(2), +(hall.z1 - hall.z0).toFixed(2), hall.x0], [5, 8, pass.x1]);
  assert.equal(+((hall.z0 + hall.z1) / 2).toFixed(2), +((pass.z0 + pass.z1) / 2).toFixed(2));
  // The door of the Draught Room is in the east wall, as before. The old undefined area behind it is gone.
  assert.ok(door.x0 === 10.8 && door.x1 - door.x0 < door.z1 - door.z0);
  assert.deepEqual(W.MAP.zones.map(q => q.id), ['exit', 'dark-gallery']);
  // The table, the vents and the plug have the sizes of the change text.
  const table = solid('survey-table'), plug = solid('shaft-plug');
  assert.deepEqual([+(table.x1 - table.x0).toFixed(2), +(table.z1 - table.z0).toFixed(2), table.y1], [1.4, 0.9, 0.9]);
  assert.deepEqual([+((table.x0 + table.x1) / 2).toFixed(2), +((table.z0 + table.z1) / 2).toFixed(2)], [+((hall.x0 + hall.x1) / 2).toFixed(2), +((hall.z0 + hall.z1) / 2).toFixed(2)]);
  assert.deepEqual([+(plug.x1 - plug.x0).toFixed(2), plug.y1, plug.z1, +((plug.x0 + plug.x1) / 2).toFixed(2)], [1.4, 2.4, hall.z0, 15.1]);
  assert.deepEqual(W.MAP.vents.map(v => [v.x, v.z, v.w, v.h]), [[17.6, -11.8, 0.4, 0.2], [17.6, -9.8, 0.4, 0.2], [17.6, -7.8, 0.4, 0.2]]);
  assert.ok(W.MAP.vents[1].y > 2.2, 'the middle vent is above the archway');
  const coal = W.MAP.lights.find(l => l.id === 'coal-lump');
  assert.equal(coal.reach, 2.5);
  // The adventurer walks from the door into the gallery with no lantern in the hand, and around the table.
  const S = atGalleryDoor(W, 'shelf');
  go(S, 13.2, -9.8);
  assert.equal(S.dark, true, 'the gallery is always dark');
  assert.equal(S.lamp.lit, true, 'the lantern on the shelf stays lit');
  // The table stops the adventurer. Within 1.8 m, F opens the survey sheet.
  face(S, 90); run(S, { f: 1 }, 60);
  assert.ok(S.x < table.x0 - R + 0.06 && S.x > table.x0 - R - 0.1, `the table stops the adventurer at x ${S.x}`);
  assert.equal(S.near, 'survey-sheet');
  run(S, { use: true });
  assert.equal(S.reading, 'survey-sheet');
  const sheet = W.MAP.objects.find(o => o.id === 'survey-sheet');
  assert.deepEqual([sheet.title, sheet.range, sheet.prompt], ['Orla’s survey sheet', 1.8, 'F: Read']);
  assert.equal(sheet.text.join(' '), 'The draught blows from a deep shaft to the north. My lamp dies at the threshold, so I work by phosphor coal. Tomorrow I break the seal on the shaft—and unbar the south service door back to the entry hall so I need not pass that stone thing again. O.V.');
  run(S, { use: true });
  assert.equal(S.reading, null);
  // The plug in the north wall is a wall, with no prompt.
  go(S, 13.6, -11.5); go(S, 15.1, -11.5); face(S, 0); run(S, { f: 1 }, 90);
  assert.ok(Math.abs(S.z - R - plug.z1) < 0.06, `the plug stops the adventurer at z ${S.z}`);
  assert.equal(S.near, null);
  run(S, { use: true }); run(S, {}, 5);
  assert.equal(S.over, null);
  // The archway in the east wall is open. Behind it is the undefined area: the text shows, a walk into its end does not end the run, and F does.
  go(S, 16.8, -11.5); go(S, 16.8, -9.8); face(S, 90);
  const dark = W.MAP.zones.find(q => q.id === 'dark-gallery');
  for (let i = 0; i < 120; i++) { run(S, { f: 1 }); assert.equal(S.over, null); if (S.x >= dark.x0) assert.equal(S.leaving, 'dark-gallery'); }
  assert.ok(S.x > 18.7 && S.x + R <= W.MAP.bounds.x1 + 1e-9);
  assert.equal(+(W.MAP.bounds.x1 - solid('gallery-east-lintel').x1).toFixed(2), 1.2);
  assert.equal(W.zonePrompt(dark), 'F: Go into the dark');
  take('over');
  run(S, { use: true });
  assert.equal(S.over, 'unknown');
  // No passage goes from the gallery to the first room in this world: the south and the west wall are closed, apart from the passage to the Draught Room.
  for (const z of [-13, -12, -11.5, -8, -7, -6.5]) assert.equal(W.blocked(hall.x0 - 0.1, z, R, S), true);
  for (const x of [13, 14, 15, 16, 17]) assert.equal(W.blocked(x, hall.z1 + 0.1, R, S), true);
});

test('world 16: the draught blows the carried lantern out at the threshold, and a torch in the first room lights it again', async () => {
  const W = await import('../worlds/16/core.js');
  const { run, go, take } = w5(W);
  const hall = W.MAP.floors.find(f => f.id === 'gallery');
  const S = atGalleryDoor(W, 'hand');
  // In the passage, the lantern burns. At the first step on the floor of the gallery, the draught blows it out, one time.
  go(S, 12.4, -9.8);
  assert.equal(S.lamp.lit, true);
  assert.deepEqual(take('blow-out', 'relight'), []);
  go(S, 13.2, -9.8);
  assert.equal(S.lamp.lit, false);
  assert.deepEqual(take('blow-out', 'relight'), [{ t: 'blow-out', id: 'lantern' }]);
  assert.equal(S.dark, true);
  // The lantern stays in the hand, and it does not light again in the gallery or in the Draught Room.
  assert.deepEqual(S.carried, ['lantern']);
  go(S, 10.2, -9.8);
  assert.ok(S.x < hall.x0);
  assert.equal(S.lamp.lit, false);
  assert.equal(S.dark, true, 'in the Draught Room with an unlit lantern, the adventurer is in the dark');
  // The unlit lantern can stand on the shelf. It stays unlit, and the adventurer stays in the dark also next to it.
  for (const [x, z] of [[9.6, -9.8], [9.6, -10.6], [8, -10.6], [8, -9.8], [5.6, -9.8], [5.6, -8.6]]) go(S, x, z);
  assert.equal(S.near, 'shelf');
  run(S, { use: true }); run(S, {});
  assert.deepEqual([S.placed, S.lamp.lit, S.dark], [{ lantern: 'shelf' }, false, true]);
  run(S, { use: true }); run(S, {});
  assert.deepEqual(S.carried, ['lantern']);
  // The adventurer carries it back to the first room. More than 1.5 m from a torch, it stays unlit. Within 1.5 m, it lights again, one time.
  for (const [x, z] of [[5.6, -9.8], [0, -9.8], [0, -2.6], [1.5, -2], [1.5, 0.9]]) go(S, x, z);
  assert.equal(S.dark, false);
  assert.equal(S.lamp.lit, false);
  go(S, 2.2, 0.9);
  assert.ok(Math.hypot(S.x - 3.9, S.z) > 1.5);
  assert.equal(S.lamp.lit, false);
  go(S, 2.8, 0.5);
  assert.ok(Math.hypot(S.x - 3.9, S.z) <= 1.5);
  assert.equal(S.lamp.lit, true);
  assert.deepEqual(take('blow-out', 'relight'), [{ t: 'relight', id: 'lantern' }]);
  assert.equal(W.audit(S), '');
  // The west torch lights it too.
  const T = atGalleryDoor(W, 'hand');
  go(T, 13.2, -9.8);
  assert.equal(T.lamp.lit, false);
  Object.assign(T, { x: -2.8, z: -0.5 });
  run(T, {});
  assert.equal(T.lamp.lit, true);
  // A new run starts with a lit lantern at its first place. A wrong part of the state does not break a step.
  const N = W.create(9);
  assert.deepEqual(N.lamp, { lit: true });
  N.lamp = null;
  assert.doesNotThrow(() => W.step(N, { f: 1 }, DT));
  assert.equal(W.audit(N), '');
});

test('world 18: the map has the form of the lantern, and the rules are those of world 17', async () => {
  const W = await import('../worlds/18/core.js'), O = await import('../worlds/17/core.js');
  const lamp = W.MAP.objects.find(o => o.id === 'lantern'), old = O.MAP.objects.find(o => o.id === 'lantern'), shelf = W.MAP.objects.find(o => o.id === 'shelf');
  const m = lamp.model, sum = (...n) => +n.reduce((a, b) => a + b, 0).toFixed(3);
  // The model: a base of 0.2 m by 0.03 m, posts of 0.02 m by 0.15 m, a roof of 0.04 m and a ring of 0.06 m. The total height is 0.24 m.
  assert.deepEqual([m.base, m.post, m.roof, m.ring[0]], [[0.2, 0.03], [0.02, 0.15], 0.04, 0.06]);
  assert.equal(sum(m.base[1], m.post[1], m.roof, m.ring[1]), 0.24);
  // The panes, the eye in the soot, the flame, the glow and the light.
  assert.deepEqual([m.pane, m.eye, m.flame, m.halo, m.color, m.flicker], [0.25, 0.06, [0.03, 0.06], 0.4, '#ffb060', 0.07]);
  assert.ok(m.eye < m.base[0] - 2 * m.post[0], 'the eye is narrower than a pane');
  assert.ok(m.flame[1] < m.post[1], 'the flame is lower than the cage');
  // The soot pane looks into the room: south in the Listening Chamber, where the wall is to the north, and east on the shelf at the west wall.
  assert.deepEqual([m.soot, shelf.soot], ['south', 'east']);
  assert.equal(W.blocked(lamp.x, lamp.z - 0.6), true, 'a wall is to the north of the lantern');
  assert.equal(W.blocked(shelf.x - 0.3, shelf.z), true, 'a wall is to the west of the shelf');
  // The hand: 0.35 m to the right, 0.35 m below and 0.5 m in front of the eye. The nearest place of the lantern is in the circle of the adventurer.
  assert.deepEqual(lamp.hand, { right: 0.35, down: 0.35, front: 0.5, bob: 0.015, swing: 5, lag: 0.1, rest: 1 });
  assert.ok(Math.hypot(lamp.hand.right, lamp.hand.front) * 0.28 + 0.15 <= W.PLAYER.radius + 0.03);
  assert.ok(lamp.hand.down < W.PLAYER.eye);
  // The end of the flame, and its new start.
  assert.deepEqual(lamp.out, { ember: 0.01, fade: 3, smoke: 10, rise: 0.3, clear: 2, grow: 0.4 });
  // No rule changed: the reach, the range, the place and the text of the lantern are the same, and each other part of the map is the same.
  assert.deepEqual([lamp.reach, lamp.carry, lamp.range, lamp.prompt, lamp.x, lamp.z], [3, 5, 1.5, 'F: Take the lantern', old.x, old.z]);
  const rest = M => JSON.stringify({ ...M, objects: M.objects.map(({ model, hand, out, soot, ...o }) => o) });
  assert.equal(rest(W.MAP), rest(O.MAP));
  assert.deepEqual(W.ENDINGS, O.ENDINGS);
  // The same inputs give the same run in the two worlds, also with the lantern in the hand and the draught.
  const play = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 500; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return JSON.stringify({ ...S, world: 0 });
  };
  assert.equal(play(W), play(O));
});

test('world 20: the service passage goes from the gallery to a barred door in the first room, and F lifts the bar', async () => {
  const W = await import('../worlds/20/core.js');
  const { run, face, go, take } = w5(W);
  const R = W.PLAYER.radius, floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id);
  const hall = floor('gallery'), south = floor('service-south'), west = floor('service-west'), door = solid('service-door'), room = floor('room');
  // The doorway is in the south wall of the gallery, 0.6 m from the west wall: 1.2 m wide and 2.1 m high.
  assert.deepEqual([+(south.x0 - hall.x0).toFixed(2), +(south.x1 - south.x0).toFixed(2), south.z0, solid('gallery-south-lintel').y0], [0.6, 1.2, hall.z1, 2.1]);
  // The passage is 1.2 m wide and 2.5 m high. It goes 7.3 m south, to the middle line of the west part, and then 9.2 m west, to the wall of the first room.
  const mid = (west.z0 + west.z1) / 2;
  assert.deepEqual([+(mid - hall.z1).toFixed(2), +(south.x0 - room.x1).toFixed(2), +(west.z1 - west.z0).toFixed(2), south.height, west.height], [7.3, 9.2, 1.2, 2.5, 2.5]);
  assert.equal(+(mid - hall.z1 + south.x0 - room.x1).toFixed(2), 16.5);
  // The door is in the east wall of the first room, 1.5 m north of the south wall: 1.2 m wide and 2.1 m high. Its west face is the face of the wall.
  assert.deepEqual([door.x0, +(room.z1 - (door.z0 + door.z1) / 2).toFixed(2), +(door.z1 - door.z0).toFixed(2), door.y1], [room.x1, 1.5, 1.2, 2.1]);
  // The door is south of the east eye and the east torch.
  const eye = W.MAP.eyes.find(e => e.id === 'eye-east'), torch = W.MAP.lights.find(l => l.id === 'torch-east');
  assert.ok(door.z0 > eye.z + 0.25 && door.z0 > torch.z);
  // From the first room, the door is closed, and it has no text: also directly at the door, and also with F.
  const A = W.create(3);
  go(A, 3.6, 1.5);
  assert.equal(A.near, null);
  face(A, 90); run(A, { f: 1, use: true }, 30);
  assert.ok(A.x <= door.x0 - R + 1e-9, 'the closed door stops the adventurer');
  assert.equal(A.gates['service-door'], null);
  assert.deepEqual(take('latch', 'gate'), []);
  // From the gallery: through the doorway, 7.3 m south, then west to the bar. No text shows on the way.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [13.8, -7], [13.8, -5]]) go(S, x, z);
  assert.equal(S.lamp.lit, false, 'the draught of the gallery blew the lantern out');
  assert.equal(S.dark, false, 'the passage is not the dark of the rules');
  go(S, 13.8, 1.5); go(S, 6.5, 1.5);
  assert.equal(S.near, null);
  // The walls of the passage stop the adventurer at its corner and at its sides.
  assert.equal(W.blocked(13.8, 2.3, R, S), true);
  assert.equal(W.blocked(10, 0.7, R, S), true);
  assert.equal(W.blocked(10, 2.3, R, S), true);
  // Within 1.5 m of the bar, the text shows. The closed door stops the adventurer.
  go(S, 5.5, 1.5);
  assert.equal(S.near, 'service-bar');
  assert.equal(W.MAP.objects.find(o => o.id === 'service-bar').prompt, 'F: Lift bar');
  face(S, 270); run(S, { f: 1 }, 40);
  assert.ok(S.x >= door.x1 + R - 1e-9 && S.x < door.x1 + R + 0.1, `the door stops the adventurer at x ${S.x}`);
  // F lifts the bar. The door needs 1.4 seconds, and then it is open for the rest of the run.
  take('latch', 'gate', 'gate-move', 'gate-open', 'clack');
  run(S, { use: true });
  assert.deepEqual(take('latch', 'gate', 'clack'), [{ t: 'latch', id: 'service-bar' }, { t: 'gate', id: 'service-door' }]);
  assert.equal(S.near, null, 'the bar has no more use');
  run(S, {}, 30);
  assert.equal(W.blocked(4.05, 1.5, R, S), true, 'the door is not open after 1 second');
  run(S, {}, 15);
  assert.equal(W.blocked(4.05, 1.5, R, S), false);
  assert.deepEqual(take('gate-move', 'gate-open'), [{ t: 'gate-move', id: 'service-door' }, { t: 'gate-open', id: 'service-door' }]);
  run(S, { use: true }, 3);
  assert.deepEqual(take('latch', 'gate', 'clack'), [], 'F at the open door does nothing');
  // The adventurer walks into the first room, south of the east torch. The torch lights the lantern again.
  go(S, 3.4, 1.5);
  assert.ok(S.x < room.x1);
  go(S, 3, 0.9);
  assert.equal(S.lamp.lit, true);
  // The adventurer leaves by the entrance.
  for (const [x, z] of [[0, 2.5], [0, 6]]) go(S, x, z);
  assert.equal(S.leaving, 'exit');
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  // The loop in the other direction: with the door open, a lit lantern stays lit in the passage, and the gallery blows it out.
  const B = W.create(7);
  Object.assign(B, { x: 3, z: 1.5 });
  B.carried = ['lantern']; B.flags.took = true;
  Object.assign(B.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  B.plate.locked = true; B.gates['slab-east'] = 3.5; B.gates['service-door'] = 1.4;
  assert.equal(W.audit(B), '');
  for (const [x, z] of [[6, 1.5], [13.8, 1.5], [13.8, -5.2]]) go(B, x, z);
  assert.equal(B.lamp.lit, true);
  go(B, 13.8, -6.6);
  assert.equal(B.lamp.lit, false);
});

test('world 20: the Listener cannot go into the service passage, also when the door is open', async () => {
  const W = await import('../worlds/20/core.js');
  const { run, face } = w5(W);
  // The Listener is awake and free in the first room, near the open service door. The adventurer is in the passage and looks away from it.
  const S = W.create(11);
  Object.assign(S, { x: 8, z: 1.5 });
  S.carried = ['lantern']; S.flags.took = true;
  Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, x: 2.5, z: 1.5 });
  S.gates['service-door'] = 1.4;
  assert.equal(W.audit(S), '');
  face(S, 90);
  run(S, {}, 300);
  assert.equal(S.over, null);
  assert.equal(S.listener.seen, false);
  assert.ok(S.listener.x < 4 - 0.25, `the Listener is at x ${S.listener.x}`);
  // In the first room, the same Listener walks to an adventurer who looks away.
  const T = W.create(11);
  Object.assign(T, { x: -2, z: -2 });
  T.carried = ['lantern']; T.flags.took = true;
  Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: 2.5, z: 1.5 });
  face(T, 270);
  run(T, {}, 300);
  assert.equal(T.over, 'caught');
});

test('world 21: the chalk map is a plan of the map, with the route of Orla Venn to a stair behind the archway', async () => {
  const W = await import('../worlds/21/core.js');
  const floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id);
  const map = W.MAP.texts.find(t => t.id === 'chalk-map'), P = map.plan, west = floor('service-west'), door = solid('service-door');
  // The map is on the north wall of the west part of the passage: 3 m east of the door, 1.4 m high, 2.6 m wide and 2 m high, below the roof.
  assert.deepEqual([map.x - door.x0, map.y, map.z, map.face, map.width, map.height], [3, 1.4, west.z0, 'south', 2.6, 2]);
  assert.ok(map.y + map.height / 2 < west.height && map.y - map.height / 2 > 0);
  assert.equal(map.lines, undefined, 'the map has no words');
  // The scale is 0.1 m for each metre. The drawing has the place for each floor from west to east, and for 20 m from north to south.
  const x1 = P.x0 + map.width / P.scale, z1 = P.z0 + map.height / P.scale;
  assert.equal(P.scale, 0.1);
  for (const f of W.MAP.floors) assert.ok(f.x0 > P.x0 && f.x1 < x1 && f.z0 > P.z0, `the floor ${f.id} is on the drawing`);
  assert.ok(z1 > floor('passage').z0 + 2.5 && z1 < floor('passage').z1, 'the entrance passage goes to the lower edge');
  // Each line is a part of the edge of a floor. A doorway is a gap.
  const lines = W.planOf(map);
  const covers = (x, z) => lines.some(([ax, az, bx, bz]) => x >= ax - 1e-6 && x <= bx + 1e-6 && z >= az - 1e-6 && z <= bz + 1e-6);
  for (const [x, z, name] of [[4, 0], [-4, 0], [2, -3], [0.6, -5], [-3, -10], [7, -12.3], [12.6, -12], [15, -13.8], [17.6, -7], [14.4, -2], [8, 0.9], [8, 2.1], [15, -5.8]]) assert.equal(covers(x, z), true, `a wall line is at ${x}, ${z}${name || ''}`);
  for (const [x, z] of [[4, 1.5], [0, -3], [0, 3], [0, -7.3], [3, -9.8], [4.8, -9.8], [10.8, -9.8], [12.6, -9.8], [17.6, -9.8], [13.8, -5.8], [13.2, 1.5]]) assert.equal(covers(x, z), false, `a doorway is at ${x}, ${z}`);
  // The entrance is open to the south, and no line closes the way behind the archway. Its side lines go on to the end of the stair.
  assert.equal(covers(0, floor('passage').z1), false);
  assert.equal(covers(floor('dark-gallery').x1, -9.8), false);
  const steps = Array.from({ length: P.stair.steps }, (_, n) => P.stair.x + Array.from({ length: n }, (_, j) => P.stair.first - j * P.stair.less).reduce((a, b) => a + b, 0));
  assert.equal(steps.length, 5);
  assert.ok(steps[0] > floor('gallery').x1 && steps[4] < x1 - 1, 'the stair is behind the archway and on the drawing');
  for (let n = 2; n < 5; n++) assert.ok(steps[n] - steps[n - 1] < steps[n - 1] - steps[n - 2], 'each space is smaller');
  assert.equal(covers(steps[4], floor('dark-gallery').z0), true);
  // The things of the signs are in the map: the plate, the Listener in the north-west corner of the chamber, two pits, the plug and the bar.
  const L = W.MAP.actors[0], room = floor('chamber');
  assert.ok(L.x < (room.x0 + room.x1) / 2 && L.z < (room.z0 + room.z1) / 2);
  assert.deepEqual([W.MAP.plates.length, W.MAP.pits.length, !!solid(P.plug), W.MAP.objects.find(o => o.id === P.bar).opens], [1, 2, true, 'service-door']);
  // The route: from the entrance, through the first room, the chamber, the Draught Room and the gallery, and out through the archway to the stair.
  const at = [];
  for (let n = 0; n + 1 < P.route.length; n++) {
    const [ax, az] = P.route[n], [bx, bz] = P.route[n + 1];
    for (let k = 0; k <= 40; k++) {
      const x = ax + (bx - ax) * k / 40, z = az + (bz - az) * k / 40, f = W.MAP.floors.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1);
      assert.ok(f, `the route is on a floor at ${x.toFixed(2)}, ${z.toFixed(2)}`);
      if (at[at.length - 1] !== f.id) at.push(f.id);
    }
  }
  assert.deepEqual(at, ['passage', 'room', 'passage-north', 'chamber', 'passage-east', 'draught', 'passage-gallery', 'gallery', 'dark-gallery'], 'no dashes come back, and no dashes are in the service passage');
  const end = P.route[P.route.length - 1];
  assert.ok(end[0] > steps[0] && end[0] < steps[4], 'the dashes end on the stair');
  // The route does not go through a pit, the lectern or the survey table.
  for (let n = 0; n + 1 < P.route.length; n++) for (let k = 0; k <= 40; k++) {
    const [ax, az] = P.route[n], [bx, bz] = P.route[n + 1], x = ax + (bx - ax) * k / 40, z = az + (bz - az) * k / 40;
    assert.equal(W.pitAt(x, z), null);
    for (const id of ['lectern', 'survey-table']) { const s = solid(id); assert.ok(!(x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1), `the route is not in the ${id}`); }
  }
});

test('world 21: only the lit lantern shows the chalk map, the sound comes one time, and the stool is solid', async () => {
  const W = await import('../worlds/21/core.js');
  const { run, go, take } = w5(W);
  const R = W.PLAYER.radius, map = W.MAP.texts.find(t => t.id === 'chalk-map'), stool = W.MAP.solids.find(s => s.id === 'stool');
  // The stool is 0.3 m square and 0.4 m high, 0.05 m from the wall, below the middle of the map. The chalk lies on it, and the dust is around it.
  assert.deepEqual([+(stool.x1 - stool.x0).toFixed(2), +(stool.z1 - stool.z0).toFixed(2), stool.y1, +(stool.z0 - map.z).toFixed(2), +((stool.x0 + stool.x1) / 2).toFixed(2)], [0.3, 0.3, 0.4, 0.05, map.x]);
  const lump = W.MAP.props.find(p => p.id === 'chalk-lump'), dust = W.MAP.props.find(p => p.id === 'chalk-dust');
  assert.deepEqual([lump.size, lump.y, dust.size], [0.05, stool.y1, 0.5]);
  assert.ok(lump.x > stool.x0 && lump.x < stool.x1 && lump.z > stool.z0 && lump.z < stool.z1);
  assert.equal(W.MAP.objects.some(o => Math.hypot(o.x - map.x, o.z - 1.1) < 1.5), false, 'the stool has no text for F');
  // The other writings show at all times, as before.
  for (const t of W.MAP.texts) if (t.id !== 'chalk-map') assert.equal(W.chalkShown(W.create(1), t), true);
  // From the gallery, the lantern is not lit. The adventurer passes the stool at a plain wall.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [13.8, -7], [13.8, 1.8], [7.6, 1.8]]) go(S, x, z);
  assert.equal(S.lamp.lit, false);
  assert.equal(W.chalkShown(S, map), false);
  assert.equal(W.blocked(7, 1.5, R, S), true, 'the stool is solid');
  assert.equal(W.blocked(7, 1.6, R, S), false, 'a way is free to the south of the stool');
  go(S, 5.5, 1.8); go(S, 5.2, 1.5);
  assert.equal(S.near, 'service-bar');
  run(S, { use: true }); run(S, {}, 50);
  // In the first room, the torch lights the lantern. The map is within 5 m, but it does not show from the room.
  go(S, 3.4, 1.5); go(S, 3.2, 0.8);
  assert.equal(S.lamp.lit, true);
  assert.ok(Math.hypot(S.x - map.x, S.z - map.z) < map.within);
  assert.equal(W.chalkShown(S, map), false);
  assert.deepEqual(take('chalk'), []);
  // Back in the passage, the map shows, and the sound comes one time.
  go(S, 3.4, 1.5); go(S, 4.6, 1.6);
  assert.equal(W.chalkShown(S, map), true);
  assert.deepEqual(take('chalk'), [{ t: 'chalk', id: 'chalk-map', seconds: 0.6 }]);
  assert.deepEqual([map.fade, map.within], [0.5, 5]);
  // More than 5 m from the centre, the map does not show. It shows again when the adventurer comes back, with no second sound.
  go(S, 12.2, 1.8);
  assert.equal(S.lamp.lit, true);
  assert.equal(W.chalkShown(S, map), false);
  go(S, 11.6, 1.8);
  assert.equal(W.chalkShown(S, map), true, 'the limit is 5 m');
  go(S, 7.6, 1.8);
  assert.equal(W.chalkShown(S, map), true);
  assert.deepEqual(take('chalk'), []);
  // With no lantern in the hand, the wall is plain stone.
  const B = W.create(9);
  Object.assign(B, { x: 7, z: 1.8 });
  B.gates['service-door'] = 1.4;
  assert.equal(W.audit(B), '');
  run(B, {}, 5);
  assert.equal(W.chalkShown(B, map), false);
  assert.deepEqual(take('chalk'), []);
  // The adventurer leaves by the entrance.
  for (const [x, z] of [[4.6, 1.5], [3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
});

test('world 22: the map has a stair of five steps, the camp with its three things, the tally of 26 strokes and one undefined area', async () => {
  const W = await import('../worlds/22/core.js'), O = await import('../worlds/21/core.js');
  const floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id), R = W.PLAYER.radius;
  // The way behind the archway is as before: 1.2 m wide, and 1.2 m east of the wall. Then five steps go down, each 0.3 m long and 0.2 m lower.
  const way = floor('dark-gallery'), steps = [1, 2, 3, 4, 5].map(n => floor('stair-' + n));
  assert.deepEqual(way, O.MAP.floors.find(f => f.id === 'dark-gallery'));
  steps.forEach((f, n) => {
    assert.deepEqual([+(f.x0 - way.x1).toFixed(2), +(f.x1 - f.x0).toFixed(2), f.z0, f.z1, f.level, f.height], [+(0.3 * n).toFixed(2), 0.3, way.z0, way.z1, +(-0.2 * (n + 1)).toFixed(2), 2.2]);
    assert.equal(W.levelAt((f.x0 + f.x1) / 2, -9.8), f.level);
  });
  assert.equal(+(steps[4].x1 - steps[0].x0).toFixed(2), 1.5);
  assert.equal(W.levelAt(steps[0].x0, -9.8), -0.2, 'on the line between two floors, the lower floor counts');
  assert.equal(W.levelAt(0, 0), 0);
  // The camp: 4 m by 3 m, 2.5 m high, 1 m below the gallery. The stair meets the middle of its west wall.
  const camp = floor('camp');
  assert.deepEqual([+(camp.x1 - camp.x0).toFixed(2), +(camp.z1 - camp.z0).toFixed(2), camp.level, camp.height - camp.level], [4, 3, -1, 2.5]);
  assert.equal(+((camp.z0 + camp.z1) / 2).toFixed(2), +((way.z0 + way.z1) / 2).toFixed(2));
  assert.equal(+(camp.x0 - steps[4].x1).toFixed(2), 0.3, 'the wall of the camp is 0.3 m thick');
  assert.equal(W.MAP.lights.some(l => l.kind === 'torch' && l.x > 12), false, 'the camp has no torch');
  // The dish with coal is in the middle of the room, on the floor. It is the same prop as on the survey table, and its light reaches 2.5 m.
  const dish = W.MAP.props.find(p => p.id === 'camp-dish'), table = W.MAP.props.find(p => p.id === 'coal-dish'), glow = W.MAP.lights.find(l => l.id === 'coal-camp');
  assert.deepEqual([dish.kind, dish.size, dish.x, dish.z, dish.y], [table.kind, table.size, (camp.x0 + camp.x1) / 2, +((camp.z0 + camp.z1) / 2).toFixed(2), camp.level]);
  assert.deepEqual([glow.kind, glow.reach, glow.x, glow.z], ['coal', 2.5, dish.x, dish.z]);
  // The bedroll is at the north wall: 1.8 m by 0.6 m and 0.08 m high, with a roll of 0.15 m at its west end. The satchel is at its east end.
  const bed = solid('bedroll'), bag = solid('satchel');
  assert.deepEqual([+(bed.x1 - bed.x0).toFixed(2), +(bed.z1 - bed.z0).toFixed(2), +(bed.y1 - bed.y0).toFixed(2), bed.z0, bed.y0, bed.roll, bed.end], [1.8, 0.6, 0.08, camp.z0, camp.level, 0.15, 'west']);
  assert.deepEqual([+(bag.x1 - bag.x0).toFixed(2), +(bag.z1 - bag.z0).toFixed(2), +(bag.y1 - bag.y0).toFixed(2), bag.y0], [0.35, 0.15, 0.25, camp.level]);
  assert.ok(bag.x0 >= bed.x1 && bag.x0 - bed.x1 < 0.2 && bag.z0 >= bed.z0 && bag.z1 <= bed.z1);
  // Each of the three things is solid, and no thing of the camp has a text for F.
  for (const [x, z] of [[dish.x, dish.z], [(bed.x0 + bed.x1) / 2, (bed.z0 + bed.z1) / 2], [(bag.x0 + bag.x1) / 2, (bag.z0 + bag.z1) / 2]]) assert.equal(W.blocked(x, z, R), true);
  assert.equal(W.MAP.objects.some(o => o.x > 17.6), false);
  // The tally: on the south wall, in its middle, 1.3 m above the floor of the camp. 26 strokes of 0.12 m: five groups of five and one more stroke.
  const tally = W.MAP.texts.find(t => t.id === 'tally'), marks = W.tallyOf(tally);
  assert.deepEqual([tally.x, tally.z, tally.face, +(tally.y - camp.level).toFixed(2), tally.tally.high, tally.lines], [(camp.x0 + camp.x1) / 2, camp.z1, 'north', 1.3, 0.12, undefined]);
  assert.equal(marks.length, 26);
  assert.deepEqual(marks.map(s => s.cross ? 'x' : 'i').join(''), 'iiiix'.repeat(5) + 'i');
  const ups = marks.filter(s => !s.cross);
  for (let n = 1; n < ups.length; n++) assert.equal(+(ups[n].x - ups[n - 1].x).toFixed(3), n % 4 === 0 ? 0.1 : 0.03);
  assert.equal(+(ups[0].x + ups[ups.length - 1].x).toFixed(6), 0, 'the tally is in the middle');
  for (const [n, s] of marks.entries()) if (s.cross) assert.ok(s.x0 < marks[n - 4].x && s.x1 > marks[n - 1].x, 'the fifth stroke goes across the four');
  assert.ok(ups[ups.length - 1].x + 0.05 < tally.width / 2 && tally.tally.high < tally.height);
  // The small lump of coal lies on the floor below the last stroke. The adventurer looks south, so the right is the west.
  const bit = W.MAP.props.find(p => p.id === 'coal-bit');
  assert.deepEqual([bit.size, bit.y, +(tally.x - bit.x).toFixed(3)], [0.05, camp.level, +ups[ups.length - 1].x.toFixed(3)]);
  assert.ok(camp.z1 - bit.z > 0 && camp.z1 - bit.z < 0.2);
  // The archway in the east wall of the camp is 1.2 m wide and 2.2 m high. Behind it, 1.2 m east, is the one undefined area of the world.
  const out = floor('dark-camp'), lintel = solid('camp-east-lintel'), zone = W.MAP.zones.find(q => q.undefined);
  assert.deepEqual([+(out.z1 - out.z0).toFixed(2), +(lintel.y0 - camp.level).toFixed(2), +(out.x1 - lintel.x1).toFixed(2), +((out.z0 + out.z1) / 2).toFixed(2)], [1.2, 2.2, 1.2, +((camp.z0 + camp.z1) / 2).toFixed(2)]);
  assert.deepEqual(W.MAP.zones.map(q => q.id), ['exit', 'dark-camp']);
  assert.deepEqual([zone.x0, zone.x1, W.zonePrompt(zone), W.endsOf(zone)], [lintel.x1, out.x1, 'F: Go into the dark', 'unknown']);
  // The chalk map is as in world 21: the same lines.
  const plan = M => M.planOf(M.MAP.texts.find(t => t.id === 'chalk-map'));
  assert.deepEqual(plan(W), plan(O));
});

test('world 22: the adventurer walks down the stair to the camp with no text, and back up to the entrance', async () => {
  const W = await import('../worlds/22/core.js');
  const { run, face, go, take } = w5(W);
  const R = W.PLAYER.radius;
  // From the door of the Draught Room: across the gallery, around the table, and through the east archway. No text shows in the old way.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8]]) go(S, x, z);
  assert.equal(S.lamp.lit, false, 'the gallery blew the lantern out');
  face(S, 90);
  let low = 0;
  for (let i = 0; i < 200 && S.x < 20.7; i++) {
    run(S, { f: 1 });
    assert.deepEqual([S.leaving, S.near, S.over], [null, null, null], `no text at x ${S.x.toFixed(2)}`);
    const level = W.levelAt(S.x, S.z);
    assert.ok(level <= low + 1e-9 && level >= low - 0.2 - 1e-9, 'each step is 0.2 m at most');
    low = level;
  }
  // At the foot of the stair, the floor is 1 m lower. The walls of the stair stop the adventurer at its sides.
  assert.ok(S.x >= 20.7);
  assert.equal(W.levelAt(S.x, S.z), -1);
  assert.equal(W.blocked(19.8, -10.2, R, S), true);
  assert.equal(W.blocked(19.8, -9.4, R, S), true);
  assert.equal(W.blocked(19.8, -9.8, R, S), false);
  run(S, { use: true }, 3);
  assert.equal(S.over, null, 'F does nothing on the stair');
  // In the camp: the dish is in the straight line, so the adventurer goes around it. At the walls, the adventurer stops.
  face(S, 90); run(S, { f: 1 }, 120);
  assert.ok(S.x < 22.75 - R + 1e-6, `the dish stops the adventurer at x ${S.x}`);
  for (const [x, z] of [[21.5, -9.1], [24.3, -9.1]]) go(S, x, z);
  assert.equal(S.near, null);
  face(S, 180); run(S, { f: 1 }, 60);
  assert.ok(S.z <= -8.3 - R + 1e-9 && S.z > -8.3 - R - 0.1, `the south wall stops the adventurer at z ${S.z}`);
  assert.equal(S.lamp.lit, false);
  assert.equal(S.dark, false, 'the camp is not the dark of the rules');
  // Through the east archway: the lintel of 2.2 m above the low floor does not stop the adventurer. The text shows in the undefined area.
  go(S, 24.5, -9.8);
  assert.equal(S.leaving, null);
  go(S, 25.8, -9.8);
  assert.equal(S.leaving, 'dark-camp');
  face(S, 90); run(S, { f: 1 }, 60);
  assert.ok(S.x <= W.MAP.bounds.x1 - R + 1e-9);
  assert.equal(S.over, null, 'no step ends the run');
  const T = JSON.parse(JSON.stringify(S));
  run(T, { use: true });
  assert.equal(T.over, 'unknown');
  assert.equal(W.ENDINGS.unknown.title, 'You went into the dark.');
  // Back: out of the zone, around the dish, up the stair, and through the gallery to the service passage.
  take('over');
  for (const [x, z] of [[24.5, -9.8], [24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [18.5, -9.8]]) go(S, x, z);
  assert.equal(S.leaving, null);
  assert.equal(W.levelAt(S.x, S.z), 0);
  for (const [x, z] of [[17.2, -9.8], [16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  assert.equal(S.near, 'service-bar');
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  // A free Listener does not come to the camp: the adventurer stands there for 10 seconds with no look at it.
  const B = W.create(13);
  Object.assign(B, { x: 22, z: -9 });
  B.carried = ['lantern']; B.flags.took = true; B.lamp.lit = false;
  Object.assign(B.listener, { since: 2, awake: true, lit: 0.25, x: 0, z: -9 });
  assert.equal(W.audit(B), '');
  face(B, 90); run(B, {}, 300);
  assert.equal(B.over, null);
  assert.ok(B.listener.x < 3, `the Listener is at x ${B.listener.x}`);
});

test('world 23: the flint lies on the flap of the satchel, and the camp has a chalk eye at the tally and a chalk plan with the way to the shaft', async () => {
  const W = await import('../worlds/23/core.js'), O = await import('../worlds/22/core.js');
  const floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id), text = id => W.MAP.texts.find(t => t.id === id);
  const camp = floor('camp'), bag = solid('satchel'), flint = W.MAP.objects.find(o => o.id === 'flint');
  // The flint and steel: a striker of 0.08 m and a flint of 0.04 m, on the open flap, which lies on the floor in front of the satchel.
  assert.deepEqual([flint.striker, flint.stone, flint.range, flint.sparks, flint.time, flint.reach, flint.flash, flint.lights], [0.08, 0.04, 1.5, 6, 0.3, 3, 0.3, 'lantern']);
  assert.ok(flint.x > bag.x0 && flint.x < bag.x1 && flint.z > bag.z1 && flint.z < bag.z1 + bag.flap && Math.abs(flint.y - camp.level) < 0.02);
  assert.deepEqual([flint.prompt, flint.light], ['F: Strike the flint', 'F: Light the lantern']);
  // The three things of the camp are solid, as before.
  for (const id of ['camp-dish', 'bedroll', 'satchel']) assert.deepEqual({ ...solid(id), flap: undefined, side: undefined }, { ...O.MAP.solids.find(s => s.id === id), flap: undefined, side: undefined });
  // The coal tally does not change. The one undefined area is behind the east archway of the camp.
  assert.deepEqual(text('tally'), O.MAP.texts.find(t => t.id === 'tally'));
  assert.deepEqual(W.MAP.zones, O.MAP.zones);
  // The closed eye: on the south wall, 0.12 m wide, at the height of the strokes. Its west edge is 0.1 m east of the first stroke, which is at the east end.
  const tally = text('tally'), marks = W.tallyOf(tally), eye = text('chalk-sleep'), first = tally.x - marks[0].x;
  assert.ok(first > tally.x, 'the first stroke is at the east end');
  assert.deepEqual([eye.z, eye.face, eye.y, eye.height, eye.signs, eye.lines], [camp.z1, 'north', tally.y, tally.tally.high, ['sleep'], undefined]);
  assert.equal(+(eye.x - 0.06 - first).toFixed(3), 0.1);
  assert.ok(eye.width >= 0.12 && eye.x + eye.width / 2 < camp.x1);
  // The plan: on the north wall above the bedroll, 1.6 m by 1 m, 1.5 m above the floor, at 0.1 m for each metre.
  const plan = text('chalk-camp'), P = plan.plan, bed = solid('bedroll');
  assert.deepEqual([plan.z, plan.face, plan.width, plan.height, +(plan.y - camp.level).toFixed(2), P.scale, plan.lines], [camp.z0, 'south', 1.6, 1, 1.5, 0.1, undefined]);
  assert.ok(plan.x > bed.x0 && plan.x < bed.x1 && plan.y + plan.height / 2 <= camp.height && plan.y - plan.height / 2 > bed.y1);
  // Each of the two drawings shows by the rule of the chalk map, on the floor of the camp, and the two give one sound together.
  for (const t of [eye, plan]) assert.deepEqual([t.lamp, t.floor, t.fade, t.sound, t.group, t.flash], ['lantern', 'camp', 0.5, 0.6, 'camp-chalk', 'flint']);
  assert.ok(Math.hypot(camp.x1 - camp.x0, camp.z1 - camp.z0) < plan.within);
  // The lines: the camp is a rectangle with gaps for the two archways. No line closes the west gap, the east gap or the end of the way.
  const lines = W.planOf(plan), x1 = P.x0 + plan.width / P.scale, z1 = P.z0 + plan.height / P.scale;
  const covers = (x, z) => lines.some(([ax, az, bx, bz]) => x >= Math.min(ax, bx) - 1e-6 && x <= Math.max(ax, bx) + 1e-6 && z >= Math.min(az, bz) - 1e-6 && z <= Math.max(az, bz) + 1e-6);
  for (const [x, z] of [[22, camp.z0], [22, camp.z1], [camp.x0, -11], [camp.x0, -8.6], [camp.x1, -11], [camp.x1, -8.6], [19.8, -10.4], [19.8, -9.2], [25.5, -10.4], [25.5, -9.2]]) assert.equal(covers(x, z), true, `a line is at ${x}, ${z}`);
  for (const [x, z] of [[camp.x0, -9.8], [camp.x1, -9.8], [19.1, -9.8], [20.6, -9.8], [26.4, -9.8]]) assert.equal(covers(x, z), false, `a gap is at ${x}, ${z}`);
  for (const [ax, az, bx, bz] of lines) assert.ok(Math.min(ax, bx) > P.x0 && Math.max(ax, bx) < x1 && Math.min(az, bz) > P.z0 && Math.max(az, bz) < z1, 'each line is on the drawing');
  // Behind the east gap, the two side lines go to 3 m from the wall, and then 5 m north: 0.3 m and 0.5 m on the drawing. The way is 1.2 m wide.
  const wall = camp.x1, [, inner, , outer] = P.extra;
  assert.deepEqual([+(outer[0] - wall).toFixed(2), +(outer[0] - inner[0]).toFixed(2), +(inner[1] - inner[3]).toFixed(2), inner[0] === inner[2], outer[0] === outer[2], inner[3] === outer[3]], [3, 1.2, 5, true, true, true]);
  assert.equal(covers((inner[0] + outer[0]) / 2, inner[3]), false, 'no line closes the way');
  // Five lines in the west gap are the stair. A circle is the dish. Three wavy lines are past the north end of the way.
  assert.deepEqual([P.stair.steps, P.stair.x, P.stair.first, P.stair.less], [5, floor('stair-1').x1, 0.3, 0]);
  assert.deepEqual(P.circles, ['camp-dish']);
  assert.deepEqual([P.waves.x0, P.waves.x1, P.waves.to], [inner[0], outer[0], 'north']);
  assert.ok(P.waves.z < inner[3] && P.waves.z - 0.9 > P.z0);
  // The dashes come down the stair, go around the dish, go out through the east gap, turn north and end at the wavy lines. They do not come back.
  const R = P.route, dish = solid('camp-dish'), last = R[R.length - 1];
  assert.ok(R[0][0] < floor('stair-2').x1 && R[0][0] > floor('stair-1').x0);
  for (let n = 1; n < R.length; n++) assert.ok(R[n][0] >= R[n - 1][0] - 1e-9 && (R[n][0] > R[n - 1][0] || R[n][1] < R[n - 1][1]), 'the route goes east, and then north');
  for (let n = 0; n + 1 < R.length; n++) for (let k = 0; k <= 40; k++) {
    const x = R[n][0] + (R[n + 1][0] - R[n][0]) * k / 40, z = R[n][1] + (R[n + 1][1] - R[n][1]) * k / 40;
    assert.ok(!(x > dish.x0 - 0.2 && x < dish.x1 + 0.2 && z > dish.z0 - 0.2 && z < dish.z1 + 0.2), 'the route goes around the dish');
    if (x > wall + 0.01) assert.ok((z > -10.4 && z < -9.2 && x < outer[0]) || (x > inner[0] && x < outer[0]), 'the dashes follow the side lines');
  }
  assert.ok(last[0] > inner[0] && last[0] < outer[0] && last[1] > P.waves.z && last[1] - P.waves.z < 0.5, 'the dashes end at the wavy lines');
  // The chalk map of world 21 is as before.
  const old = M => M.planOf(M.MAP.texts.find(t => t.id === 'chalk-map'));
  assert.deepEqual(old(W), old(O));
});

test('world 23: the flint lights the lantern in the camp, the chalk shows, and the gallery blows the lantern out again', async () => {
  const W = await import('../worlds/23/core.js');
  const { run, go, take } = w5(W);
  const flint = W.MAP.objects.find(o => o.id === 'flint'), eye = W.MAP.texts.find(t => t.id === 'chalk-sleep'), plan = W.MAP.texts.find(t => t.id === 'chalk-camp');
  const SPARKS = Math.ceil(flint.time / DT) + 1;
  // With the unlit lantern: down the stair, around the dish, to the satchel. The text is "F: Light the lantern".
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8], [21.2, -9.8], [21.8, -10.4]]) go(S, x, z);
  assert.deepEqual([S.lamp.lit, S.near], [false, null]);
  assert.deepEqual([W.chalkShown(S, eye), W.chalkShown(S, plan)], [false, false], 'with no light, the walls are plain stone');
  go(S, 23.8, -10.3);
  assert.ok(Math.hypot(S.x - flint.x, S.z - flint.z) < 1.5);
  assert.equal(S.near, 'flint');
  assert.equal(W.promptOf(S, flint), 'F: Light the lantern');
  // F: two scrapes and six sparks. The lantern lights when the 0.3 seconds of the sparks end. In that time, the flint has no text.
  take();
  run(S, { use: true });
  assert.deepEqual(take('strike', 'relight', 'chalk'), [{ t: 'strike', id: 'flint', scrapes: 2, sparks: 6, lights: 'lantern' }]);
  assert.deepEqual([S.lamp.lit, S.near], [false, null]);
  run(S, { use: true }, 3);
  assert.deepEqual(take('strike', 'relight'), [], 'F in the time of the sparks does nothing');
  run(S, {}, SPARKS);
  // The flame, then the chalk: one sound for the two drawings. With the lit lantern, the flint has no text.
  assert.deepEqual(take('relight', 'chalk'), [{ t: 'relight', id: 'lantern' }, { t: 'chalk', id: 'camp-chalk', seconds: 0.6 }]);
  assert.deepEqual([S.lamp.lit, S.lamp.strike, S.near], [true, 0, null]);
  assert.deepEqual([W.chalkShown(S, eye), W.chalkShown(S, plan)], [true, true]);
  run(S, { use: true }, 3);
  assert.deepEqual(take('strike'), []);
  // The lantern stays lit in the camp, in the way to the east archway, on the stair and in the way behind the gallery archway.
  for (const [x, z] of [[24.5, -9.8], [25.8, -9.8]]) go(S, x, z);
  assert.deepEqual([S.lamp.lit, S.leaving], [true, 'dark-camp']);
  assert.deepEqual([W.chalkShown(S, eye), W.chalkShown(S, plan)], [false, false], 'the chalk shows only in the camp');
  for (const [x, z] of [[24.5, -9.8], [24.3, -9.1], [21.5, -9.1]]) go(S, x, z);
  assert.equal(W.chalkShown(S, eye), true);
  go(S, 21.2, -9.8); go(S, 19.8, -9.8);
  assert.deepEqual([S.lamp.lit, W.levelAt(S.x, S.z) < 0], [true, true]);
  go(S, 18.3, -9.8);
  assert.equal(S.lamp.lit, true);
  assert.deepEqual(take('chalk', 'blow-out'), [], 'the chalk sound comes one time');
  // On the floor of the gallery, the draught blows the lantern out, as before.
  go(S, 17.2, -9.8);
  assert.equal(S.lamp.lit, false);
  assert.deepEqual(take('blow-out'), [{ t: 'blow-out', id: 'lantern' }]);
  // Back at the satchel, the flint lights it again, with no second chalk sound.
  for (const [x, z] of [[21.2, -9.8], [21.8, -10.4], [23.8, -10.3]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, SPARKS);
  assert.equal(S.lamp.lit, true);
  assert.deepEqual(take('relight', 'chalk'), [{ t: 'relight', id: 'lantern' }]);
  // Out: up the stair, through the gallery and the service passage, and through the entrance.
  for (const [x, z] of [[21.8, -10.4], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  // With no lantern in the hand: "F: Strike the flint". One scrape, sparks and a flash. No rule changes, and the adventurer can strike again.
  const B = W.create(17);
  Object.assign(B, { x: 23.8, z: -10.3 });
  assert.equal(W.audit(B), '');
  run(B, {});
  assert.equal(B.near, 'flint');
  assert.equal(W.promptOf(B, flint), 'F: Strike the flint');
  take();
  for (let n = 0; n < 2; n++) {
    run(B, { use: true });
    assert.deepEqual(take('strike', 'relight', 'chalk', 'wake'), [{ t: 'strike', id: 'flint', scrapes: 1, sparks: 6, flash: 0.3 }]);
    assert.deepEqual([B.near, B.lamp.strike, B.carried.length, B.listener.since], ['flint', 0, 0, null]);
    assert.deepEqual([W.chalkShown(B, eye), W.chalkShown(B, plan)], [false, false]);
    run(B, {}, 5);
  }
  // More than 1.5 m from the flint, no text shows.
  go(B, 22.4, -9.1);
  assert.equal(B.near, null);
});

test('world 24: the way goes 3 m east and 5 m north to the Shaft Head, with the shaft, the curb, the rope and the chalk, and no undefined area', async () => {
  const W = await import('../worlds/24/core.js'), O = await import('../worlds/23/core.js');
  const floor = id => W.MAP.floors.find(f => f.id === id), solid = id => W.MAP.solids.find(s => s.id === id), R = W.PLAYER.radius;
  const camp = floor('camp'), east = floor('way-east'), north = floor('way-north'), door = floor('shaft-door'), head = floor('shaft-head');
  // The way: 1.2 m wide and 2.5 m high, at the level of the camp. 3 m east from the east wall of the camp, then 5 m north.
  assert.deepEqual([+(east.x1 - camp.x1).toFixed(2), +(east.z1 - east.z0).toFixed(2), floor('dark-camp').x1, east.z0], [3, 1.2, east.x0, floor('dark-camp').z0]);
  assert.deepEqual([+(north.z1 - north.z0).toFixed(2), +(north.x1 - north.x0).toFixed(2), north.z1, north.x1], [5, 1.2, east.z0, east.x1]);
  for (const f of [east, north, door, head]) assert.deepEqual([f.level, f.height - f.level], [camp.level, 2.5]);
  // The way is the way of her plan in the camp: the same two side lines. The plan itself is as in world 23.
  const plan = M => M.MAP.texts.find(t => t.id === 'chalk-camp'), [, inner, , outer] = plan(W).plan.extra;
  assert.deepEqual(W.planOf(plan(W)), O.planOf(plan(O)));
  assert.deepEqual([inner[0], outer[0], inner[3]], [north.x0, north.x1, north.z0]);
  // The Shaft Head: 4 m by 4 m. The way meets the middle of its south wall, below a wall of 0.3 m.
  assert.deepEqual([+(head.x1 - head.x0).toFixed(2), +(head.z1 - head.z0).toFixed(2), +(north.z0 - head.z1).toFixed(2)], [4, 4, 0.3]);
  assert.equal(+((head.x0 + head.x1) / 2).toFixed(2), +((north.x0 + north.x1) / 2).toFixed(2));
  // The shaft: a hole of 1.6 m square in the middle, 6 m down and 6 m up, with 40 dust points. The curb is 0.3 m thick and 0.5 m high.
  const shaft = W.MAP.shafts[0], cx = (head.x0 + head.x1) / 2, cz = (head.z0 + head.z1) / 2;
  assert.deepEqual([+(shaft.x1 - shaft.x0).toFixed(2), +(shaft.z1 - shaft.z0).toFixed(2), +((shaft.x0 + shaft.x1) / 2).toFixed(2), +((shaft.z0 + shaft.z1) / 2).toFixed(2), shaft.down, shaft.up, shaft.dust, shaft.floor], [1.6, 1.6, cx, cz, 6, 6, 40, 'shaft-head']);
  const south = solid('curb-south'), curbs = ['curb-south', 'curb-north', 'curb-west', 'curb-east'].map(solid);
  for (const c of curbs) assert.deepEqual([+Math.min(c.x1 - c.x0, c.z1 - c.z0).toFixed(2), +(c.y1 - c.y0).toFixed(2), c.y0], [0.3, 0.5, head.level]);
  assert.deepEqual([south.z0, south.x0, south.x1], [shaft.z1, +(shaft.x0 - 0.3).toFixed(2), +(shaft.x1 + 0.3).toFixed(2)]);
  // The adventurer cannot go into the shaft, and can walk around it.
  for (let x = shaft.x0 - 0.2; x <= shaft.x1 + 0.2; x += 0.1) for (let z = shaft.z0 - 0.2; z <= shaft.z1 + 0.2; z += 0.1) assert.equal(W.blocked(x, z, R), true, `the shaft is closed at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  for (const [x, z] of [[25.75, -16.15], [25.75, -19.25], [28.85, -19.25], [28.85, -16.15], [27.3, -16.15], [25.75, -17.7], [27.3, -19.25], [28.85, -17.7]]) assert.equal(W.blocked(x, z, R), false);
  // The rope: a ring of 0.12 m in the top of the south curb, in its middle. A rope of 0.03 m goes down. The numbers of the pull and of the answer.
  const rope = W.MAP.objects.find(o => o.id === 'rope');
  assert.deepEqual([rope.x, rope.y, +rope.z.toFixed(2), rope.ring, rope.thick, rope.range, rope.prompt], [cx, south.y1, +((south.z0 + south.z1) / 2).toFixed(2), 0.12, 0.03, 1.5, 'F: Pull the rope']);
  assert.deepEqual([rope.up, rope.time, rope.group, rope.pulls, rope.wait, rope.jerks, rope.jerk, rope.apart], [0.1, 0.4, 2, 2, 3, 2, 0.15, 0.5]);
  // The chalk: on the north wall, opposite the way, 1.4 m above the floor, 0.5 m by 0.9 m, with no words. Only the lit lantern in the room shows it.
  const chalk = W.MAP.texts.find(t => t.id === 'chalk-rope');
  assert.deepEqual([chalk.x, chalk.z, chalk.face, +(chalk.y - head.level).toFixed(2), chalk.width, chalk.height, chalk.draw, chalk.strokes, chalk.lines], [cx, head.z0, 'south', 1.4, 0.5, 0.9, 'rope', 2, undefined]);
  assert.deepEqual([chalk.lamp, chalk.floor, chalk.fade, chalk.sound], ['lantern', 'shaft-head', 0.5, 0.6]);
  assert.ok(chalk.y + chalk.height / 2 < head.height);
  // The wind: the hum plays in the way and in the room, and it is louder in the room. The flame flickers 20 % in the room.
  const hums = W.MAP.draught.hums;
  assert.ok(hums['shaft-head'] > hums['way-north'] && hums['way-north'] === hums['way-east'] && hums['way-east'] === hums['dark-camp'] && hums['dark-camp'] > 0);
  assert.equal(hums.camp, undefined);
  assert.deepEqual([head.flicker, W.MAP.objects.find(o => o.id === 'lantern').model.flicker], [0.2, 0.07]);
  // No undefined area: the entrance is the one zone, and no text of the world says "F: Go into the dark".
  assert.deepEqual(W.MAP.zones.map(q => q.id), ['exit']);
  assert.equal(W.MAP.zones.some(q => q.undefined || W.zonePrompt(q) === W.UNDEFINED_PROMPT), false);
  assert.equal(W.MAP.objects.some(o => o.prompt === W.UNDEFINED_PROMPT), false);
});

test('world 24: one pull gets no answer, two pulls get two jerks after 3 seconds, and the adventurer walks back to the entrance', async () => {
  const W = await import('../worlds/24/core.js');
  const { run, go, take } = w5(W);
  const flint = W.MAP.objects.find(o => o.id === 'flint'), chalk = W.MAP.texts.find(t => t.id === 'chalk-rope');
  const secs = s => Math.round(s / DT);
  // Runs n steps and gives the events of the rope with the number of the step of each.
  const watch = (S, n) => { const out = []; for (let i = 1; i <= n; i++) { run(S, {}); for (const e of take('pull', 'pull-end', 'answer')) out.push([i, e.t, e.n]); } return out; };
  // To the camp with the unlit lantern, and the flint lights it.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8], [21.2, -9.8], [21.8, -10.4], [23.8, -10.3]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, Math.ceil(flint.time / DT) + 1);
  assert.equal(S.lamp.lit, true);
  // Through the east archway, 3 m east and 5 m north. No text shows on the way, and the lantern stays lit.
  for (const [x, z] of [[24.5, -9.8], [27.3, -9.8], [27.3, -14.6]]) {
    go(S, x, z);
    assert.deepEqual([S.leaving, S.near, S.lamp.lit, S.over, W.levelAt(S.x, S.z)], [null, null, true, null, -1]);
  }
  assert.equal(W.chalkShown(S, chalk), false, 'the chalk does not show from the way');
  take();
  go(S, 27.3, -16.1);
  assert.equal(S.near, 'rope');
  assert.equal(W.promptOf(S, W.MAP.objects.find(o => o.id === 'rope')), 'F: Pull the rope');
  assert.equal(W.chalkShown(S, chalk), true);
  assert.deepEqual(take('chalk', 'blow-out'), [{ t: 'chalk', id: 'chalk-rope', seconds: 0.6 }]);
  // One pull: the group ends after 2 seconds, and no answer comes.
  run(S, { use: true });
  assert.deepEqual(take('pull'), [{ t: 'pull', id: 'rope', n: 1 }]);
  let seen = watch(S, secs(8));
  assert.deepEqual(seen.map(e => [e[1], e[2]]), [['pull-end', 1]]);
  assert.ok(Math.abs(seen[0][0] - secs(2)) <= 1);
  // Two pulls, 0.5 seconds apart: the group ends 2 seconds after the second pull. The answer starts 3 seconds later: two jerks, 0.5 seconds apart.
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true });
  assert.deepEqual(take('pull').map(e => e.n), [1, 2]);
  seen = watch(S, secs(8));
  assert.deepEqual(seen.map(e => [e[1], e[2]]), [['pull-end', 2], ['answer', 1], ['answer', 2]]);
  assert.ok(Math.abs(seen[0][0] - secs(2)) <= 1, `the group ends at step ${seen[0][0]}`);
  assert.ok(Math.abs(seen[1][0] - seen[0][0] - secs(3)) <= 1, `the answer starts at step ${seen[1][0]}`);
  assert.ok(Math.abs(seen[2][0] - seen[1][0] - secs(0.5)) <= 1);
  assert.deepEqual([S.rope.n, S.rope.due, S.rope.jerks, S.flags.answered, S.over, S.lamp.lit], [0, null, 0, true, null, true]);
  // Three pulls get no answer.
  for (let n = 0; n < 3; n++) { run(S, { use: true }); run(S, {}, secs(0.4)); }
  take();
  assert.deepEqual(watch(S, secs(8)).map(e => [e[1], e[2]]), [['pull-end', 3]]);
  // Two pulls that are 2.5 seconds apart are two groups of one pull: no answer.
  run(S, { use: true }); take();
  seen = watch(S, secs(2.5));
  run(S, { use: true });
  assert.deepEqual([...seen.map(e => [e[1], e[2]]), ...take('pull').map(e => ['pull', e.n])], [['pull-end', 1], ['pull', 1]]);
  assert.deepEqual(watch(S, secs(8)).map(e => [e[1], e[2]]), [['pull-end', 1]]);
  // Two pulls, and then one more pull in the 3 seconds of the wait: the answer does not come.
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  seen = watch(S, secs(3.5));
  assert.deepEqual(seen.map(e => [e[1], e[2]]), [['pull-end', 2]]);
  assert.ok(S.rope.due > 0);
  run(S, { use: true });
  assert.equal(S.rope.due, null);
  take();
  assert.deepEqual(watch(S, secs(8)).map(e => [e[1], e[2]]), [['pull-end', 1]]);
  // And two pulls again get the answer again.
  run(S, { use: true }); run(S, {}, secs(1)); run(S, { use: true }); take();
  assert.deepEqual(watch(S, secs(8)).map(e => e[1]), ['pull-end', 'answer', 'answer']);
  // Around the shaft and back: the lantern is lit until the floor of the gallery.
  for (const [x, z] of [[25.75, -16.15], [25.75, -19.25], [28.85, -19.25], [28.85, -16.15], [27.3, -16.1], [27.3, -9.8], [24.5, -9.8], [24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [18.3, -9.8]]) go(S, x, z);
  assert.deepEqual([S.lamp.lit, S.near, S.leaving], [true, null, null]);
  go(S, 17.2, -9.8);
  assert.equal(S.lamp.lit, false);
  for (const [x, z] of [[16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  // With no lantern: the rope has its text, and the wall has no chalk. At the north end of the room, the ring is more than 1.5 m away.
  const B = W.create(19);
  Object.assign(B, { x: 27.3, z: -16.1 });
  assert.equal(W.audit(B), '');
  run(B, {});
  assert.deepEqual([B.near, W.chalkShown(B, chalk)], ['rope', false]);
  go(B, 25.75, -16.15); go(B, 25.75, -19.25);
  assert.equal(B.near, null);
});

test('world 25: the tube, the note and the line of the end screen have the numbers and the words of the text, and a run with no pull is as in world 24', async () => {
  const W = await import('../worlds/25/core.js'), O = await import('../worlds/24/core.js');
  const rope = W.MAP.objects.find(o => o.id === 'rope'), tube = W.MAP.objects.find(o => o.id === 'tube'), south = W.MAP.solids.find(s => s.id === 'curb-south');
  // The rope: one second after the answer, it goes tight. Four hauls bring the tube up. The numbers of the pull and of the answer are as before.
  assert.deepEqual([rope.brings, rope.catch, rope.haul, rope.hauls, rope.prompt], ['tube', 1, 'F: Haul the rope', 4, 'F: Pull the rope']);
  const old = O.MAP.objects.find(o => o.id === 'rope');
  for (const k of Object.keys(old)) assert.deepEqual(rope[k], old[k], `the value "${k}" of the rope is as in world 24`);
  // The tube: 0.3 m long and 0.05 m thick, on top of the south curb, along it. Its west end is 0.2 m east of the ring. It is not solid.
  assert.deepEqual([tube.long, tube.thick, tube.y, tube.z, +(tube.x - tube.long / 2 - rope.x).toFixed(2), tube.range, tube.from], [0.3, 0.05, south.y1, rope.z, 0.2, 1.5, 'rope']);
  assert.ok(tube.x + tube.long / 2 < south.x1 && tube.z > south.z0 && tube.z < south.z1);
  assert.equal(W.MAP.solids.some(s => s.id === 'tube'), false);
  // The texts, the title and the words of the note.
  assert.deepEqual([tube.prompt, tube.again, tube.title, tube.use], ['F: Open the tube', 'F: Read', 'A note in coal', 'read']);
  assert.equal(tube.text.join(' '), 'Two pulls. Then you read my chalk, and you are no stone. I am alive. The rope took me down and will not take me up: it is frayed below the curb. Do not climb. I made twenty-six sleeps above before I went down. I have stopped the count here. Something below counts for me. Tell them I am mapping. O.V.');
  // The end screen: one more line at the exit, only with the note. The other endings do not change.
  const S = W.create(1), T = W.create(1);
  T.flags.word = true;
  assert.deepEqual(W.endingOf(S, 'exit'), { title: O.ENDINGS.exit.title, text: O.ENDINGS.exit.text });
  assert.deepEqual(W.endingOf(T, 'exit'), { title: O.ENDINGS.exit.title, text: O.ENDINGS.exit.text + ' You carry word from Orla Venn.' });
  assert.match(W.endingOf(T, 'exit').text, /No player wins, and no player loses\./);
  for (const S of [W.create(1), T]) assert.deepEqual(W.endingOf(S, 'caught'), O.ENDINGS.caught);
  assert.equal(W.endingOf(S, 'none'), null);
  // The map is that of world 24, with the tube as one more object. The chalk drawing on the north wall is as before.
  assert.deepEqual(W.MAP.floors, O.MAP.floors);
  assert.deepEqual(W.MAP.solids, O.MAP.solids);
  assert.deepEqual(W.MAP.texts, O.MAP.texts);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'tube' && o.id !== 'rope'), O.MAP.objects.filter(o => o.id !== 'rope'));
  // A run with no pull on the rope is the same as in world 24: the same inputs give the same state, apart from the new values of the rope.
  const play = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    const { n, quiet, due, jerks, next } = S.rope;
    return JSON.stringify({ ...S, world: 0, rope: { n, quiet, due, jerks, next } });
  };
  assert.equal(play(W), play(O));
});

test('world 25: after the first answer the rope goes tight, four hauls bring up the tube, and the note gives the exit one more line', async () => {
  const W = await import('../worlds/25/core.js');
  const { run, go, take } = w5(W);
  const rope = W.MAP.objects.find(o => o.id === 'rope'), tube = W.MAP.objects.find(o => o.id === 'tube');
  const secs = s => Math.round(s / DT), KINDS = ['pull', 'pull-end', 'answer', 'catch', 'haul', 'tube-up'];
  // Runs n steps and gives the events of the rope with the number of the step of each.
  const watch = (S, n) => { const out = []; for (let i = 1; i <= n; i++) { run(S, {}); for (const e of take(...KINDS)) out.push([i, e.t, e.n]); } return out; };
  const names = list => list.map(e => e[1]);
  // To the Shaft Head, with the unlit lantern: the rope needs no light.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8], [21.2, -9.8], [21.5, -9.1], [24.3, -9.1], [24.5, -9.8], [27.3, -9.8], [27.3, -16.1]]) go(S, x, z);
  assert.deepEqual([S.near, W.promptOf(S, rope), S.rope.tube], ['rope', 'F: Pull the rope', 'none']);
  // One pull and three pulls bring no thing: the rope is as in world 24.
  run(S, { use: true }); take();
  assert.deepEqual(names(watch(S, secs(8))), ['pull-end']);
  for (let n = 0; n < 3; n++) { run(S, { use: true }); run(S, {}, secs(0.4)); }
  take();
  assert.deepEqual(names(watch(S, secs(8))), ['pull-end']);
  assert.equal(S.rope.tube, 'none');
  // Two pulls: the two jerks, and one second after the second jerk the rope jerks a third time and stays tight.
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  let seen = watch(S, secs(9));
  assert.deepEqual(names(seen), ['pull-end', 'answer', 'answer', 'catch']);
  assert.ok(Math.abs(seen[3][0] - seen[2][0] - secs(1)) <= 1, `the third jerk comes at step ${seen[3][0]}`);
  assert.deepEqual([S.rope.tube, S.rope.hauls, S.near, W.promptOf(S, rope)], ['tight', 0, 'rope', 'F: Haul the rope']);
  // Three hauls. A haul is not a pull: no group, and no answer.
  for (let n = 1; n <= 3; n++) {
    run(S, { use: true });
    assert.deepEqual(take(...KINDS), [{ t: 'haul', id: 'rope', n }]);
    run(S, {}, secs(0.3));
  }
  assert.deepEqual(names(watch(S, secs(8))), []);
  assert.deepEqual([S.rope.n, S.rope.due, S.rope.tube, S.near], [0, null, 'tight', 'rope']);
  // The state stays when the adventurer walks away.
  go(S, 27.3, -12);
  assert.equal(S.near, null);
  go(S, 27.3, -16.1);
  assert.deepEqual([S.rope.tube, S.rope.hauls, W.promptOf(S, rope)], ['tight', 3, 'F: Haul the rope']);
  // The fourth haul brings the tube over the curb. The tube wins over the rope until the first read.
  take();
  run(S, { use: true });
  assert.deepEqual(take(...KINDS), [{ t: 'haul', id: 'rope', n: 4 }, { t: 'tube-up', id: 'tube' }]);
  assert.equal(S.rope.tube, 'up');
  run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, tube), S.flags.word], ['tube', 'F: Open the tube', undefined]);
  assert.equal(W.endingOf(S, 'exit').text.includes('Orla Venn'), false);
  // F opens the panel with the note. F closes it. Then the nearer thing counts: the rope at the ring, and the tube with "F: Read" to the east.
  run(S, { use: true });
  assert.deepEqual(take('open', 'close'), [{ t: 'open', id: 'tube' }]);
  assert.deepEqual([S.reading, S.flags.word], ['tube', true]);
  run(S, { use: true });
  assert.deepEqual(take('open', 'close'), [{ t: 'close', id: 'tube' }]);
  run(S, {});
  assert.deepEqual([S.reading, S.near, W.promptOf(S, rope)], [null, 'rope', 'F: Pull the rope']);
  go(S, 27.9, -16.1);
  assert.deepEqual([S.near, W.promptOf(S, tube)], ['tube', 'F: Read']);
  run(S, { use: true }); run(S, { f: 1 });
  assert.deepEqual(take('open', 'close'), [{ t: 'open', id: 'tube' }, { t: 'close', id: 'tube' }], 'a movement closes the panel');
  // The rope answers two pulls as before, and no second tube comes.
  go(S, 27.3, -16.1);
  run(S, {}, 2);
  assert.equal(S.near, 'rope');
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  assert.deepEqual(names(watch(S, secs(10))), ['pull-end', 'answer', 'answer']);
  assert.deepEqual([S.rope.tube, S.rope.hauls], ['up', 4]);
  // Back to the entrance. The end screen has the line.
  for (const [x, z] of [[27.3, -9.8], [24.5, -9.8], [24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.ok(W.endingOf(S, S.over).text.endsWith('No player wins, and no player loses. You carry word from Orla Venn.'));
  // A pull in the second before the third jerk gets no answer: its group ends at the third jerk.
  const B = W.create(23);
  Object.assign(B, { x: 27.3, z: -16.1 });
  assert.equal(W.audit(B), '');
  run(B, {}); run(B, { use: true }); run(B, {}, secs(0.5)); run(B, { use: true }); take();
  seen = [];
  for (let i = 0; i < secs(12) && B.rope.tube === 'none'; i++) { run(B, {}); }
  assert.equal(B.rope.tube, 'coming');
  run(B, {}, 5); run(B, { use: true });
  assert.equal(B.rope.n, 1);
  take();
  assert.deepEqual(names(watch(B, secs(8))), ['catch']);
  assert.deepEqual([B.rope.tube, B.rope.n, B.rope.due], ['tight', 0, null]);
  // With the tube not up, it has no text, also at its place.
  go(B, 27.9, -16.1);
  assert.equal(B.near, 'rope');
});

test('world 26: the chalk, the send, the sheet and the line of the end screen have the numbers and the words of the text, and a run with no chalk is as in world 25', async () => {
  const W = await import('../worlds/26/core.js'), O = await import('../worlds/25/core.js');
  const obj = (M, id) => M.MAP.objects.find(o => o.id === id), chalk = obj(W, 'chalk'), tube = obj(W, 'tube'), stool = W.MAP.solids.find(s => s.id === 'stool');
  // The chalk is the lump on the stool: an object to take, in the place of the old prop. The dust and the chalk map stay.
  const lump = O.MAP.props.find(p => p.id === 'chalk-lump');
  assert.deepEqual([chalk.x, chalk.y, chalk.z, chalk.size, chalk.use, chalk.range, chalk.prompt, chalk.tick], [lump.x, lump.y, lump.z, lump.size, 'take', 1.5, 'F: Take the chalk', true]);
  assert.ok(chalk.x > stool.x0 && chalk.x < stool.x1 && chalk.z > stool.z0 && chalk.z < stool.z1 && chalk.y === stool.y1);
  assert.deepEqual(W.MAP.props, O.MAP.props.filter(p => p.id !== 'chalk-lump'));
  assert.deepEqual(W.MAP.texts, O.MAP.texts);
  assert.deepEqual(W.MAP.solids, O.MAP.solids);
  assert.deepEqual(W.MAP.floors, O.MAP.floors);
  // The note: the same words. Below them, one small drawing of a stool.
  assert.deepEqual([tube.text, tube.title, tube.prompt, tube.again], [obj(O, 'tube').text, 'A note in coal', 'F: Open the tube', 'F: Read']);
  assert.equal(tube.sketch, 'stool');
  // The send and the second load.
  assert.deepEqual([tube.takes, tube.send, tube.below, tube.run, tube.over], ['chalk', 'F: Send the chalk down', 8, 3, 0.5]);
  assert.deepEqual(tube.second, { title: 'A sheet in chalk', sheet: 'below', flag: 'map', eyes: 12, open: 'north', tally: 4 });
  // The pages of the tube: the note the first time, and the sheet with no text the second time.
  const A = W.create(1), B = W.create(1);
  B.rope.load = 2;
  assert.deepEqual(W.pageOf(A, tube), { key: 'tube', title: 'A note in coal', text: tube.text, sketch: 'stool', flag: 'word' });
  assert.deepEqual(W.pageOf(B, tube), { key: 'tube-2', title: 'A sheet in chalk', text: [], sheet: 'below', flag: 'map' });
  assert.deepEqual(W.pageOf(A, obj(W, 'journal')).text, obj(W, 'journal').text);
  // The end screen: no line, the line of world 25 with the note, and the new line with the sheet. The new line replaces the old one.
  const base = O.ENDINGS.exit.text, word = W.create(1), map = W.create(1);
  word.flags.word = true; Object.assign(map.flags, { word: true, map: true });
  assert.equal(W.endingOf(A, 'exit').text, base);
  assert.equal(W.endingOf(word, 'exit').text, base + ' You carry word from Orla Venn.');
  assert.equal(W.endingOf(map, 'exit').text, base + ' You carry word and a map from Orla Venn.');
  assert.deepEqual(W.endingOf(map, 'caught'), O.ENDINGS.caught);
  // A run with no chalk is the same as in world 25: two pulls, the hauls, the note and two more pulls, with the same inputs.
  const play = C => {
    const S = C.create(29);
    Object.assign(S, { x: 27.3, z: -16.1 });
    const use = new Set([5, 20, 400, 420, 440, 460, 500, 520, 700, 715, 1000]);
    for (let i = 0; i < 1300; i++) C.step(S, { use: use.has(i), turn: i > 1100 ? 0.2 : 0 }, DT);
    assert.equal(C.audit(S), '');
    const { n, quiet, due, jerks, next, tube: t, catch: c, hauls } = S.rope;
    return JSON.stringify({ ...S, world: 0, rope: { n, quiet, due, jerks, next, tube: t, catch: c, hauls } });
  };
  assert.equal(play(W), play(O));
  assert.match(play(W), /"word":true/);
});

test('world 26: the adventurer reads the note, fetches the chalk, sends it down, hauls the tube up again and reads the sheet', async () => {
  const W = await import('../worlds/26/core.js');
  const { run, go, take } = w5(W);
  const rope = W.MAP.objects.find(o => o.id === 'rope'), tube = W.MAP.objects.find(o => o.id === 'tube'), chalk = W.MAP.objects.find(o => o.id === 'chalk');
  const secs = s => Math.round(s / DT), KINDS = ['pull', 'pull-end', 'answer', 'catch', 'haul', 'tube-up', 'send'];
  const watch = (S, n) => { const out = []; for (let i = 1; i <= n; i++) { run(S, {}); for (const e of take(...KINDS)) out.push([i, e.t, e.n]); } return out; };
  const names = list => list.map(e => e[1]);
  const DOWN = [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8], [21.2, -9.8], [21.5, -9.1], [24.3, -9.1], [24.5, -9.8], [27.3, -9.8], [27.3, -16.1]];
  const UP = [[27.3, -9.8], [24.5, -9.8], [24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.8, -8.9]];
  // To the Shaft Head. Two pulls, four hauls, and the note.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of DOWN) go(S, x, z);
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true });
  run(S, {}, secs(7.5));
  assert.equal(S.rope.tube, 'tight');
  for (let n = 0; n < 4; n++) { run(S, { use: true }); run(S, {}, secs(0.3)); }
  assert.deepEqual([S.rope.tube, S.rope.load, S.near, W.promptOf(S, tube)], ['up', 1, 'tube', 'F: Open the tube']);
  run(S, { use: true }); run(S, { use: true });
  assert.deepEqual([S.flags.word, S.reading], [true, null]);
  // With no chalk in the hand, the tube has "F: Read", as in world 25.
  go(S, 27.9, -16.1);
  assert.deepEqual([S.near, W.promptOf(S, tube)], ['tube', 'F: Read']);
  // Up through the gallery and into the service passage. At the stool, the text shows, and F takes the chalk.
  for (const [x, z] of [...UP, [13.8, 1.8], [9.2, 1.8]]) go(S, x, z);
  assert.equal(S.near, null);
  go(S, 7.6, 1.8);
  assert.deepEqual([S.near, W.promptOf(S, chalk)], ['chalk', 'F: Take the chalk']);
  take();
  run(S, { use: true });
  assert.deepEqual(take('take', 'wake'), [{ t: 'take', id: 'chalk' }]);
  assert.deepEqual([S.carried.includes('chalk'), S.carried.includes('lantern'), S.near, S.listener.locked], [true, true, null, true]);
  run(S, { use: true }, 3);
  assert.deepEqual(take('take'), [], 'the lump is gone from the stool');
  // Back to the Shaft Head. The tube wins over the ring, with the text for the send.
  for (const [x, z] of [[13.8, 1.8], [13.8, -8.9], [16.2, -8.9], [17.2, -9.8], ...DOWN.slice(4)]) go(S, x, z);
  assert.deepEqual([S.near, W.promptOf(S, tube)], ['tube', 'F: Send the chalk down']);
  take();
  run(S, { use: true });
  assert.deepEqual(take('send', 'open'), [{ t: 'send', id: 'tube', cargo: 'chalk' }]);
  assert.deepEqual([S.carried.includes('chalk'), S.rope.tube, S.rope.cargo, S.reading], [false, 'down', 'chalk', null]);
  // While the tube is below, the ring has no text, and F does nothing.
  run(S, {});
  assert.equal(S.near, null);
  run(S, { use: true }, 3);
  // 8 seconds after the send: two jerks, and one second later the third jerk. Then four hauls bring the tube up, also after a walk away.
  let seen = watch(S, secs(11));
  assert.deepEqual(names(seen), ['answer', 'answer', 'catch']);
  assert.ok(Math.abs(seen[0][0] + 4 - secs(8)) <= 2, `the first jerk comes at step ${seen[0][0]}`);
  assert.ok(Math.abs(seen[1][0] - seen[0][0] - secs(0.5)) <= 1 && Math.abs(seen[2][0] - seen[1][0] - secs(1)) <= 1);
  assert.deepEqual([S.rope.tube, S.near, W.promptOf(S, rope)], ['tight', 'rope', 'F: Haul the rope']);
  run(S, { use: true }); run(S, {}, secs(0.3));
  go(S, 27.3, -12); go(S, 27.3, -16.1);
  assert.deepEqual([S.rope.tube, S.rope.hauls], ['tight', 1]);
  take();
  for (let n = 0; n < 3; n++) { run(S, { use: true }); run(S, {}, secs(0.3)); }
  assert.deepEqual(take('haul', 'tube-up').map(e => [e.t, e.n || e.load]), [['haul', 2], ['haul', 3], ['haul', 4], ['tube-up', 2]]);
  // The tube has "F: Open the tube" again, and it opens the sheet. The sheet has no words in the state: it is a drawing.
  assert.deepEqual([S.rope.tube, S.rope.load, S.near, W.promptOf(S, tube)], ['up', 2, 'tube', 'F: Open the tube']);
  assert.deepEqual([W.pageOf(S, tube).title, W.pageOf(S, tube).sheet, W.pageOf(S, tube).text], ['A sheet in chalk', 'below', []]);
  assert.match(W.endingOf(S, 'exit').text, /You carry word from Orla Venn\.$/);
  run(S, { use: true });
  assert.deepEqual(take('open'), [{ t: 'open', id: 'tube' }]);
  assert.deepEqual([S.reading, S.flags.map], ['tube', true]);
  run(S, { use: true });
  go(S, 27.9, -16.1);
  assert.deepEqual([S.near, W.promptOf(S, tube)], ['tube', 'F: Read']);
  // The rope answers two pulls as before. No third tube comes, and the chalk does not come back.
  go(S, 27.3, -16.1); run(S, {}, 2);
  assert.deepEqual([S.near, W.promptOf(S, rope)], ['rope', 'F: Pull the rope']);
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  assert.deepEqual(names(watch(S, secs(10))), ['pull-end', 'answer', 'answer']);
  assert.deepEqual([S.rope.tube, S.rope.load, S.rope.cargo, S.carried.includes('chalk')], ['up', 2, 'chalk', false]);
  // Out through the service passage and the entrance. The stool is empty. The end screen has the new line, and not the old one.
  for (const [x, z] of [...UP, [13.8, 1.8], [7.6, 1.8]]) go(S, x, z);
  assert.equal(S.near, null);
  for (const [x, z] of [[5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  const end = W.endingOf(S, S.over).text;
  assert.ok(end.endsWith('No player wins, and no player loses. You carry word and a map from Orla Venn.'));
  assert.equal(end.includes('You carry word from Orla Venn.'), false);
  // With the chalk in the hand before the note: the tube opens the note first, and then it has the text for the send.
  const B = W.create(31);
  Object.assign(B, { x: 7.6, z: 1.8 });
  assert.equal(W.audit(B), '');
  run(B, {}); run(B, { use: true });
  assert.deepEqual(B.carried, ['chalk']);
  assert.equal(B.listener.since, null, 'the chalk does not wake the Listener');
  Object.assign(B, { x: 27.3, z: -16.1 });
  run(B, {}); run(B, { use: true }); run(B, {}, secs(0.5)); run(B, { use: true }); run(B, {}, secs(7.5));
  for (let n = 0; n < 4; n++) { run(B, { use: true }); run(B, {}, secs(0.3)); }
  assert.deepEqual([B.near, W.promptOf(B, tube)], ['tube', 'F: Open the tube']);
  take();
  run(B, { use: true });
  assert.deepEqual(take('open', 'send'), [{ t: 'open', id: 'tube' }]);
  run(B, { use: true }); run(B, {});
  assert.deepEqual([B.reading, B.near, W.promptOf(B, tube)], [null, 'tube', 'F: Send the chalk down']);
});

test('world 27: the tally in the shaft, the lowering and the line of the end screen have the numbers of the text, and a run with no lowering is as in world 26', async () => {
  const W = await import('../worlds/27/core.js'), O = await import('../worlds/26/core.js');
  const shaft = W.MAP.shafts[0], K = shaft.cuts, rows = W.cutRows(shaft), rope = W.MAP.objects.find(o => o.id === 'rope');
  // The cuts: on the north face, strokes of 0.08 m, four strokes 0.03 m apart and a fifth across, 7 groups in a row, rows 0.15 m apart from 1.2 m down to 6 m.
  assert.deepEqual([K.face, K.high, K.gap, K.group, K.groups, K.rows, K.top, K.to], ['north', 0.08, 0.03, 5, 7, 0.15, 1.2, 6]);
  assert.deepEqual(rows[0], { depth: 1.2, full: 3, loose: 4 }, 'the top row has three groups, and then four strokes with no fifth across');
  assert.equal(rows.length, 32);
  rows.slice(1).forEach((r, n) => assert.deepEqual([r.full, r.loose, +(r.depth - rows[n].depth).toFixed(4)], [7, 0, 0.15]));
  const last = rows[rows.length - 1];
  assert.ok(last.depth + K.high <= K.to && last.depth + K.rows + K.high > K.to && K.to <= shaft.down);
  // A row is in the middle of the face and not wider than the face.
  const span = (K.groups - 1) * K.pitch + (K.group - 2) * K.gap;
  assert.deepEqual([K.pitch, +span.toFixed(2)], [0.2, 1.29]);
  assert.ok(span < shaft.x1 - shaft.x0);
  // The lowering: 0.15 m north of the south face, 0.5 m/s, a stop of 4 seconds at 5.5 m, out of view in 2 seconds, and a weak light that stays.
  assert.deepEqual([rope.lowers, rope.after, rope.lower, rope.off, rope.speed, rope.stop, rope.hold, rope.sink], ['lantern', 'map', 'F: Lower the lantern', 0.15, 0.5, 5.5, 4, 2]);
  assert.deepEqual(rope.glow, { depth: 6, reach: 6, part: 0.25 });
  assert.ok(rope.out > shaft.down && rope.stop < shaft.down);
  assert.equal(W.MAP.objects.find(o => o.id === 'lantern').carry, 5);
  // The end screen: the sentence follows the line with the map, and only for an adventurer who lowered the lantern.
  const base = O.ENDINGS.exit.text, A = W.create(1), B = W.create(1), X = W.create(1);
  Object.assign(A.flags, { word: true, map: true });
  Object.assign(B.flags, { word: true, map: true, lowered: true });
  X.flags.lowered = true;
  assert.equal(W.endingOf(A, 'exit').text, base + ' You carry word and a map from Orla Venn.');
  assert.equal(W.endingOf(B, 'exit').text, base + ' You carry word and a map from Orla Venn. She has her light again.');
  assert.equal(W.endingOf(X, 'exit').text, base);
  assert.deepEqual(W.endingOf(B, 'caught'), O.ENDINGS.caught);
  // The map is that of world 26, apart from the cuts and the new values of the rope.
  assert.deepEqual(W.MAP.floors, O.MAP.floors);
  assert.deepEqual(W.MAP.solids, O.MAP.solids);
  assert.deepEqual(W.MAP.texts, O.MAP.texts);
  assert.deepEqual({ ...shaft, cuts: undefined }, { ...O.MAP.shafts[0], cuts: undefined });
  const old = O.MAP.objects.find(o => o.id === 'rope');
  for (const k of Object.keys(old)) assert.deepEqual(rope[k], old[k]);
  // A run with no lowering is the same as in world 26: the same inputs give the same state, apart from the new value of the lamp.
  const same = S => JSON.stringify({ ...S, world: 0, lamp: { lit: S.lamp.lit, strike: S.lamp.strike } });
  const walk = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(S);
  };
  assert.equal(walk(W), walk(O));
  const pulls = C => {
    const S = atGalleryDoor(C, 'hand');
    Object.assign(S, { x: 27.3, z: -16.1 });
    const use = new Set([5, 20, 400, 420, 440, 460, 500, 520, 700, 715, 1000]);
    for (let i = 0; i < 1300; i++) C.step(S, { use: use.has(i) }, DT);
    assert.equal(C.audit(S), '');
    return same(S);
  };
  assert.equal(pulls(W), pulls(O));
  assert.match(pulls(W), /"word":true/);
});

test('world 27: the lantern goes down the shaft, the rope jerks two times, a weak light stays, and the adventurer walks out with no lamp', async () => {
  const W = await import('../worlds/27/core.js');
  const { run, go, take, WAY_OUT } = w5(W);
  const rope = W.MAP.objects.find(o => o.id === 'rope');
  const secs = s => Math.round(s / DT), KINDS = ['lower', 'lamp-stop', 'answer', 'lamp-gone', 'catch', 'pull', 'pull-end', 'tube-up'];
  // The adventurer at the ring, after the sheet: the tube came up two times, and the chalk went down. Each of these steps has its own test in world 26.
  const ready = () => {
    const S = atGalleryDoor(W, 'hand');
    Object.assign(S, { x: 27.3, z: -16.1 });
    Object.assign(S.rope, { tube: 'up', load: 2, cargo: 'chalk', hauls: 4 });
    Object.assign(S.flags, { word: true, map: true, sent: true });
    assert.equal(W.audit(S), '');
    run(S, {});
    return S;
  };
  // Without the sheet, or with an unlit lantern, the ring has the text of the pull.
  const N = ready(); N.flags.map = false; N.rope.load = 1; N.rope.cargo = null;
  assert.equal(W.promptOf(N, rope), 'F: Pull the rope');
  const U = ready(); U.lamp.lit = false;
  assert.equal(W.promptOf(U, rope), 'F: Pull the rope');
  // With the sheet and the lit lantern, the text is "F: Lower the lantern". F puts the lantern on the rope.
  // The adventurer stands to the west of the ring: the ring is in range there, and the tube is not.
  const S = ready();
  Object.assign(S, { x: 26.2, z: -16.1 });
  run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, rope)], ['rope', 'F: Lower the lantern']);
  take();
  run(S, { use: true });
  assert.deepEqual(take(...KINDS), [{ t: 'lower', id: 'rope', object: 'lantern' }]);
  assert.deepEqual([S.carried.includes('lantern'), S.lamp.lit, S.lamp.down.phase, S.near, S.flags.lowered], [false, true, 'going', null, true]);
  // It goes down at 0.5 m/s to 5.5 m: 11 seconds. While it moves, the ring has no text, and F does nothing.
  const seen = [];
  let depth = 0;
  for (let i = 1; i <= secs(20) && S.lamp.down.phase !== 'gone'; i++) {
    run(S, { use: i % 45 === 0 });
    assert.equal(S.near, null, 'the ring has no text while the lantern moves');
    assert.ok(S.lamp.down.depth >= depth - 1e-9 && S.lamp.down.depth - depth <= 1.1 * DT + 1e-9, 'the lantern goes down and does not jump');
    depth = S.lamp.down.depth;
    if (S.lamp.down.phase !== 'gone') assert.equal(S.lamp.lit, true);
    for (const e of take(...KINDS)) seen.push([i, e.t]);
  }
  assert.deepEqual(seen.map(e => e[1]), ['lamp-stop', 'answer', 'answer', 'lamp-gone']);
  assert.ok(Math.abs(seen[0][0] - secs(11)) <= 2, `the stop comes at step ${seen[0][0]}`);
  assert.ok(Math.abs(seen[1][0] - seen[0][0] - secs(4)) <= 2 && Math.abs(seen[2][0] - seen[1][0] - secs(0.5)) <= 1 && Math.abs(seen[3][0] - seen[2][0] - secs(2)) <= 2);
  // The lantern is gone and not lit. No tube comes. The ring has the text of the pull again, and two pulls get two jerks.
  assert.deepEqual([S.lamp.down.phase, S.lamp.lit, S.rope.tube, S.rope.load, S.carried.includes('lantern')], ['gone', false, 'up', 2, false]);
  assert.ok(S.lamp.down.depth > W.MAP.shafts[0].down);
  run(S, {}, 2);
  assert.deepEqual([S.near, W.promptOf(S, rope)], ['rope', 'F: Pull the rope']);
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  const again = [];
  for (let i = 0; i < secs(10); i++) { run(S, {}); for (const e of take(...KINDS)) again.push(e.t); }
  assert.deepEqual(again, ['pull-end', 'answer', 'answer']);
  // The walk back with no lamp: no chalk shows, and the flint has the text for a strike with no lantern.
  for (const [x, z] of [[27.3, -9.8], [24.5, -9.8], [23.8, -10.3]]) go(S, x, z);
  assert.equal(W.promptOf(S, W.MAP.objects.find(o => o.id === 'flint')), 'F: Strike the flint');
  for (const t of W.MAP.texts) if (t.lamp) assert.equal(W.chalkShown(S, t), false);
  for (const [x, z] of [[24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.4, -8.9], [13.4, -9.8], [10, -9.8]]) go(S, x, z);
  // The Draught Room is the dark at each place, so the coal shows the pits. The shelf has no text.
  assert.equal(S.dark, true);
  // The way of the chalk marks goes around the middle pedestal and between the pits.
  for (const [x, z] of [[9.6, -9.8], [9.6, -10.6], [8, -10.6], [8, -9.8], [5.6, -9.8]]) go(S, x, z);
  assert.deepEqual([S.dark, S.near, S.pit], [true, null, null]);
  // In the Listening Chamber, the first place of the lantern is empty: no text shows there.
  go(S, 0, -9.8); go(S, 0, -10.6);
  assert.deepEqual([S.near, S.dark], [null, false]);
  for (const [x, z] of WAY_OUT) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.ok(W.endingOf(S, S.over).text.endsWith('You carry word and a map from Orla Venn. She has her light again.'));
  // The Draught Room is the dark from the moment that the lantern is on the rope, also while the lantern is lit on its way down.
  const D = ready();
  run(D, { use: true });
  Object.assign(D, { x: 10, z: -9.8 });
  run(D, {});
  assert.deepEqual([D.lamp.lit, D.lamp.down.phase, D.dark], [true, 'going', true]);
});

// World 28: the adventurer at the ring after the sheet, with the Listener locked on the plate. The lantern goes down, and the run goes on until the plate lets the Listener go.
// "seen" gets the events of that time, each with the number of its step.
function afterLowering(W, helpers, seen = []) {
  const { run, take } = helpers;
  const S = atGalleryDoor(W, 'hand');
  Object.assign(S, { x: 26.2, z: -16.1 });
  Object.assign(S.rope, { tube: 'up', load: 2, cargo: 'chalk', hauls: 4 });
  Object.assign(S.flags, { word: true, map: true, sent: true });
  assert.equal(W.audit(S), '');
  run(S, {}); run(S, { use: true });
  assert.equal(S.lamp.down.phase, 'going');
  take();
  for (let i = 1; i <= 700 && !S.listener.again; i++) { run(S, {}); for (const e of take('lamp-gone', 'release', 'warn', 'step', 'over')) seen.push([i, e]); }
  return S;
}

test('world 28: two seconds after the lantern is out of view, the plate lets the Listener go, and a run with no lowering is as in world 27', async () => {
  const W = await import('../worlds/28/core.js'), O = await import('../worlds/27/core.js');
  const helpers = w5(W), { run, stare, take } = helpers;
  const actor = W.MAP.actors[0], rope = W.MAP.objects.find(o => o.id === 'rope'), room = W.MAP.floors.find(f => f.id === 'room'), plate = W.MAP.plates[0];
  // The numbers: two seconds, the floor of the first room, 0.4 m from each wall, and the low tone within 3 m of the service door and of the north doorway.
  assert.deepEqual(rope.frees, { actor: 'listener', after: 2 });
  assert.deepEqual([actor.again.floor, actor.again.margin, actor.again.warn.within], ['room', 0.4, 3]);
  const door = W.MAP.solids.find(s => s.id === 'service-door'), north = W.MAP.solids.find(s => s.id === 'door-north');
  assert.deepEqual(actor.again.warn.at, [[door.x0, (door.z0 + door.z1) / 2], [(north.x0 + north.x1) / 2, north.z1]]);
  assert.equal(+(room.z1 - actor.again.margin).toFixed(2), actor.zmax, 'the margin is that of the south doorway');
  // The map is that of world 27, apart from the new values of the Listener and of the rope.
  for (const k of ['floors', 'solids', 'texts', 'plates', 'zones', 'shafts']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  // A run with no lowering is the same as in world 27: the same inputs give the same state.
  const same = S => JSON.stringify({ ...S, world: 0 });
  const walk = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(S);
  };
  assert.equal(walk(W), walk(O));
  const hunt = C => {
    const S = C.create(41);
    Object.assign(S, { x: 0, z: -8 });
    S.carried = ['lantern']; S.flags.took = true;
    Object.assign(S.listener, { since: 2, awake: true, lit: 0.25 });
    S.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !S.over; i++) C.step(S, { f: 1, turn: Math.sin(i / 20) }, DT);
    return same(S);
  };
  assert.equal(hunt(W), hunt(O));
  // The lantern goes down. Two seconds after it is out of view, the event "release" comes one time.
  const seen = [], S = afterLowering(W, helpers, seen);
  assert.deepEqual(seen.map(e => e[1].t), ['lamp-gone', 'release']);
  assert.deepEqual(seen[1][1], { t: 'release', id: 'plate', actor: 'listener' });
  assert.ok(Math.abs(seen[1][0] - seen[0][0] - Math.round(2 / DT)) <= 1, `the release comes ${seen[1][0] - seen[0][0]} steps after the lantern is gone`);
  // The plate is up, and it does not lock again. The Listener is free, on the plate. The slab to the east stays open.
  assert.deepEqual([S.plate.locked, S.plate.spent, S.plate.pressed, S.listener.locked, S.listener.again, S.listener.awake], [false, true, false, false, true, true]);
  assert.deepEqual([S.listener.x, S.listener.z], [-2, 0.8]);
  assert.ok(S.gates['slab-east'] > 0);
  run(S, {}, 300);
  assert.deepEqual(take('release', 'over', 'step'), [], 'at the shaft, the adventurer is safe, and no second release comes');
  assert.deepEqual([S.listener.x, S.listener.z, S.over], [-2, 0.8, null]);
  // The adventurer steps on the plate beside the Listener, with a look at its eye: the plate sinks with its scrape, and it does not lock.
  Object.assign(S, { x: -1.5, z: 1.6 });
  S.gates['service-door'] = 1.4;
  stare(S); run(S, {});
  assert.deepEqual(take('plate-down', 'lock'), [{ t: 'plate-down', id: 'plate' }]);
  for (let i = 0; i < 60; i++) { stare(S); run(S, {}); }
  assert.deepEqual([S.plate.pressed, S.plate.locked, S.listener.locked, S.over], [true, false, false, null]);
  assert.ok(Math.hypot(S.listener.x - plate.x, S.listener.z - plate.z) <= plate.radius, 'the Listener stands on the plate until it walks');
  // The end screen: the new sentence is the first one after the title, only with the note. The text does not name the lantern then.
  const base = 'You did not look at it, and it walked. The run is complete. No player wins, and no player loses.';
  assert.deepEqual(W.endingOf(S, 'caught'), { title: 'The Listener reached you.', text: 'The word of Orla Venn stays below. ' + base });
  const noNote = JSON.parse(JSON.stringify(S)); noNote.flags.word = false;
  assert.equal(W.endingOf(noNote, 'caught').text, base);
  assert.deepEqual(W.endingOf(W.create(1), 'caught'), { title: O.ENDINGS.caught.title, text: O.ENDINGS.caught.text });
  assert.ok(W.endingOf(S, 'exit').text.endsWith('You carry word and a map from Orla Venn. She has her light again.'));
});

test('world 28: with the look to the Listener, the adventurer walks from the service door to the exit; with the back to it, the run ends with the new sentence', async () => {
  const W = await import('../worlds/28/core.js');
  const helpers = w5(W), { run, face, stare, go, take } = helpers;
  const BACK = [[27.3, -16.1], [27.3, -9.8], [24.5, -9.8], [24.3, -9.1], [21.5, -9.1], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [9, 1.8]];
  // Back from the shaft and through the service passage. Far from the room, no tone plays. Within 3 m of the service door, the low tone plays one time.
  const S = afterLowering(W, helpers);
  for (const [x, z] of BACK) go(S, x, z);
  assert.deepEqual(take('warn', 'step', 'over'), []);
  go(S, 5.5, 1.8); go(S, 5.2, 1.5);
  assert.deepEqual(take('warn'), [{ t: 'warn', id: 'listener' }]);
  // The bar, and the open door. From the passage, the adventurer is safe, also with the back to the room. The Listener turns its eye to the adventurer.
  run(S, { use: true }); run(S, {}, 50);
  assert.equal(W.blocked(4.05, 1.5, W.PLAYER.radius, S), false);
  go(S, 4.6, 1.5);
  face(S, 90); run(S, {}, 300);
  assert.deepEqual([S.over, S.listener.x, S.listener.z], [null, -2, 0.8]);
  assert.ok(Math.abs(S.listener.yaw - Math.atan2(S.listener.x - S.x, S.listener.z - S.z)) < 1e-9);
  assert.deepEqual(take('warn', 'step'), [], 'the tone plays one time in the run');
  // Into the room with the eye on the screen, sideways along the south wall, and backward into the entrance passage. The Listener does not move.
  const T = JSON.parse(JSON.stringify(S)), U = JSON.parse(JSON.stringify(S));
  for (const [x, z] of [[3.4, 1.5], [2.5, 2.4], [0.2, 2.5], [0, 3.4]]) {
    go(S, x, z, stare);
    assert.deepEqual([S.over, S.listener.x, S.listener.z, S.listener.seen], [null, -2, 0.8, true], `the Listener stands while the adventurer goes to ${x}, ${z}`);
  }
  // In the entrance passage, the adventurer is safe, also with the back to the Listener. The exit works as before.
  face(S, 180); run(S, {}, 60);
  assert.deepEqual([S.over, S.listener.x, S.listener.z], [null, -2, 0.8]);
  go(S, 0, 6);
  assert.equal(S.leaving, 'exit');
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.ok(W.endingOf(S, S.over).text.endsWith('You carry word and a map from Orla Venn. She has her light again.'));
  // The second run: in the first room, the adventurer turns the back to the Listener. It walks, and the run ends with the new sentence.
  go(T, 3, 1.5, stare);
  assert.equal(T.over, null);
  face(T, 90);
  take();
  run(T, {}, 90);
  assert.equal(T.over, 'caught');
  assert.ok(take('step').length > 3, 'the Listener walks with its step sounds');
  assert.equal(W.endingOf(T, T.over).title, 'The Listener reached you.');
  assert.ok(W.endingOf(T, T.over).text.startsWith('The word of Orla Venn stays below. You did not look at it, and it walked.'));
  assert.equal(W.audit(T), '');
  // The third run: the Listener walks while the adventurer is in the room, and it stops when the adventurer steps out. It stays in the room, 0.4 m from each wall.
  Object.assign(U, { x: 3.6, z: 1.5 }); face(U, 90);
  run(U, {}, 5);
  assert.equal(U.over, null);
  assert.ok(U.listener.x > -1.9, 'the Listener walked');
  Object.assign(U, { x: 4.6, z: 1.5 });
  run(U, {});
  const at = [U.listener.x, U.listener.z];
  run(U, {}, 300);
  assert.deepEqual([U.over, U.listener.x, U.listener.z], [null, ...at], 'it stands still while the adventurer is in the passage');
  // In the doorway, below the lintel, the adventurer is still on the floor of the room: the Listener comes to its limit and reaches the adventurer.
  const V = JSON.parse(JSON.stringify(U));
  Object.assign(V, { x: 3.7, z: 1.5 }); face(V, 90);
  run(V, {}, 90);
  assert.equal(V.over, 'caught');
  assert.ok(V.listener.x <= 3.6 + 1e-9 && Math.abs(V.listener.z) <= 2.6 + 1e-9, `the Listener is at x ${V.listener.x}`);
  // From the north: in the dark passage, the adventurer is safe. One step into the room with the back to the Listener, and it walks.
  Object.assign(U, { x: 0, z: -3.6 }); face(U, 0);
  run(U, {});
  const from = [U.listener.x, U.listener.z];
  run(U, {}, 300);
  assert.deepEqual([U.over, U.listener.x, U.listener.z], [null, ...from]);
  Object.assign(U, { x: 0, z: -2.6 });
  run(U, {}, 90);
  assert.equal(U.over, 'caught');
  assert.ok(U.listener.z >= -2.6 - 1e-9);
});

test('world 29: ten seconds after the lantern is out of view the rope goes tight, four hauls bring up the roll, and the last sheet gives the exit the line with two maps', async () => {
  const W = await import('../worlds/29/core.js'), O = await import('../worlds/28/core.js');
  const helpers = w5(W), { run, go, take } = helpers;
  const rope = W.MAP.objects.find(o => o.id === 'rope'), roll = W.MAP.objects.find(o => o.id === 'roll'), tube = W.MAP.objects.find(o => o.id === 'tube'), south = W.MAP.solids.find(s => s.id === 'curb-south');
  const secs = s => Math.round(s / DT), KINDS = ['roll-catch', 'haul', 'roll-up', 'pull', 'pull-end', 'answer', 'catch', 'tube-up', 'release'];
  const watch = (S, n) => { const out = []; for (let i = 1; i <= n; i++) { run(S, {}); for (const e of take(...KINDS)) out.push([i, e.t]); } return out; };
  // The numbers: 10 seconds, four hauls, and a roll of 0.25 m by 0.04 m on the south curb, with its east end 0.2 m west of the middle of the ring. It is not solid.
  assert.deepEqual(rope.sends, { object: 'roll', after: 10, hauls: 4 });
  assert.deepEqual([roll.long, roll.thick, roll.y, roll.z, +(rope.x - roll.x - roll.long / 2).toFixed(3), roll.range], [0.25, 0.04, south.y1, rope.z, 0.2, 1.5]);
  assert.ok(roll.x - roll.long / 2 > south.x0 && roll.x + roll.long / 2 < tube.x - tube.long / 2);
  assert.equal(W.MAP.solids.some(s => s.id === 'roll'), false);
  assert.deepEqual([roll.prompt, roll.again, roll.title, roll.plinths, roll.empty, roll.tally, roll.rays], ['F: Unroll the sheet', 'F: Read', 'A sheet by lamp-light', 12, 'north', 4, 8]);
  // The map is that of world 28, with the roll as one more object.
  for (const k of ['floors', 'solids', 'texts', 'plates', 'zones', 'shafts', 'actors']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'roll' && o.id !== 'rope'), O.MAP.objects.filter(o => o.id !== 'rope'));
  // A run with no lowering, and a run up to the release of the Listener, are the same as in world 28, apart from the new values of the rope.
  const same = S => { const { roll: a, pulls: b, ...line } = S.rope, lamp = { ...S.lamp, down: S.lamp.down ? { ...S.lamp.down, wait: 0 } : null }; return JSON.stringify({ ...S, world: 0, rope: line, lamp }); };
  const walk = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(S);
  };
  assert.equal(walk(W), walk(O));
  const S = afterLowering(W, helpers);
  assert.equal(same(S), same(afterLowering(O, w5(O))));
  assert.deepEqual([S.rope.roll, S.near, W.promptOf(S, rope)], ['none', 'rope', 'F: Pull the rope']);
  // The release came 2 seconds after the lantern was gone. One pull is open when the rope goes tight, 8 seconds later: it gets no answer.
  take();
  run(S, {}, secs(6.5));
  run(S, { use: true });
  assert.equal(S.rope.n, 1);
  take();
  let seen = watch(S, secs(4));
  assert.deepEqual(seen.map(e => e[1]), ['roll-catch']);
  assert.ok(Math.abs(seen[0][0] + secs(6.5) + 1 - secs(8)) <= 2, `the rope goes tight ${seen[0][0] + secs(6.5) + 1} steps after the release`);
  assert.deepEqual([S.rope.roll, S.rope.n, S.rope.due, S.rope.tube, W.promptOf(S, rope)], ['tight', 0, null, 'up', 'F: Haul the rope']);
  assert.deepEqual(watch(S, secs(8)), [], 'no answer comes, and the bolts do not sound a second time');
  // Two hauls, a walk away, and two more hauls: the state stays. Each haul is soft: it has the creak only.
  for (let n = 1; n <= 2; n++) { run(S, { use: true }); assert.deepEqual(take(...KINDS), [{ t: 'haul', id: 'rope', n, soft: true }]); run(S, {}, secs(0.3)); }
  go(S, 27.3, -12); go(S, 26.2, -16.1);
  assert.deepEqual([S.rope.roll, S.rope.pulls, S.near], ['tight', 2, 'rope']);
  take();
  run(S, { use: true }); run(S, {}, secs(0.3)); run(S, { use: true });
  assert.deepEqual(take(...KINDS), [{ t: 'haul', id: 'rope', n: 3, soft: true }, { t: 'haul', id: 'rope', n: 4, soft: true }, { t: 'roll-up', id: 'roll' }]);
  // The roll wins over the ring and the tube until the first read. F opens the panel, which is one drawing with no text.
  run(S, {});
  assert.deepEqual([S.rope.roll, S.near, W.promptOf(S, roll)], ['up', 'roll', 'F: Unroll the sheet']);
  Object.assign(S, { x: 27.65, z: -16.1 });
  run(S, {});
  assert.equal(S.near, 'roll', 'the roll wins also at the tube');
  assert.deepEqual(W.pageOf(S, roll), { key: 'roll', title: 'A sheet by lamp-light', text: [], sheet: 'room', flag: 'maps' });
  assert.ok(W.endingOf(S, 'exit').text.endsWith('You carry word and a map from Orla Venn. She has her light again.'));
  take();
  run(S, { use: true });
  assert.deepEqual(take('open'), [{ t: 'open', id: 'roll' }]);
  assert.deepEqual([S.reading, S.flags.maps], ['roll', true]);
  run(S, { use: true }); run(S, {});
  // After the first read, the nearest thing counts: the tube here, the roll to the west of the ring, and the ring at the ring.
  assert.deepEqual([S.reading, S.near], [null, 'tube']);
  Object.assign(S, { x: 26.9, z: -16.1 }); run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, roll)], ['roll', 'F: Read']);
  Object.assign(S, { x: 27.3, z: -16.1 }); run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, rope)], ['rope', 'F: Pull the rope']);
  // Two pulls get two jerks, as before. No more thing comes on the rope.
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); take();
  assert.deepEqual(watch(S, secs(14)).map(e => e[1]), ['pull-end', 'answer', 'answer']);
  assert.deepEqual([S.rope.roll, S.rope.pulls, S.rope.tube, S.rope.load], ['up', 4, 'up', 2]);
  // The end screen: the line with two maps, and the sentence about her light. The ending of the Listener is as in world 28.
  assert.ok(W.endingOf(S, 'exit').text.endsWith('No player wins, and no player loses. You carry word and two maps from Orla Venn. She has her light again.'));
  assert.deepEqual(W.endingOf(S, 'caught'), O.endingOf(S, 'caught'));
  // The Listener is free in the first room, as in world 28: the last sheet does not change that.
  assert.deepEqual([S.listener.again, S.plate.spent, S.listener.x, S.listener.z], [true, true, -2, 0.8]);
  // The rope goes tight also when the adventurer does not wait at the shaft, and the roll waits there.
  const B = afterLowering(W, w5(W));
  Object.assign(B, { x: 21.5, z: -9.1 });
  for (let i = 0; i < secs(9); i++) W.step(B, {}, DT);
  assert.equal(W.audit(B), '');
  assert.deepEqual([B.rope.roll, B.near], ['tight', null]);
});

test('world 30: the back of the Listener has a tally of twelve strokes, and the held Listener does not turn, so the adventurer can walk around it', async () => {
  const W = await import('../worlds/30/core.js'), O = await import('../worlds/29/core.js');
  const helpers = w5(W), { run, face, go, take } = helpers;
  const actor = W.MAP.actors[0], K = actor.mark, marks = W.markOf(actor);
  // The mark: twelve strokes in one row, two groups of four with a fifth across them, and then two strokes. No group of two has a stroke across it.
  assert.deepEqual([K.strokes, K.group, K.high, K.gap, K.pitch, K.y, K.wide, K.tall, K.off], [12, 5, 0.05, 0.015, 0.1, 1.2, 0.3, 0.1, 0.005]);
  assert.equal(marks.length, 12);
  assert.equal(marks.map(s => s.cross ? 'x' : 'i').join(''), 'iiiixiiiixii');
  // The strokes are 0.015 m apart, and the groups are 0.1 m apart from start to start. The row is in the middle of the plane.
  const ups = marks.filter(s => !s.cross);
  assert.deepEqual(ups.map((s, n) => n ? +(s.x - ups[n - 1].x).toFixed(4) : 0), [0, 0.015, 0.015, 0.015, 0.055, 0.015, 0.015, 0.015, 0.055, 0.015]);
  assert.deepEqual([+(ups[4].x - ups[0].x).toFixed(4), +(ups[8].x - ups[4].x).toFixed(4), +(ups[0].x + ups[9].x).toFixed(6)], [0.1, 0.1, 0]);
  // With the two strokes across, the row is about 0.23 m wide. It is on the plane, and the plane is on the back of the body, below the head.
  const crosses = marks.filter(s => s.cross), left = Math.min(ups[0].x, ...crosses.map(s => s.x0)), right = Math.max(ups[9].x, ...crosses.map(s => s.x1));
  assert.ok(right - left > 0.21 && right - left < 0.24, `the row is ${(right - left).toFixed(3)} m wide`);
  for (const s of crosses) assert.ok(s.x0 < s.x && s.x1 > s.x && s.x1 - s.x0 > 3 * K.gap, 'a stroke across a group is wider than the group');
  assert.ok(right - left < K.wide && K.high < K.tall && K.wide < actor.body.w && K.y + K.tall / 2 < actor.body.h && K.y > 1);
  // The rules and the map are those of world 29: the same inputs give the same state, for a walk and for a hunt.
  for (const k of ['floors', 'solids', 'texts', 'plates', 'zones', 'shafts', 'objects']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual({ ...actor, mark: undefined }, { ...O.MAP.actors[0], mark: undefined });
  const same = S => JSON.stringify({ ...S, world: 0 });
  const walk = C => {
    const S = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(S, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(S);
  };
  assert.equal(walk(W), walk(O));
  // The hunt and the lock. The adventurer stands south of the plate with the back to the Listener, which comes from the north and turns its eye to the adventurer.
  const hunted = C => {
    const S = C.create(43);
    Object.assign(S, { x: -2, z: 2.5 });
    S.carried = ['lantern']; S.flags.took = true;
    Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, x: -2, z: -2 });
    S.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    S.yaw = Math.PI;
    assert.equal(C.audit(S), '');
    const seen = [];
    for (let i = 0; i < 90 && !S.listener.locked && !S.over; i++) { seen.push(...C.step(S, {}, DT)); if (!S.listener.locked) assert.ok(Math.abs(S.listener.yaw - Math.atan2(S.listener.x - S.x, S.listener.z - S.z)) < 1e-9, 'it turns its eye to the adventurer while it walks'); }
    return { S, seen };
  };
  const { S, seen } = hunted(W);
  assert.equal(same(S), same(hunted(O).S));
  assert.ok(seen.some(e => e.t === 'lock'));
  assert.deepEqual([S.listener.locked, S.plate.locked, S.over], [true, true, null]);
  // The held Listener looks south, to the place of the adventurer at the lock. Its back is to the north.
  const L = S.listener, yaw = L.yaw, at = [L.x, L.z], front = [-Math.sin(yaw), -Math.cos(yaw)];
  assert.ok(front[1] > 0.99, 'the front of the held Listener is to the south');
  // The adventurer walks around it, to its north side, with no look at it and with a look at it. It does not turn, it does not walk, and it does not end the run.
  for (const [x, z, deg] of [[-0.8, 2.5, 90], [-0.8, 0.2, 0], [-2, -0.2, 180], [-3.2, 0.2, 90], [-3.2, 2.4, 0], [-3.2, 0.2, 90], [-2, -0.2, 180]]) {
    go(S, x, z);
    face(S, deg); run(S, {}, 20);
    assert.deepEqual([S.listener.yaw, S.listener.x, S.listener.z, S.listener.locked, S.over], [yaw, ...at, true, null], `the held Listener does not turn while the adventurer is at ${x}, ${z}`);
  }
  // On the north side, the adventurer is behind the figure, 1.5 m or less from its back, and looks at it: the place to count the strokes.
  const to = [S.x - L.x, S.z - L.z], far = Math.hypot(...to);
  assert.ok((to[0] * front[0] + to[1] * front[1]) / far < -0.95 && far < 1.5, 'the adventurer is behind the Listener');
  assert.deepEqual(take('over', 'step'), []);
  // The body is solid there, and the adventurer leaves through the entrance.
  assert.equal(W.blocked(L.x, L.z + 0.1, W.PLAYER.radius, S), true);
  for (const [x, z] of [[-0.8, 0.2], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  // After the plate lets it go, it turns its eye to the adventurer at each time again, also while it stands.
  const F = afterLowering(W, w5(W)), turned = P => Math.abs(F.listener.yaw - Math.atan2(F.listener.x - P.x, F.listener.z - P.z)) < 1e-9;
  const before = F.listener.yaw;
  F.gates['service-door'] = 1.4;
  Object.assign(F, { x: 4.6, z: 1.5 }); W.step(F, {}, DT);
  assert.ok(turned(F));
  Object.assign(F, { x: 0, z: -3.6 }); W.step(F, {}, DT);
  assert.ok(turned(F) && F.listener.yaw !== before);
  assert.equal(W.audit(F), '');
});

test('world 31: the chalk drawing of the plate is on the north wall of the first room, and only the lit lantern in that room shows it', async () => {
  const W = await import('../worlds/31/core.js'), O = await import('../worlds/30/core.js');
  const { run, face, stare, go, take, toLantern } = w5(W);
  const room = W.MAP.floors.find(f => f.id === 'room'), plate = W.MAP.plates[0], slab = W.MAP.solids.find(s => s.id === 'door-north'), chalk = W.MAP.texts.find(t => t.id === 'chalk-plate');
  // The place: flat on the north wall, 2 m from the west wall and 1.4 m above the floor, directly north of the plate and west of the slab. 1.2 m by 0.6 m, with no words.
  assert.deepEqual([chalk.z, chalk.face, chalk.x - room.x0, chalk.y, chalk.width, chalk.height, chalk.lines, chalk.signs], [room.z0, 'south', 2, 1.4, 1.2, 0.6, undefined, undefined]);
  assert.ok(chalk.x === plate.x && chalk.x + chalk.width / 2 < slab.x0 && chalk.y + chalk.height / 2 < W.MAP.height);
  // The two parts fill the width: each 0.5 m, with 0.2 m between them. The numbers of the drawing.
  assert.equal(+(2 * chalk.part + chalk.between).toFixed(2), chalk.width);
  assert.deepEqual([chalk.draw, chalk.eye, chalk.steps, chalk.mark, chalk.square, chalk.lantern, chalk.rays, chalk.bolts], ['lock', 0.12, 5, 0.05, 0.16, 0.06, 8, 4]);
  // The rule is that of her other chalk: the lit lantern, the floor of the first room, 5 m, a fade of 0.5 seconds and a sound of 0.6 seconds.
  assert.deepEqual([chalk.lamp, chalk.floor, chalk.within, chalk.fade, chalk.sound], ['lantern', 'room', 5, 0.5, 0.6]);
  // The map and the rules are those of world 30. The chalk map in the service passage is the same.
  for (const k of ['floors', 'solids', 'plates', 'zones', 'shafts', 'objects', 'actors', 'lights']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.texts.filter(t => t.id !== 'chalk-plate'), O.MAP.texts);
  // The run of the text. Open the north wall, take the lantern, and walk backward to the first room with the Listener on the screen.
  const play = C => {
    const h = w5(C), S = C.create(3), log = [];
    h.toLantern(S);
    h.run(S, { use: true });
    for (let i = 0; i < Math.ceil(2.4 / DT); i++) { h.stare(S); h.run(S, {}); }
    h.go(S, 0, -8, h.stare); h.go(S, 0, -3.5, h.stare);
    log.push(C.chalkShown ? ['passage', C.MAP.texts.filter(t => t.lamp).map(t => C.chalkShown(S, t))] : null);
    h.go(S, 0, -2.6, h.stare);
    // To the south wall, directly south of the plate, with the look to the Listener. Then the adventurer turns the back to it.
    for (const [x, z] of [[-1, -1.2], [-1, 2.4], [-2, 2.5]]) h.go(S, x, z, h.stare);
    h.face(S, 180);
    for (let i = 0; i < 150 && !S.listener.locked && !S.over; i++) h.run(S, {});
    return { S, h, log };
  };
  const { S, h } = play(W);
  assert.deepEqual([S.over, S.listener.locked, S.plate.locked, S.lamp.lit], [null, true, true, true], 'the plate locks the Listener, as in the right part of the drawing');
  // The same inputs give the same state in world 30, apart from the record that the drawing showed.
  const same = T => { const flags = { ...T.flags }; delete flags['saw-chalk-plate']; return JSON.stringify({ ...T, world: 0, flags }); };
  assert.equal(same(S), same(play(O).S));
  assert.equal(S.flags['saw-chalk-plate'], true);
  // The chalk sound came one time in that run, when the adventurer came onto the floor of the first room. In the dark passage, the drawing did not show.
  const B = W.create(3);
  toLantern(B); run(B, { use: true });
  for (let i = 0; i < Math.ceil(2.4 / DT); i++) { stare(B); run(B, {}); }
  go(B, 0, -8, stare); go(B, 0, -3.5, stare);
  assert.ok(Math.hypot(B.x - chalk.x, B.z - chalk.z) < chalk.within);
  assert.equal(W.chalkShown(B, chalk), false, 'in the dark passage, the wall is plain stone');
  take();
  go(B, 0, -2.6, stare);
  assert.equal(W.chalkShown(B, chalk), true);
  assert.deepEqual(take('chalk'), [{ t: 'chalk', id: 'chalk-plate', seconds: 0.6 }]);
  // With the Listener locked: at the east torch, the drawing is more than 5 m away. Back near the plate, it shows again, with no second sound.
  h.take();
  h.go(S, -0.8, 2.5); h.go(S, 3, 0.9);
  assert.ok(Math.hypot(S.x - chalk.x, S.z - chalk.z) > chalk.within);
  assert.equal(W.chalkShown(S, chalk), false);
  h.go(S, -0.8, 0.2);
  assert.equal(W.chalkShown(S, chalk), true);
  assert.deepEqual(h.take('chalk'), []);
  // With an unlit lantern, or with no lantern in the hand, the wall is plain stone, also in the light of the torches.
  const U = JSON.parse(JSON.stringify(S)); U.lamp.lit = false;
  assert.equal(W.chalkShown(U, chalk), false);
  const N = W.create(1); Object.assign(N, { x: -2, z: -2 });
  for (let i = 0; i < 30; i++) W.step(N, {}, DT);
  assert.deepEqual([W.chalkShown(N, chalk), N.flags['saw-chalk-plate']], [false, undefined]);
  // The adventurer leaves through the entrance.
  for (const [x, z] of [[0, 2.5], [0, 6]]) h.go(S, x, z);
  h.run(S, {}); h.run(S, { use: true });
  assert.equal(S.over, 'exit');
  void face;
});

test('world 32: when the lowered lantern passes 2 m, one stroke is cut across the four strokes of the top row of the shaft tally, one time', async () => {
  const W = await import('../worlds/32/core.js'), O = await import('../worlds/31/core.js');
  const { run, take } = w5(W);
  const shaft = W.MAP.shafts[0], K = shaft.cuts, c = W.countOf(shaft), rope = W.MAP.objects.find(o => o.id === 'rope');
  // The numbers: 2 m, 0.2 seconds, six chips that drop 0.2 m and fade in 0.4 seconds. The rows of the tally are those of world 31.
  assert.deepEqual(K.count, { depth: 2, time: 0.2, chips: 6, drop: 0.2, fade: 0.4 });
  assert.deepEqual(W.cutRows(shaft), O.cutRows(O.MAP.shafts[0]));
  assert.deepEqual(W.cutRows(shaft)[0], { depth: 1.2, full: 3, loose: 4 }, 'before the lowering, the top row ends in four strokes');
  assert.deepEqual({ ...K, count: undefined }, { ...O.MAP.shafts[0].cuts, count: undefined });
  // The new stroke goes across the four loose strokes of the top row, as the last stroke of a full group: 0.6 of a gap past the first and the last stroke.
  const left = (shaft.x1 - shaft.x0 - ((K.groups - 1) * K.pitch + 3 * K.gap)) / 2, first = left + K.first.groups * K.pitch, last = first + 3 * K.gap;
  assert.ok(c.x0 < first && c.x1 > last && Math.abs(first - c.x0 - 0.6 * K.gap) < 1e-9 && Math.abs(c.x1 - last - 0.6 * K.gap) < 1e-9);
  assert.ok(c.top > K.top && c.foot < K.top + K.high && c.foot - c.top > K.high * 0.6, 'it is in the height of the strokes of the top row');
  assert.ok(c.x1 < first + K.pitch - K.gap, 'it does not touch the place of the next group');
  // The lantern still lights the top row at that moment: it is 0.8 m below it, with a light of 5 m. The stop is far below.
  assert.ok(K.count.depth - K.top < 1 && K.count.depth < rope.stop && W.MAP.objects.find(o => o.id === 'lantern').carry === 5);
  // The lowering. The event "cut" comes one time, 4 seconds after the start, when the depth passes 2 m.
  const ready = C => {
    const S = atGalleryDoor(C, 'hand');
    Object.assign(S, { x: 26.2, z: -16.1 });
    Object.assign(S.rope, { tube: 'up', load: 2, cargo: 'chalk', hauls: 4 });
    Object.assign(S.flags, { word: true, map: true, sent: true });
    return S;
  };
  const S = ready(W);
  assert.equal(W.audit(S), '');
  run(S, {}); take();
  run(S, { use: true });
  assert.deepEqual([S.lamp.down.phase, !!S.lamp.down.cut, S.flags.counted], ['going', false, undefined]);
  const seen = [];
  for (let i = 1; i <= 700 && S.lamp.down.phase !== 'gone'; i++) {
    const before = S.lamp.down.depth;
    run(S, {});
    for (const e of take('cut')) seen.push([i, e, before, S.lamp.down.depth]);
    assert.equal(!!S.lamp.down.cut, S.lamp.down.depth >= 2 - 1e-9);
  }
  assert.equal(seen.length, 1, 'the tally counts one time');
  assert.deepEqual(seen[0][1], { t: 'cut', id: 'shaft' });
  assert.ok(seen[0][2] < 2 && seen[0][3] >= 2 - 1e-9 && Math.abs(seen[0][0] - Math.round(4 / DT)) <= 2, `the cut comes at step ${seen[0][0]}`);
  assert.deepEqual([S.lamp.down.cut, S.flags.counted, S.lamp.down.phase], [true, true, 'gone']);
  // The stroke stays for the rest of the run, and no second cut comes: not with the release of the Listener, and not with the rolled sheet.
  run(S, {}, Math.round(14 / DT));
  assert.deepEqual(take('cut'), []);
  assert.deepEqual([S.lamp.down.cut, S.listener.again, S.rope.roll], [true, true, 'tight']);
  // The rope, the lantern, the Listener and the ending are as in world 31: the same inputs give the same state, apart from the record of the cut.
  const same = T => { const flags = { ...T.flags }; delete flags.counted; const down = T.lamp.down ? { ...T.lamp.down } : null; if (down) delete down.cut; return JSON.stringify({ ...T, world: 0, flags, lamp: { ...T.lamp, down } }); };
  const play = C => {
    const T = ready(C);
    const use = new Set([2, 900, 915, 930, 945, 1000]);
    for (let i = 0; i < 1200; i++) C.step(T, { use: use.has(i) }, DT);
    assert.equal(C.audit(T), '');
    return T;
  };
  const A = play(W), B = play(O);
  assert.equal(same(A), same(B));
  assert.deepEqual([A.lamp.down.cut, B.lamp.down.cut, A.rope.roll], [true, undefined, 'up']);
  assert.deepEqual(W.endingOf(A, 'exit'), O.endingOf(B, 'exit'));
  // A run with no lowering has no cut.
  const N = atGalleryDoor(W, 'hand');
  for (let i = 0; i < 300; i++) W.step(N, { f: Math.sin(i / 40), turn: 0.2 }, DT);
  assert.deepEqual([N.lamp.down, N.flags.counted], [null, undefined]);
});

test('world 33: the glass of the theodolite is in range at the east end of the table, and it shows picture 1 before the lantern is below and picture 2 after it', async () => {
  const W = await import('../worlds/33/core.js'), O = await import('../worlds/32/core.js');
  const helpers = w5(W), { run, go, take } = helpers;
  const obj = id => W.MAP.objects.find(o => o.id === id), prop = id => W.MAP.props.find(p => p.id === id);
  const glass = obj('glass'), sheet = obj('survey-sheet'), scope = prop('theodolite'), dish = prop('coal-dish'), plug = W.MAP.solids.find(s => s.id === 'shaft-plug'), dust = prop('bore-dust');
  // The bore: 0.06 m wide, in the middle of the plug, 0.15 m above the floor. The ring of dust, 0.2 m wide, is on the floor below it, in front of the plug.
  assert.deepEqual(plug.bore, { y: 0.15, wide: 0.06 });
  assert.deepEqual([dust.x, dust.y, dust.size, dust.kind], [+((plug.x0 + plug.x1) / 2).toFixed(2), 0, 0.2, 'dust-ring']);
  assert.ok(dust.z > plug.z1 && dust.z - plug.z1 <= 0.15);
  // The tube of the theodolite points at the bore: down, and a little to the west.
  assert.deepEqual(scope.aim, { x: +((plug.x0 + plug.x1) / 2).toFixed(2), y: plug.bore.y, z: plug.z1 });
  assert.ok(scope.aim.y < scope.y + scope.tripod && scope.aim.z < scope.z && scope.aim.x < scope.x);
  // The glass is at the theodolite. The numbers of the look and of the picture.
  assert.deepEqual([glass.x, glass.z, glass.range, glass.use, glass.prompt, glass.wins], [scope.x, scope.z, 1.2, 'look', 'F: Look through the glass', true]);
  assert.deepEqual(glass.nearer, { x: dish.x, z: dish.z });
  assert.deepEqual([glass.size, glass.part, glass.dust, glass.patch, glass.plinth, glass.body, glass.head, glass.lashes, glass.stroke, glass.tally, glass.group, glass.flicker, glass.color],
    [512, 0.6, 12, 300, [90, 50], [50, 80], 44, 3, 14, 7, 5, 0.07, '#ffb060']);
  // Seven strokes are one group of four with a fifth across, and two strokes. The plinth has the place for them.
  assert.deepEqual([Math.floor(glass.tally / glass.group), glass.tally % glass.group], [1, 2]);
  assert.ok(glass.stroke < glass.plinth[1] && glass.body[0] < glass.plinth[0] && glass.patch < glass.size);
  // The map is that of world 32, apart from the bore, the aim of the theodolite, the dust and the glass.
  for (const k of ['floors', 'texts', 'plates', 'zones', 'shafts', 'actors', 'lights']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.solids.map(s => ({ ...s, bore: undefined })), O.MAP.solids.map(s => ({ ...s, bore: undefined })));
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'glass'), O.MAP.objects);
  assert.deepEqual(W.MAP.props.filter(p => p.id !== 'bore-dust').map(p => ({ ...p, aim: undefined })), O.MAP.props.map(p => ({ ...p, aim: undefined })));
  // In the gallery. At the west end and at the south side of the table near the dish, the survey sheet has its text, as before.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -9.8]]) go(S, x, z);
  assert.deepEqual([S.near, W.promptOf(S, sheet)], ['survey-sheet', 'F: Read']);
  go(S, 14, -8.9); go(S, 15.1, -8.9);
  assert.ok(Math.hypot(S.x - glass.x, S.z - glass.z) < glass.range, 'the glass is within 1.2 m there');
  assert.equal(S.near, 'survey-sheet', 'the dish is nearer than the theodolite, so the sheet has its text');
  // Nearer to the theodolite than to the dish, and at the east end of the table: the glass wins over the sheet.
  go(S, 15.7, -8.9);
  assert.deepEqual([S.near, W.promptOf(S, glass)], ['glass', 'F: Look through the glass']);
  go(S, 16.3, -8.9); go(S, 16.2, -9.8);
  assert.equal(S.near, 'glass');
  assert.ok(Math.hypot(S.x - sheet.x, S.z - sheet.z) < sheet.range, 'the sheet is also in range there');
  // F opens the look, with picture 1: the lantern is not below. F closes it. A movement closes it too. The look changes no rule.
  const before = JSON.stringify([S.rope, S.listener, S.lamp, S.plate, S.gates, S.carried]);
  take();
  run(S, { use: true });
  assert.deepEqual(take('open', 'close'), [{ t: 'open', id: 'glass', picture: 1 }]);
  assert.deepEqual([S.reading, S.flags.looked, W.glassOf(S)], ['glass', true, 1]);
  run(S, {}, 30);
  assert.equal(S.reading, 'glass', 'the look stays open while the adventurer stands');
  run(S, { use: true });
  assert.deepEqual(take('open', 'close'), [{ t: 'close', id: 'glass' }]);
  run(S, { use: true }); run(S, { f: -1 });
  assert.deepEqual(take('open', 'close').map(e => e.t), ['open', 'close'], 'a movement closes the look');
  assert.equal(S.reading, null);
  assert.equal(JSON.stringify([S.rope, S.listener, S.lamp, S.plate, S.gates, S.carried]), before);
  // More than 1.2 m from the theodolite, the glass has no text.
  go(S, 17.2, -9.8);
  assert.notEqual(S.near, 'glass');
  // The picture: 1 while the lantern goes down, and 2 from the moment that it is out of view.
  const L = atGalleryDoor(W, 'hand');
  Object.assign(L, { x: 26.2, z: -16.1 });
  Object.assign(L.rope, { tube: 'up', load: 2, cargo: 'chalk', hauls: 4 });
  Object.assign(L.flags, { word: true, map: true, sent: true });
  W.step(L, {}, DT); W.step(L, { use: true }, DT);
  for (let i = 0; i < 700 && L.lamp.down.phase !== 'gone'; i++) { assert.equal(W.glassOf(L), 1); W.step(L, {}, DT); }
  assert.deepEqual([L.lamp.down.phase, W.glassOf(L)], ['gone', 2]);
  // Back at the table, after the lowering: the look has picture 2, to the end of the run. The Listener, the rope and the end text do not change with the look.
  const F = afterLowering(W, w5(W)), h = w5(W);
  Object.assign(F, { x: 16.2, z: -9.8 });
  h.run(F, {});
  assert.deepEqual([F.near, F.dark], ['glass', true]);
  const end = JSON.stringify([W.endingOf(F, 'exit'), W.endingOf(F, 'caught'), F.listener, F.plate]);
  h.take();
  h.run(F, { use: true });
  assert.deepEqual(h.take('open'), [{ t: 'open', id: 'glass', picture: 2 }]);
  h.run(F, {}, 300);
  assert.deepEqual([F.reading, W.glassOf(F), F.over], ['glass', 2, null]);
  h.run(F, { use: true });
  assert.equal(JSON.stringify([W.endingOf(F, 'exit'), W.endingOf(F, 'caught'), F.listener, F.plate]), end);
  // A run with no look is the same as in world 32: the same inputs give the same state.
  const play = C => {
    const T = atGalleryDoor(C, 'hand');
    Object.assign(T, { x: 26.2, z: -16.1 });
    Object.assign(T.rope, { tube: 'up', load: 2, cargo: 'chalk', hauls: 4 });
    Object.assign(T.flags, { word: true, map: true, sent: true });
    const use = new Set([2, 900, 915, 930, 945, 1000]);
    for (let i = 0; i < 1200; i++) C.step(T, { use: use.has(i) }, DT);
    assert.equal(C.audit(T), '');
    return JSON.stringify({ ...T, world: 0 });
  };
  assert.equal(play(W), play(O));
  const walk = C => { const T = C.create(7); for (let i = 0; i < 400; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0 }, DT); return JSON.stringify({ ...T, world: 0 }); };
  assert.equal(walk(W), walk(O));
});

test('world 34: after the note in coal, F at the lump below the tally adds the twenty-seventh stroke, one time', async () => {
  const W = await import('../worlds/34/core.js'), O = await import('../worlds/33/core.js');
  const { run, go, take } = w5(W);
  const tally = W.MAP.texts.find(t => t.id === 'tally'), lump = W.MAP.objects.find(o => o.id === 'coal-bit'), camp = W.MAP.floors.find(f => f.id === 'camp');
  const tube = W.MAP.objects.find(o => o.id === 'tube'), secs = s => Math.round(s / DT);
  // The lump is at its old place, below the last stroke. It is an object now, with a text and a range of 1.5 m.
  const old = O.MAP.props.find(p => p.id === 'coal-bit');
  assert.deepEqual([lump.x, lump.y, lump.z, lump.size, lump.kind], [old.x, old.y, old.z, old.size, old.kind]);
  assert.deepEqual([lump.use, lump.prompt, lump.range, lump.after, lump.adds], ['mark', 'F: Add a stroke', 1.5, 'word', 'tally']);
  assert.deepEqual(W.MAP.props, O.MAP.props.filter(p => p.id !== 'coal-bit'));
  assert.equal(W.MAP.solids.some(s => s.id === 'coal-bit'), false);
  // The first 26 strokes are those of world 33. The new stroke is 0.03 m past the last one: to the west, because the adventurer looks south at the wall.
  const before = W.tallyOf(tally), ups = before.filter(s => !s.cross), last = ups[ups.length - 1], more = W.addedStroke(tally);
  assert.deepEqual(before, O.tallyOf(O.MAP.texts.find(t => t.id === 'tally')));
  assert.deepEqual([before.length, +(more.x - last.x).toFixed(4), tally.tally.gap, tally.tally.more.fade, tally.tally.more.sound, tally.tally.more.by], [26, 0.03, 0.03, 0.5, 0.3, 'coal-bit']);
  assert.equal(+(tally.x - last.x).toFixed(3), lump.x, 'the lump lies below the 26th stroke');
  assert.equal(+((tally.x - last.x) - (tally.x - more.x)).toFixed(3), 0.03, 'the new stroke is 0.03 m west of it');
  assert.ok(more.x + 0.03 < tally.width / 2 && tally.x - more.x > camp.x0, 'the new stroke is on the plane of the tally and on the wall');
  // With the new stroke, the tally has five groups of five and two strokes.
  assert.equal(ups.length + 1, 22);
  assert.deepEqual([before.filter(s => s.cross).length, (before.length + 1) % 5], [5, 2]);
  // The other things of the map are those of world 33.
  for (const k of ['floors', 'solids', 'plates', 'zones', 'shafts', 'actors', 'lights']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.texts.map(t => (t.id === 'tally' ? { ...t, tally: { ...t.tally, more: undefined } } : t)), O.MAP.texts.map(t => (t.id === 'tally' ? { ...t, tally: { ...t.tally, more: undefined } } : t)));
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'coal-bit'), O.MAP.objects);
  // Before the note: at the lump, no text shows, and F does nothing.
  const S = atGalleryDoor(W, 'hand');
  for (const [x, z] of [[13.4, -9.8], [14, -8.9], [16.2, -8.9], [17.2, -9.8], [21.2, -9.8], [21.5, -9.1], [22.4, -9]]) go(S, x, z);
  assert.ok(Math.hypot(S.x - lump.x, S.z - lump.z) < lump.range);
  assert.deepEqual([S.near, W.strokeAdded(S, tally)], [null, false]);
  take();
  run(S, { use: true }, 3);
  assert.deepEqual(take('mark'), []);
  // To the Shaft Head: two pulls, four hauls, and the note.
  for (const [x, z] of [[24.3, -9.1], [24.5, -9.8], [27.3, -9.8], [27.3, -16.1]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, secs(0.5)); run(S, { use: true }); run(S, {}, secs(7.5));
  for (let n = 0; n < 4; n++) { run(S, { use: true }); run(S, {}, secs(0.3)); }
  assert.equal(S.near, 'tube');
  run(S, { use: true }); run(S, { use: true });
  assert.deepEqual([S.flags.word, S.reading], [true, null]);
  // Back in the camp: within 1.5 m of the lump, the text shows. Farther away, it does not.
  for (const [x, z] of [[27.3, -9.8], [24.5, -9.8], [24.3, -9.1]]) go(S, x, z);
  assert.equal(S.near, null);
  go(S, 22.4, -9);
  assert.deepEqual([S.near, W.promptOf(S, lump)], ['coal-bit', 'F: Add a stroke']);
  // F adds the stroke at once. The adventurer does not carry the lump, and the lump and the tally have no text from then.
  const carried = [...S.carried], rest = JSON.stringify([S.rope, S.listener, S.lamp, S.plate, S.gates]);
  take();
  run(S, { use: true });
  assert.deepEqual(take('mark', 'take'), [{ t: 'mark', id: 'coal-bit', on: 'tally' }]);
  assert.deepEqual([W.strokeAdded(S, tally), S.near, S.carried], [true, null, carried]);
  run(S, { use: true }, 3); run(S, {}, 30);
  assert.deepEqual(take('mark'), [], 'the stroke comes one time');
  assert.deepEqual([S.near, W.strokeAdded(S, tally)], [null, true]);
  assert.equal(JSON.stringify([S.rope, S.listener, S.lamp, S.plate, S.gates]), rest, 'the act changes no other rule');
  // The ending is as before: the line of the note, and no line for the stroke.
  const T = JSON.parse(JSON.stringify(S)); delete T.flags['added-tally'];
  assert.deepEqual(W.endingOf(S, 'exit'), O.endingOf(T, 'exit'));
  assert.ok(W.endingOf(S, 'exit').text.endsWith('You carry word from Orla Venn.'));
  // Out through the gallery and the service passage, and through the entrance. The stroke stays to the end of the run.
  for (const [x, z] of [[21.5, -9.1], [21.2, -9.8], [17.2, -9.8], [16.2, -8.9], [13.8, -8.9], [13.8, 1.8], [5.5, 1.8], [5.2, 1.5]]) go(S, x, z);
  run(S, { use: true }); run(S, {}, 50);
  for (const [x, z] of [[3.4, 1.5], [0, 2.5], [0, 6]]) go(S, x, z);
  run(S, {}); run(S, { use: true });
  assert.deepEqual([S.over, W.strokeAdded(S, tally)], ['exit', true]);
  // A run with no stroke is the same as in world 33: the same inputs give the same state.
  const play = C => {
    const P = atGalleryDoor(C, 'hand');
    Object.assign(P, { x: 27.3, z: -16.1 });
    const use = new Set([5, 20, 400, 420, 440, 460, 500, 520, 700, 715, 1000]);
    for (let i = 0; i < 1300; i++) C.step(P, { use: use.has(i) }, DT);
    assert.equal(C.audit(P), '');
    return JSON.stringify({ ...P, world: 0 });
  };
  assert.equal(play(W), play(O));
  assert.match(play(W), /"word":true/);
  // A new run starts with 26 strokes and the lump on the floor, with no text.
  const N = W.create(1);
  assert.deepEqual([W.strokeAdded(N, tally), N.flags.word], [false, undefined]);
});

test('world 35: while the look is open, the mouse and the arrow keys turn the glass and not the adventurer, with a creak and a click at each limit', async () => {
  const W = await import('../worlds/35/core.js'), O = await import('../worlds/34/core.js');
  const { run, take } = w5(W);
  const glass = W.MAP.objects.find(o => o.id === 'glass'), was = O.MAP.objects.find(o => o.id === 'glass');
  // The numbers: 600 points of the mouse are 1, an arrow key gives 0.5 each second, a creak each 0.3 seconds at most, and a strip that is 3 pictures wide.
  assert.deepEqual(glass.pan, { span: 600, rate: 0.5, creak: 0.3, wide: 3 });
  assert.equal(glass.foot, 'Mouse: Turn the glass · F: Close');
  // The second plinth has six strokes and 40 % of the brightness, with a longer shadow. The right end has the lantern, the bedroll and the chalk eye with two strokes.
  assert.deepEqual(glass.left, { tally: 6, bright: 0.4, shadow: 1.4 });
  assert.deepEqual(glass.right, { lantern: 60, glow: 160, bedroll: 220, eye: 70, strokes: 2 });
  assert.deepEqual([Math.floor(glass.left.tally / glass.group), glass.left.tally % glass.group, glass.tally - glass.left.tally], [1, 1, 1]);
  // The middle of the picture is that of world 34: each of its numbers is the same. The other things of the map are the same too.
  for (const k of Object.keys(was)) assert.deepEqual(glass[k], was[k], `the value "${k}" of the glass is as in world 34`);
  for (const k of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'actors', 'lights']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'glass'), O.MAP.objects.filter(o => o.id !== 'glass'));
  // At the east end of the table. Before the look, the pan is 0, and the mouse turns the adventurer.
  const S = atGalleryDoor(W, 'hand');
  Object.assign(S, { x: 16.2, z: -9.8 });
  run(S, {});
  assert.deepEqual([S.near, W.panOf(S), S.glass], ['glass', 0, undefined]);
  let yaw = S.yaw;
  run(S, { dyaw: 0.2, pan: 0.5 });
  assert.ok(Math.abs(S.yaw - yaw - 0.2) < 1e-9);
  assert.deepEqual([W.panOf(S), take('pan', 'pan-stop')], [0, []], 'with no look, the glass does not turn');
  // F opens the look, with the pan at 0.
  run(S, { use: true });
  assert.deepEqual([S.reading, W.panOf(S), W.glassOf(S)], ['glass', 0, 1]);
  take();
  // The mouse: 150 points to the right are a pan of 0.25. The look of the adventurer does not turn. The creak comes.
  yaw = S.yaw;
  run(S, { pan: 150 / glass.pan.span, dyaw: -0.345 });
  assert.deepEqual([W.panOf(S), S.yaw, S.reading], [0.25, yaw, 'glass']);
  assert.deepEqual(take('pan', 'pan-stop'), [{ t: 'pan', id: 'glass' }]);
  // The right arrow key for one second: the pan goes 0.5 to the right. The creak comes at most one time each 0.3 seconds. The adventurer does not turn.
  run(S, { turn: -1 }, Math.round(1 / DT));
  assert.ok(Math.abs(W.panOf(S) - 0.75) < 1e-6, `the pan is ${W.panOf(S)}`);
  assert.equal(S.yaw, yaw);
  const creaks = take('pan', 'pan-stop');
  assert.ok(creaks.length >= 3 && creaks.length <= 4 && creaks.every(e => e.t === 'pan'), `${creaks.length} creaks in one second`);
  // At the right limit, the pan stops with one click. A push against the limit gives no second click and no creak.
  run(S, { pan: 0.6 });
  assert.equal(W.panOf(S), 1);
  assert.deepEqual(take('pan-stop'), [{ t: 'pan-stop', id: 'glass', side: 'right' }]);
  run(S, { pan: 0.5 }, 20); run(S, { turn: -1 }, 20);
  assert.deepEqual([W.panOf(S), take('pan', 'pan-stop')], [1, []]);
  // The left arrow key goes back, and a large mouse motion goes to the left limit, with its click.
  run(S, { turn: 1 }, Math.round(1 / DT));
  assert.ok(Math.abs(W.panOf(S) - 0.5) < 1e-6);
  take();
  run(S, { pan: -9 });
  assert.equal(W.panOf(S), -1);
  assert.deepEqual(take('pan-stop'), [{ t: 'pan-stop', id: 'glass', side: 'left' }]);
  assert.equal(S.yaw, yaw);
  // Q is as before: a quarter turn of the adventurer. The look stays open, and the pan does not change.
  run(S, { quarter: 1 }); run(S, {}, 10);
  assert.ok(Math.abs(Math.abs(S.yaw - yaw) - Math.PI / 2) < 1e-6 || Math.abs(Math.abs(S.yaw - yaw) - 1.5 * Math.PI) < 1e-6);
  assert.deepEqual([S.reading, W.panOf(S)], ['glass', -1]);
  // A step closes the look. Then the mouse and the arrow keys turn the adventurer again, and the glass does not turn.
  run(S, { f: -1 });
  assert.equal(S.reading, null);
  yaw = S.yaw; take();
  run(S, { turn: 1, pan: 0.3 }, 5);
  assert.ok(S.yaw !== yaw);
  assert.deepEqual([W.panOf(S), take('pan', 'pan-stop')], [-1, []]);
  // Each time that the look opens, the pan starts at 0.
  Object.assign(S, { x: 16.2, z: -9.8 });
  run(S, {}); run(S, { use: true });
  assert.deepEqual([S.reading, W.panOf(S)], ['glass', 0]);
  run(S, { use: true });
  assert.equal(W.audit(S), '');
  // After the lowering, the look has picture 2 at each pan, and a turn of the glass changes no rule and no end text.
  const F = afterLowering(W, w5(W)), h = w5(W);
  Object.assign(F, { x: 16.2, z: -9.8 });
  h.run(F, {}); h.run(F, { use: true });
  // The time of the rolled sheet runs on in the lamp state, so the test compares the other values.
  const rest = JSON.stringify([W.endingOf(F, 'exit'), W.endingOf(F, 'caught'), F.listener, F.plate, F.rope, F.lamp.lit, F.lamp.down.phase, F.carried]);
  for (const pan of [-0.4, -2, 0.7, 2, -1]) { h.run(F, { pan }, 3); assert.equal(W.glassOf(F), 2); }
  assert.equal(JSON.stringify([W.endingOf(F, 'exit'), W.endingOf(F, 'caught'), F.listener, F.plate, F.rope, F.lamp.lit, F.lamp.down.phase, F.carried]), rest);
  assert.deepEqual([F.reading, F.over], ['glass', null]);
  // A run that does not turn the glass is the same as in world 34, apart from the pan of 0 in the state: with a look, and with no look.
  const play = (C, look) => {
    const T = atGalleryDoor(C, 'hand');
    Object.assign(T, { x: 16.2, z: -9.8 });
    for (let i = 0; i < 400; i++) C.step(T, { use: look && (i === 3 || i === 200), f: i > 300 ? 1 : 0, turn: i > 300 ? 0.5 : 0, dyaw: i > 300 ? 0.01 : 0 }, DT);
    assert.equal(C.audit(T), '');
    const { glass: g, ...other } = T;
    return [JSON.stringify({ ...other, world: 0 }), g];
  };
  assert.equal(play(W, true)[0], play(O, true)[0]);
  assert.deepEqual(play(W, true)[1], { pan: 0, creak: 0.3 });
  assert.deepEqual(play(W, false), play(O, false));
});

test('world 36: the listening bore is at the first place of the Listener, and the adventurer can listen there after the Listener walked away', async () => {
  const W = await import('../worlds/36/core.js'), O = await import('../worlds/35/core.js');
  const { run, face, take, toLantern } = w5(W);
  const bore = W.MAP.objects.find(o => o.id === 'bore'), actor = W.MAP.actors[0], room = W.MAP.floors.find(f => f.id === 'chamber');
  // The place: the first place of the Listener, 0.8 m from the west wall and 0.8 m from the north wall, level with the floor. It is not solid.
  assert.deepEqual([bore.x, bore.z, bore.y, +(bore.x - room.x0).toFixed(2), +(bore.z - room.z0).toFixed(2)], [actor.x, actor.z, 0, 0.8, 0.8]);
  assert.equal(W.MAP.solids.some(s => s.id === 'bore'), false);
  // The numbers: a square of 0.5 m, a bore of 0.06 m, twelve cuts of 0.04 m in a ring of 0.3 m, six dust points that rise 0.3 m.
  assert.deepEqual([bore.size, bore.hole, bore.ring, bore.cuts, bore.cut, bore.dust, bore.rise], [0.5, 0.06, 0.3, 12, 0.04, 6, 0.3]);
  assert.ok(bore.ring / 2 + bore.cut / 2 < bore.size / 2 && bore.ring / 2 - bore.cut / 2 > bore.hole / 2, 'the cuts are between the bore and the edge of the square');
  assert.deepEqual([bore.use, bore.range, bore.prompt, bore.stop, bore.duck, bore.fade], ['listen', 1.5, 'F: Listen', 'F: Stop listening', 0.3, 0.3]);
  assert.deepEqual(bore.clear, { actor: 'listener', far: 1 });
  assert.deepEqual(bore.below, { length: 7, start: 1, steps: 4, apart: 0.6, pause: 1, scratch: 0.3, clink: 0.4 });
  // The map is that of world 35, with the bore as one more object.
  for (const k of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'actors', 'lights']) assert.deepEqual(W.MAP[k], O.MAP[k]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'bore'), O.MAP.objects);
  // At the start of a run, the Listener stands on the bore: no text shows, also within 1.5 m. The lantern has its text at its place.
  const A = W.create(3);
  toLantern(A);
  assert.equal(A.near, 'lantern');
  Object.assign(A, { x: -1.2, z: -10.8 });
  run(A, {});
  assert.ok(Math.hypot(A.x - bore.x, A.z - bore.z) < bore.range);
  assert.equal(A.near, null, 'the Listener hides the bore');
  // With the Listener held on the plate in the first room, the bore is free: within 1.5 m, the text shows.
  const S = atGalleryDoor(W, 'hand');
  Object.assign(S, { x: -1.4, z: -10.9 });
  run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, bore), S.listening], ['bore', 'F: Listen', undefined]);
  // F starts the listening, and the text changes. The listening goes on while the adventurer stands, and a turn does not end it.
  const rest = () => JSON.stringify([S.rope, S.listener, S.lamp, S.plate, S.gates, S.carried, S.x, S.z]);
  const before = rest();
  take();
  run(S, { use: true });
  assert.deepEqual(take('listen', 'listen-end'), [{ t: 'listen', id: 'bore' }]);
  assert.deepEqual([S.listening, W.promptOf(S, bore), S.flags.listened], ['bore', 'F: Stop listening', true]);
  const yaw = S.yaw;
  run(S, { turn: 1, dyaw: 0.05 }, 30); run(S, { quarter: 1 }); run(S, {}, 60);
  assert.ok(S.yaw !== yaw, 'the mouse, the turn keys and Q turn the adventurer as usual');
  assert.equal(S.listening, 'bore');
  assert.deepEqual(take('listen', 'listen-end'), []);
  // F ends it. Then F starts it again, and a step ends it. The listening changes no other value.
  run(S, { use: true });
  assert.deepEqual([S.listening, W.promptOf(S, bore), take('listen', 'listen-end')], [null, 'F: Listen', [{ t: 'listen-end', id: 'bore' }]]);
  assert.equal(rest(), before);
  run(S, { use: true });
  assert.equal(S.listening, 'bore');
  run(S, { f: -1 });
  assert.equal(S.listening, null);
  assert.deepEqual(take('listen', 'listen-end').map(e => e.t), ['listen', 'listen-end']);
  // The sounds from below, in one cycle of 7 seconds: four soft steps, 0.6 seconds apart, then a pause of 1 second, and a scratch. No clink before the lowering.
  assert.deepEqual(W.heardBelow(S, bore), [{ at: 0, kind: 'step' }, { at: 0.6, kind: 'step' }, { at: 1.2, kind: 'step' }, { at: 1.8, kind: 'step' }, { at: 2.8, kind: 'scratch' }]);
  // After the lowered lantern is out of view, one clink comes 0.4 seconds after the end of each scratch. The rest of the cycle is silence.
  const F = afterLowering(W, w5(W)), heard = W.heardBelow(F, bore);
  assert.deepEqual(heard.slice(0, 5), W.heardBelow(S, bore));
  assert.deepEqual(heard[5], { at: 3.5, kind: 'clink' });
  assert.ok(heard.every(s => s.at < bore.below.length - 3));
  // The Listener hunts as before while the adventurer listens: with the back to it, the run ends.
  const H = W.create(47);
  Object.assign(H, { x: -1.4, z: -10.9 });
  H.carried = ['lantern']; H.flags.took = true;
  Object.assign(H.listener, { since: 2, awake: true, lit: 0.25, x: 1.5, z: -8.2 });
  assert.equal(W.audit(H), '');
  face(H, 315);
  run(H, {});
  assert.equal(H.near, 'bore');
  take();
  run(H, { use: true });
  assert.equal(H.listening, 'bore');
  run(H, {}, 120);
  assert.equal(H.over, 'caught');
  assert.equal(take('listen').length, 1);
  // When the Listener comes within 1 m of the bore, the bore has no text, and a listening ends at once.
  const N = W.create(49);
  Object.assign(N, { x: -1.4, z: -10.9 });
  N.carried = ['lantern']; N.flags.took = true;
  Object.assign(N.listener, { since: 2, awake: true, lit: 0.25, locked: true, x: -2, z: 0.8 });
  N.plate.locked = true; N.gates['slab-east'] = 3.5;
  N.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind };
  assert.equal(W.audit(N), '');
  run(N, {}); run(N, { use: true });
  assert.equal(N.listening, 'bore');
  take();
  Object.assign(N.listener, { x: bore.x + 0.5, z: bore.z + 0.5 });
  N.plate.locked = false; N.listener.locked = false; N.gates['slab-east'] = null;
  W.step(N, {}, DT);
  assert.deepEqual([N.listening, N.near], [null, null]);
  // A run with no listening is the same as in world 35: the same inputs give the same state, with no new value.
  const same = T => JSON.stringify({ ...T, world: 0 });
  const walk = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(T);
  };
  assert.equal(walk(W), walk(O));
  const hunt = C => {
    const T = C.create(41);
    Object.assign(T, { x: 0, z: -8 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !T.over; i++) C.step(T, { f: 1, turn: Math.sin(i / 20) }, DT);
    return same(T);
  };
  assert.equal(hunt(W), hunt(O));
});

test('world 37: the tally of the threshold has one stroke at the start, and a second stroke is cut 2 seconds after the start of each run', async () => {
  const W = await import('../worlds/37/core.js'), O = await import('../worlds/36/core.js');
  const { run, take, go } = w5(W);
  const k = W.MAP.tallies.find(q => q.id === 'threshold-tally'), wall = W.MAP.solids.find(s => s.id === k.on), day = W.MAP.lights.find(l => l.id === 'daylight');
  // The place: flat on the east face of the west wall of the entrance passage, 1.2 m south of the doorway of the first room and 1.4 m above the floor.
  assert.equal(W.MAP.tallies.length, 1);
  assert.deepEqual([k.face, k.x, k.y, +(k.z - wall.z0).toFixed(2)], ['east', wall.x1, 1.4, 1.2]);
  assert.ok(Math.hypot(day.x - k.x, day.y - k.y, day.z - k.z) < day.reach, 'the daylight lamp lights it');
  // The numbers: one stroke of 0.08 m at the start. The cut comes after 2 seconds, 0.03 m to the north, in 0.2 seconds, with six chips, at 60 % of the level.
  assert.deepEqual([k.high, k.gap, k.strokes], [0.08, 0.03, 1]);
  assert.deepEqual(k.count, { after: 2, side: 'north', time: 0.2, chips: 6, drop: 0.2, fade: 0.4, level: 0.6 });
  const shaft = W.MAP.shafts[0].cuts;
  assert.deepEqual([k.high, k.gap, k.count.time, k.count.chips, k.count.drop, k.count.fade], [shaft.high, shaft.gap, shaft.count.time, shaft.count.chips, shaft.count.drop, shaft.count.fade]);
  // It is not solid, it has no text for F, and no ending has a line for it.
  assert.equal(W.MAP.solids.some(s => s.id === k.id), false);
  assert.equal(W.MAP.objects.some(o => o.id === k.id), false);
  assert.deepEqual(W.ENDINGS, O.ENDINGS);
  // The map is that of world 36, with the tally as one more thing.
  for (const n of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'actors', 'lights', 'objects']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // A run starts with one stroke. The adventurer stands still and looks north: the tally is behind.
  const S = W.create(5);
  assert.deepEqual([W.strokesOf(S, k), S.tallied], [1, {}]);
  assert.ok(S.z < k.z && Math.abs(S.yaw) < 1e-9, 'the adventurer looks north, and the tally is to the south');
  run(S, {}, 59);
  assert.deepEqual([W.strokesOf(S, k), take('count')], [1, []]);
  run(S, {});
  assert.deepEqual([W.strokesOf(S, k), take('count')], [2, [{ t: 'count', id: 'threshold-tally' }]]);
  assert.ok(Math.abs(S.t - 2) < 1e-9);
  // The second stroke stays, and no third stroke comes.
  run(S, {}, 300);
  assert.deepEqual([W.strokesOf(S, k), take('count')], [2, []]);
  // The adventurer walks to the tally and to the exit, and F ends the run as before.
  go(S, 0, 4.5);
  assert.ok(Math.abs(S.x - k.x) < 0.7 && Math.abs(S.z - k.z) < 0.1);
  assert.equal(S.near, null, 'the tally has no text');
  go(S, 0, 5.9);
  run(S, {}); run(S, { use: true });
  assert.equal(S.over, 'exit');
  assert.deepEqual(W.endingOf(S, 'exit'), O.endingOf(S, 'exit'));
  // A new run starts again with one stroke.
  assert.equal(W.strokesOf(W.create(5), k), 1);
  // The cut also comes while the adventurer moves and while a panel is open, at the same time.
  const M = W.create(6);
  for (let i = 0; i < 60; i++) W.step(M, { f: 1 }, DT);
  assert.equal(W.strokesOf(M, k), 2);
  const P = W.create(7), book = W.MAP.objects.find(o => o.use === 'read');
  Object.assign(P, { x: book.x, z: book.z + 1 });
  W.step(P, {}, DT); W.step(P, { use: true }, DT);
  assert.equal(P.reading, book.id);
  for (let i = 0; i < 58; i++) W.step(P, {}, DT);
  assert.deepEqual([P.reading, W.strokesOf(P, k), W.audit(P)], [book.id, 2, '']);
  // No other rule changes: the same inputs give the same state as in world 36, apart from the new value.
  const same = T => { const U = { ...T, world: 0 }; delete U.tallied; return JSON.stringify(U); };
  const walk = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(T);
  };
  assert.equal(walk(W), walk(O));
  const first = C => {
    const T = C.create(43);
    for (let i = 0; i < 600 && !T.over; i++) C.step(T, { f: Math.sin(i / 50), s: Math.cos(i / 37), turn: Math.sin(i / 20) * 0.6, use: i % 45 === 0 }, DT);
    return same(T);
  };
  assert.equal(first(W), first(O));
});

test('world 38: each step of the Listener has a pan, a filter and a level from the places, the look and the wall', async () => {
  const W = await import('../worlds/38/core.js'), O = await import('../worlds/37/core.js');
  const { run, face, take, toLantern } = w5(W);
  const actor = W.MAP.actors[0], me = { x: 0, z: 0 };
  assert.deepEqual(actor.sound, { pan: 0.85, front: 3500, back: 700, hidden: 0.6 });
  // The four cases of the text, with a look north. East: the right ear. West: the left ear. South: the middle, dull. North behind a wall: the middle, 60 %.
  assert.deepEqual(W.stepSound(me, 0, { x: 3, z: 0 }, false), { bearing: 90, pan: 0.85, filter: 3500, level: 1 });
  assert.deepEqual(W.stepSound(me, 0, { x: -3, z: 0 }, false), { bearing: -90, pan: -0.85, filter: 3500, level: 1 });
  assert.deepEqual(W.stepSound(me, 0, { x: 0, z: 3 }, false), { bearing: 180, pan: 0, filter: 700, level: 1 });
  assert.deepEqual(W.stepSound(me, 0, { x: 0, z: -3 }, true), { bearing: 0, pan: 0, filter: 3500, level: 0.6 });
  // The look counts: with a look east, a Listener to the north is at the left. With a look of 350 degrees, a Listener to the north-east is 55 degrees to the right.
  assert.deepEqual(W.stepSound(me, 90, { x: 0, z: -3 }, false), { bearing: -90, pan: -0.85, filter: 3500, level: 1 });
  assert.deepEqual(W.stepSound(me, 350, { x: 2, z: -2 }, false).bearing, 55);
  // A little more than 90 degrees is behind. The pan is never more than 0.85. The distance does not count here: the level of W26 has it.
  assert.equal(W.stepSound(me, 0, { x: 3, z: 0.1 }, false).filter, 700);
  assert.deepEqual(W.stepSound(me, 0, { x: 30, z: 0 }, false), W.stepSound(me, 0, { x: 3, z: 0 }, false));
  for (let d = -180; d <= 180; d += 15) assert.ok(Math.abs(W.stepSound(me, d, { x: 2, z: 1 }, false).pan) <= 0.85);
  // The take of the lantern with a look north: the Listener is in the north-west corner, so the first step is in the left ear, in the open.
  const S = W.create(3);
  toLantern(S);
  face(S, 0);
  run(S, {}); run(S, { use: true });
  assert.ok(S.carried.includes('lantern'));
  take();
  // The values of the event are those of stepSound() for the places at the moment of the step.
  let heard = [];
  for (let i = 0; i < 120 && !S.over && !heard.length; i++) { run(S, {}); heard = take('step'); }
  assert.equal(heard.length, 1, 'the Listener made a step');
  assert.ok(heard[0].pan < -0.4 && heard[0].level === 1, `the first step is at the left: ${JSON.stringify(heard[0])}`);
  assert.deepEqual({ bearing: heard[0].bearing, pan: heard[0].pan, filter: heard[0].filter, level: heard[0].level }, W.stepSound(S, 0, { x: S.listener.x, z: S.listener.z }, false));
  // A wall: the adventurer is in the first room with the back to the north, and the Listener walks in the chamber. Each step there is dull, and it has 60 % of its level.
  const hunt = (C, look) => {
    const T = C.create(41), got = [];
    Object.assign(T, { x: 3, z: 1 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: 0, z: -9 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    T.yaw = -look * Math.PI / 180;
    for (let i = 0; i < 12 && !T.over; i++) got.push(...C.step(T, {}, DT));
    return { T, got };
  };
  const back = hunt(W, 180).got.filter(e => e.t === 'step');
  assert.ok(back.length >= 2);
  for (const e of back) assert.deepEqual([e.filter, e.level, Math.abs(e.pan) < 0.6], [700, 0.6, true]);
  // The direction changes no rule: the same inputs give the same state as in world 37, and the same events apart from the new values.
  const same = T => JSON.stringify({ ...T, world: 0 });
  const bare = list => JSON.stringify(list.map(e => e.t === 'step' ? { t: e.t, id: e.id, d: e.d } : e));
  for (const look of [180, 90, 0]) {
    const a = hunt(W, look), b = hunt(O, look);
    assert.equal(same(a.T), same(b.T));
    assert.equal(bare(a.got), bare(b.got));
  }
  const chase = C => {
    const T = C.create(41), got = [];
    Object.assign(T, { x: 0, z: -8 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !T.over; i++) got.push(...C.step(T, { f: 1, turn: Math.sin(i / 20) }, DT));
    return [same(T), bare(got)];
  };
  assert.deepEqual(chase(W), chase(O));
  // Each step event has valid values, for each look.
  const steps = [0, 45, 90, 135, 180, 225, 270, 315].flatMap(look => hunt(W, look).got.filter(e => e.t === 'step'));
  assert.ok(steps.length > 3);
  for (const e of steps) assert.ok(Math.abs(e.pan) <= 0.85 && [700, 3500].includes(e.filter) && [0.6, 1].includes(e.level) && (Math.abs(e.bearing) <= 90) === (e.filter === 3500));
});

test('world 39: the lid of a wall eye lifts while the adventurer holds a look at it, and a hold that ends has an answer', async () => {
  const W = await import('../worlds/39/core.js'), O = await import('../worlds/38/core.js');
  const Q = W.MAP.puzzle, dirs = ['east', 'west', 'north'];
  assert.deepEqual(Q.lift, { slit: 0.6, glow: 0.35, fall: 0.2, rasp: { from: 300, to: 600, level: 0.25 }, lower: 0.2 });
  // No rule of the puzzle changes.
  assert.deepEqual({ ...Q, lift: undefined }, { ...O.MAP.puzzle, lift: undefined });
  assert.deepEqual(W.MAP.eyes, O.MAP.eyes);
  const all = [];
  const run = (S, input, n = 1) => { for (let i = 0; i < n && !S.over; i++) { all.push(...W.step(S, input, DT)); assert.equal(W.audit(S), ''); } };
  const take = () => all.splice(0).filter(e => ['eye', 'reset', 'lid', 'refuse', 'door'].includes(e.t));
  const face = (S, deg) => { S.yaw = -deg * Math.PI / 180; };
  const lifts = S => dirs.map(d => +W.liftOf(S, d).toFixed(3));
  const at = () => { const S = W.create(9); Object.assign(S, { x: Q.x, z: Q.z + 1 }); return S; };
  // At the start, with a look north, the north lid lifts: the progress grows with the time of the hold. It is the same for a right and a wrong direction.
  const S = at();
  face(S, 45); run(S, {});
  assert.deepEqual(lifts(S), [0, 0, 0]);
  face(S, 90); run(S, {});
  assert.deepEqual(lifts(S), [0, 0, 0], 'the first moment of a look has no progress');
  run(S, {}, 15);
  assert.deepEqual(lifts(S), [+(15 * DT / Q.hold).toFixed(3), 0, 0]);
  assert.deepEqual(take(), []);
  // Case 1: the right direction, to the end: the eye opens with its event, and the progress is 0 again.
  run(S, {}, 30);
  assert.deepEqual([S.puzzle.n, lifts(S), take()], [1, [0, 0, 0], [{ t: 'eye', dir: 'east', n: 1 }]]);
  // An open eye does nothing: no progress and no event, also after a look away and back.
  face(S, 45); run(S, {}); face(S, 90); run(S, {}, 60);
  assert.deepEqual([lifts(S), take()], [[0, 0, 0], []]);
  // Case 3 with an open eye: the north lid lifts, and at the end all eyes close with the event "reset". No tick comes.
  face(S, 0); run(S, {}, 20);
  assert.equal(+W.liftOf(S, 'north').toFixed(3), +(19 * DT / Q.hold).toFixed(3));
  run(S, {}, 30);
  assert.deepEqual([S.puzzle.n, lifts(S), take()], [0, [0, 0, 0], [{ t: 'reset', why: 'wrong' }]]);
  // The look must leave the direction before it counts again (D16): no progress while the look stays.
  run(S, {}, 60);
  assert.deepEqual([lifts(S), take()], [[0, 0, 0], []]);
  // Case 2: a look away before the end. The lid falls shut with the event "lid". No open eye closes.
  const A = at();
  face(A, 90); run(A, {}, 46);
  face(A, 270); run(A, {}, 16);
  assert.ok(W.liftOf(A, 'west') > 0.3);
  face(A, 200); run(A, {});
  assert.deepEqual([A.puzzle.n, lifts(A), take()], [1, [0, 0, 0], [{ t: 'eye', dir: 'east', n: 1 }, { t: 'lid', dir: 'west', why: 'away' }]]);
  // Case 2: a step away from the lectern before the end. The lid falls, and the open eye closes by the rule of W16.
  face(A, 270); run(A, {}, 10);
  A.z = Q.z + Q.range + 0.5; run(A, {});
  assert.deepEqual([A.puzzle.n, lifts(A), take()], [0, [0, 0, 0], [{ t: 'lid', dir: 'west', why: 'far' }, { t: 'reset', why: 'far' }]]);
  // Away from the lectern, no lid lifts.
  run(A, {}, 60);
  assert.deepEqual([lifts(A), take()], [[0, 0, 0], []]);
  // Case 3 with no open eye: a full hold of a wrong direction. The wall refuses with one event, and no value of the puzzle changes.
  const R = at();
  face(R, 0); run(R, {}, 45);
  assert.ok(W.liftOf(R, 'north') > 0.9);
  assert.deepEqual(take(), []);
  run(R, {}, 2);
  assert.deepEqual([R.puzzle.n, lifts(R), take()], [0, [0, 0, 0], [{ t: 'refuse', dir: 'north' }]]);
  run(R, {}, 90);
  assert.deepEqual(take(), [], 'the refusal comes one time for one look');
  // Then east, west, north open the wall as before. After the slab opens, the eyes do nothing.
  for (const [deg, n] of [[90, 1], [270, 2], [0, 3]]) { face(R, 45); run(R, {}); face(R, deg); run(R, {}, 47); assert.equal(R.puzzle.n, n); }
  assert.deepEqual(take().map(e => e.t), ['eye', 'eye', 'eye', 'door']);
  face(R, 45); run(R, {}); face(R, 270); run(R, {}, 60);
  assert.deepEqual([lifts(R), take()], [[0, 0, 0], []]);
  // The same inputs give the same state as in world 38, with no new value, and the same events apart from the two new ones.
  const same = T => JSON.stringify({ ...T, world: 0 });
  const walk = (C, seed) => {
    const T = C.create(seed), got = [];
    Object.assign(T, { x: C.MAP.puzzle.x, z: C.MAP.puzzle.z + 1 });
    for (let i = 0; i < 1500 && !T.over; i++) got.push(...C.step(T, { turn: Math.sin(i / 90) * 0.9, f: i > 1200 ? 1 : 0, quarter: i % 130 === 0 ? 1 : 0 }, DT));
    return [same(T), JSON.stringify(got.filter(e => e.t !== 'lid' && e.t !== 'refuse')), got.filter(e => e.t === 'lid' || e.t === 'refuse').length];
  };
  const a = walk(W, 21), b = walk(O, 21);
  assert.deepEqual([a[0], a[1], b[2]], [b[0], b[1], 0]);
  assert.ok(a[2] > 0, 'the walk has a lid that falls');
});

test('world 40: the open eye of the Listener is a lamp: off while it sleeps, pale blue while it is awake, and dim amber while the plate holds it', async () => {
  const W = await import('../worlds/40/core.js'), O = await import('../worlds/39/core.js');
  const { run, face, take, toLantern } = w5(W);
  const actor = W.MAP.actors[0], K = actor.lamp;
  assert.deepEqual(K, { front: 0.15, reach: 3.5, part: 0.35, held: 0.4, change: 0.3, map: 512 });
  // The map and the rules are those of world 39: the actor has only one more part.
  assert.deepEqual({ ...actor, lamp: undefined }, { ...O.MAP.actors[0], lamp: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'lights', 'objects', 'tallies', 'puzzle']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // Asleep: the lamp is off. Its place is 0.15 m in front of the eye, at the height of the eye (1.9 m). At the start, the Listener looks south.
  const S = W.create(3);
  const off = W.lampOf(S), eye = W.eyeOf(S.listener);
  assert.deepEqual([off.state, off.level, off.near], ['off', 0, false]);
  assert.deepEqual([+off.y.toFixed(3), +(off.x - eye.x).toFixed(3), +(off.z - eye.z).toFixed(3)], [1.9, 0, 0.15]);
  assert.equal(+Math.hypot(off.x - S.listener.x, off.z - S.listener.z).toFixed(3), actor.head / 2 + 0.15);
  // The take of the lantern with the Listener on the screen: after 2 seconds the eye opens, and the lamp grows from 0 to full in 0.25 seconds.
  toLantern(S);
  const stare = () => { S.yaw = Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)); };
  stare(); run(S, {}); run(S, { use: true });
  assert.ok(S.carried.includes('lantern'));
  let waited = 0;
  while (!S.listener.awake && waited < 90) { assert.equal(W.lampOf(S).state, 'off'); stare(); run(S, {}); waited++; }
  assert.ok(waited >= 58 && waited <= 61, `the eye opens after 2 seconds: ${waited}`);
  assert.deepEqual([S.listener.awake, W.lampOf(S).state, W.lampOf(S).level], [true, 'awake', 0]);
  const grow = [];
  for (let i = 0; i < 9; i++) { stare(); run(S, {}); grow.push(+W.lampOf(S).level.toFixed(3)); }
  assert.ok(grow.every((v, i) => i === 0 || v >= grow[i - 1]) && grow[2] > 0.3 && grow[2] < 0.5, `the lamp grows: ${grow}`);
  assert.deepEqual([grow[7], grow[8]], [1, 1]);
  // The lamp moves and turns with the Listener: it is always 0.15 m in front of the eye, in the direction of the face.
  face(S, 0);
  run(S, {}, 6);
  const L = S.listener, at = W.lampOf(S), e2 = W.eyeOf(L);
  assert.ok(Math.hypot(L.x - actor.x, L.z - actor.z) > 0.3, 'the Listener walked');
  assert.equal(at.state, 'awake');
  assert.deepEqual([+(at.x - e2.x).toFixed(4), +(at.z - e2.z).toFixed(4)], [+(-Math.sin(L.yaw) * 0.15).toFixed(4), +(-Math.cos(L.yaw) * 0.15).toFixed(4)]);
  // Held by the plate: dim amber, at 40 % of the awake strength. After the plate lets it go: pale blue again.
  const H = atGalleryDoor(W, 'hand');
  assert.deepEqual([W.lampOf(H).state, W.lampOf(H).level], ['held', 0.4]);
  const plate = W.MAP.plates[0], held = W.lampOf(H);
  assert.ok(Math.hypot(held.x - plate.x, held.z - plate.z) < plate.size, 'the amber lamp is over the plate');
  const F = afterLowering(W, w5(W));
  assert.deepEqual([F.listener.locked, W.lampOf(F).state, W.lampOf(F).level], [false, 'awake', 1]);
  // With the face at a wall, the lamp is at the surface of the head, and not in the wall.
  const N = W.create(5), room = W.MAP.floors.find(f => f.id === 'room');
  Object.assign(N.listener, { since: 2, awake: true, lit: 0.25, x: 0.9, z: room.z0 + 0.3, yaw: 0 });
  const near = W.lampOf(N);
  assert.deepEqual([near.near, near.state], [true, 'awake']);
  assert.ok(near.z > room.z0 + 0.05, 'the lamp is in the room');
  Object.assign(N.listener, { z: room.z0 + 1 });
  assert.equal(W.lampOf(N).near, false);
  // The lamp is not lamp-light for chalk, and it is not a part of "the dark": the same inputs give the same state and the same events as in world 39.
  const same = T => JSON.stringify({ ...T, world: 0 });
  const chase = C => {
    const T = C.create(41), got = [];
    Object.assign(T, { x: 0, z: -8 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !T.over; i++) got.push(...C.step(T, { f: 1, turn: Math.sin(i / 20) }, DT));
    return [same(T), JSON.stringify(got)];
  };
  assert.deepEqual(chase(W), chase(O));
  const walk = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return same(T);
  };
  assert.equal(walk(W), walk(O));
  // lampOf() changes no value of the state.
  const before = JSON.stringify(F);
  W.lampOf(F);
  assert.equal(JSON.stringify(F), before);
});

test('world 41: the adventurer has footsteps, and each step has the kind of its place: a room, a narrow way, the exit, the Shaft Head or wood', async () => {
  const W = await import('../worlds/41/core.js'), O = await import('../worlds/40/core.js');
  const F = W.MAP.footsteps;
  assert.deepEqual([F.stride, F.run, F.tap, F.level, F.lower, F.narrow], [0.75, 0.95, { seconds: 0.05, band: 900 }, 0.25, 0.08, 1.2]);
  assert.deepEqual(F.kinds, {
    room: { echoes: [[0.09, 0.3]] },
    narrow: { band: 1400, echoes: [[0.03, 0.5]] },
    exit: { echoes: [] },
    shaft: { echoes: [[0.18, 0.4], [0.36, 0.2]] },
    wood: { band: 220, seconds: 0.08, echoes: [] },
  });
  // The map is that of world 40, with the footsteps as one more part.
  for (const n of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'lights', 'objects', 'tallies', 'puzzle', 'actors', 'pits']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // The kind of each place. A room: the first room, the chamber, the Draught Room, the gallery, the camp.
  for (const [x, z] of [[0, 0], [-3, 2], [0, -10], [10, -8], [15, -9], [22, -9.8]]) assert.equal(W.groundOf(x, z), 'room', `${x}, ${z}`);
  // A narrow way: the entrance passage, the dark passage, the two east passages, the service passage, the stair, the way to the Shaft Head.
  for (const [x, z] of [[0, 4], [0, -5], [4, -9.8], [11.5, -9.8], [8, 1.5], [13.8, -2], [18.5, -9.8], [19.5, -9.8], [25.5, -9.8], [27.3, -13]]) assert.equal(W.groundOf(x, z), 'narrow', `${x}, ${z}`);
  // Each doorway below its lintel: the south doorway, the north doorway, the service door, the doorways of the camp and of the Shaft Head.
  for (const [x, z] of [[0, 3.15], [0, -3.15], [4.05, 1.5], [20.75, -9.8], [27.3, -15.55], [13.8, -5.65]]) assert.equal(W.groundOf(x, z), 'narrow', `${x}, ${z}`);
  // The exit: the last 0.7 m of the entrance passage. The Shaft Head. The wood of the two pits.
  const exit = W.MAP.zones.find(q => q.ends === 'exit');
  assert.equal(+(exit.z1 - exit.z0).toFixed(2), 0.7);
  assert.deepEqual([W.groundOf(0, 5.5), W.groundOf(0, 5.7), W.groundOf(0, 6)], ['narrow', 'exit', 'exit']);
  assert.deepEqual([W.groundOf(25.8, -19), W.groundOf(27.3, -16)], ['shaft', 'shaft']);
  for (const p of W.MAP.pits) assert.equal(W.groundOf((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2), 'wood');
  // From the start, a walk backward to the daylight: the open step, then the tight step, then the dry step. Each second step is the low one.
  const walk = (S, input, n) => { const got = []; for (let i = 0; i < n && !S.over; i++) { got.push(...W.step(S, input, DT)); assert.equal(W.audit(S), ''); } return got; };
  const S = W.create(4);
  assert.deepEqual([S.foot, F.early], [{ walk: 0, n: 0, kind: null }, 0.3]);
  assert.deepEqual(walk(S, {}, 30).filter(e => e.t === 'foot'), [], 'no step while the adventurer stands');
  const first = walk(S, { f: -1 }, 7).filter(e => e.t === 'foot');
  assert.deepEqual(first, [], 'no step before 0.75 m');
  const back = [...walk(S, { f: -1 }, 40), ...walk(S, { f: -1 }, 30)].filter(e => e.t === 'foot');
  const kinds = back.map(e => e.kind);
  assert.deepEqual([...new Set(kinds)], ['room', 'narrow', 'exit']);
  assert.deepEqual(back.map(e => e.n), back.map((e, i) => i + 1));
  assert.deepEqual(back.map(e => e.low), back.map((e, i) => i % 2 === 1));
  // The steps are 0.75 m apart: from z 2.1 to z 5.6, the centre moves 3.5 m, and that is 4 steps. The exit is shorter than a stride,
  // so its first step comes 0.3 m after the last step: the fifth step is the dry one.
  assert.ok(S.z > 5.9 && S.z <= 6 + 1e-9, 'the adventurer is at the plane of daylight');
  assert.deepEqual(kinds, ['room', 'narrow', 'narrow', 'narrow', 'exit']);
  // At the plane of daylight, the adventurer does not move, and no step plays. A slide along a wall counts only by its real motion.
  assert.deepEqual(walk(S, { f: -1 }, 60).filter(e => e.t === 'foot'), []);
  const slide = W.create(4);
  slide.yaw = -Math.PI / 4;
  const moved0 = slide.dist, slid = walk(slide, { f: -1 }, 90).filter(e => e.t === 'foot');
  assert.ok(slid.length >= 1 && slid.length <= Math.floor((slide.dist - moved0) / 0.75 + 1e-6), `${slid.length} steps for ${(slide.dist - moved0).toFixed(2)} m`);
  // While the adventurer runs, a step comes each 0.95 m.
  const R = W.create(4);
  R.yaw = Math.PI / 2; R.z = 2; R.x = 3;
  const ran = walk(R, { f: 1, run: true }, 30).filter(e => e.t === 'foot'), far = R.dist;
  assert.ok(far > 5, 'the way is free');
  assert.ok(ran.length >= 3 && ran.length <= Math.floor(far / 0.95 + 1e-6) && ran.length < far / 0.75 - 0.5, `${ran.length} steps for ${far.toFixed(2)} m`);
  // A fall into a pit has no step. In the pit, the steps are wood.
  const pit = W.MAP.pits[0], P = atGalleryDoor(W, 'hand');
  Object.assign(P, { x: pit.x0 - 0.4, z: (pit.z0 + pit.z1) / 2 });
  P.yaw = -Math.PI / 2;
  let fell = [];
  for (let i = 0; i < 20 && !fell.some(e => e.t === 'fall'); i++) fell = W.step(P, { f: 1 }, DT);
  assert.ok(fell.some(e => e.t === 'fall') && !fell.some(e => e.t === 'foot'));
  assert.equal(P.foot.walk, 0);
  const inPit = [];
  for (let i = 0; i < 40; i++) inPit.push(...W.step(P, { f: i % 20 < 10 ? 1 : -1 }, DT));
  const wood = inPit.filter(e => e.t === 'foot');
  assert.ok(wood.length >= 2 && wood.every(e => e.kind === 'wood'), JSON.stringify(wood));
  // The sounds from below at the bore are as before: the view gives the soft step the new tap. The times do not change.
  const bore = W.MAP.objects.find(o => o.id === 'bore');
  assert.deepEqual(W.heardBelow(P, bore), O.heardBelow(atGalleryDoor(O, 'hand'), O.MAP.objects.find(o => o.id === 'bore')));
  // No rule changes: the same inputs give the same state as in world 40, apart from the count of the footsteps, and the same events apart from "foot".
  const same = T => { const U = { ...T, world: 0 }; delete U.foot; return JSON.stringify(U); };
  const bare = list => JSON.stringify(list.filter(e => e.t !== 'foot'));
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), got = [];
    for (let i = 0; i < 900; i++) got.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02, run: i % 200 > 150 }, DT));
    return [same(T), bare(got), got.filter(e => e.t === 'foot').length];
  };
  const a = tour(W), b = tour(O);
  assert.deepEqual([a[0], a[1], b[2]], [b[0], b[1], 0]);
  assert.ok(a[2] > 5);
  const chase = C => {
    const T = C.create(41), got = [];
    Object.assign(T, { x: 0, z: -8 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !T.over; i++) got.push(...C.step(T, { f: 1, turn: Math.sin(i / 20) }, DT));
    return [same(T), bare(got)];
  };
  assert.deepEqual(chase(W), chase(O));
});

test('world 42: the two torches of the first room die after the low tone at a doorway, and a dead torch lights no lantern', async () => {
  const W = await import('../worlds/42/core.js'), O = await import('../worlds/41/core.js');
  const D = W.MAP.dying, torches = W.MAP.lights.filter(l => l.kind === 'torch');
  assert.deepEqual(D, { torches: [{ id: 'torch-west', after: 0.5 }, { id: 'torch-east', after: 1.2 }], fade: 0.5, hiss: 0.5, ember: 0.03, smoke: { points: 8, rise: 0.3, fade: 2 } });
  assert.deepEqual(torches.map(l => l.id).sort(), D.torches.map(q => q.id).sort());
  assert.ok(torches.find(l => l.id === 'torch-west').x < 0 && torches.find(l => l.id === 'torch-east').x > 0);
  assert.equal(+(D.torches[1].after - D.torches[0].after).toFixed(2), 0.7);
  // The map is that of world 41, with the rule of the torches as one more part.
  for (const n of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'lights', 'objects', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dark']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // At the start of a run, the two torches burn.
  const N = W.create(2);
  assert.deepEqual([N.torches, W.torchOut(N, 'torch-west'), W.torchOut(N, 'torch-east')], [{ since: null, dead: [] }, false, false]);
  // After the lowering, the plate lets the Listener go. The torches still burn: the adventurer is at the shaft.
  const S = afterLowering(W, w5(W));
  assert.deepEqual([S.listener.again, S.flags.warned, S.torches], [true, undefined, { since: null, dead: [] }]);
  // In the service passage, within 3 m of the service door, the low tone plays. The torches burn at that moment.
  const step = (T, input, n = 1) => { const got = []; for (let i = 0; i < n && !T.over; i++) { got.push(...W.step(T, input, DT)); assert.equal(W.audit(T), ''); } return got.filter(e => e.t === 'warn' || e.t === 'torch-out'); };
  Object.assign(S, { x: 7.5, z: 1.5 });
  assert.deepEqual(step(S, {}, 30), [], 'more than 3 m from the door, no tone plays');
  Object.assign(S, { x: 6.5, z: 1.5 });
  assert.deepEqual(step(S, {}), [{ t: 'warn', id: 'listener' }]);
  assert.deepEqual(S.torches, { since: 0, dead: [] });
  // 0.5 seconds after the tone starts, the west torch dies. 0.7 seconds later, the east torch dies. Each has one event.
  assert.deepEqual(step(S, {}, 14), []);
  assert.deepEqual(step(S, {}), [{ t: 'torch-out', id: 'torch-west' }]);
  assert.deepEqual([W.torchOut(S, 'torch-west'), W.torchOut(S, 'torch-east')], [true, false]);
  assert.deepEqual(step(S, {}, 20), []);
  assert.deepEqual(step(S, {}), [{ t: 'torch-out', id: 'torch-east' }]);
  assert.deepEqual([W.torchOut(S, 'torch-west'), W.torchOut(S, 'torch-east'), +S.torches.since.toFixed(3)], [true, true, 1.2]);
  // They stay dead to the end of the run, and no event comes again.
  assert.deepEqual(step(S, { f: 1, turn: 0.3 }, 200), []);
  assert.deepEqual(S.torches, { since: 1.2, dead: ['torch-west', 'torch-east'] });
  // The same at the north doorway: the tone, and then the two torches.
  const B = afterLowering(W, w5(W));
  Object.assign(B, { x: 0, z: -5 });
  assert.deepEqual(step(B, {}, 40).map(e => e.t === 'warn' ? 'warn' : e.id), ['warn', 'torch-west', 'torch-east']);
  // The torches die also while the adventurer walks into the room: the time counts, and not the place.
  const G = afterLowering(W, w5(W));
  Object.assign(G, { x: 6.5, z: 1.5 });
  G.yaw = Math.PI / 2;
  const walked = step(G, { f: 1 }, 40);
  assert.deepEqual(walked.map(e => e.t), ['warn', 'torch-out', 'torch-out']);
  // No rule of the Listener changes: the same inputs after the lowering give the same state as in world 41, apart from the torches.
  const same = T => { const U = { ...T, world: 0 }; delete U.torches; return JSON.stringify(U); };
  const out = C => {
    const T = afterLowering(C, w5(C)), got = [];
    Object.assign(T, { x: 6.5, z: 1.5 });
    T.yaw = Math.PI / 2;
    for (let i = 0; i < 300 && !T.over; i++) got.push(...C.step(T, { f: i < 60 ? 1 : 0, s: i >= 60 ? -0.6 : 0, turn: Math.sin(i / 30) * 0.4 }, DT));
    return [same(T), JSON.stringify(got.filter(e => e.t !== 'torch-out'))];
  };
  assert.deepEqual(out(W), out(O));
  // A dead torch lights no lantern. A torch that burns lights it, as before.
  const lamp = C => {
    const T = atGalleryDoor(C, 'hand');
    Object.assign(T, { x: -3.2, z: -0.6 });
    T.lamp.lit = false;
    return T;
  };
  const lit = lamp(W);
  assert.ok(W.step(lit, {}, DT).some(e => e.t === 'relight'));
  const dark = lamp(W);
  dark.flags.warned = true;
  dark.torches = { since: 1.2, dead: ['torch-west', 'torch-east'] };
  assert.equal(W.audit(dark), '');
  assert.equal(W.step(dark, {}, DT).some(e => e.t === 'relight'), false);
  assert.equal(dark.lamp.lit, false);
  // The first room is not "the dark" of the rules, also with dead torches.
  assert.equal(S.dark, false);
  // A run with no lowering is the same as in world 41: the torches burn to the end.
  const tour = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT);
    return T;
  };
  const tw = tour(W);
  assert.deepEqual(tw.torches, { since: null, dead: [] });
  assert.equal(same(tw), same(tour(O)));
});

test('world 43: the draught has a value and a direction near each opening of the Survey Gallery, before it blows the lantern out', async () => {
  const W = await import('../worlds/43/core.js'), O = await import('../worlds/42/core.js');
  const D = W.MAP.draught, gallery = W.MAP.floors.find(f => f.id === 'gallery');
  assert.deepEqual([D.reach, D.lean, D.flicker, D.flutter], [4, 35, 0.18, { band: 500, pulse: 9, level: 0.3 }]);
  // The three openings are lines on the edge of the gallery floor: the west passage, the south doorway and the east archway. Each is 1.2 m wide.
  assert.deepEqual(D.openings.map(o => o.id), ['west', 'south', 'east']);
  for (const o of D.openings) {
    assert.equal(+Math.hypot(o.x1 - o.x0, o.z1 - o.z0).toFixed(2), 1.2);
    assert.ok(o.x0 === gallery.x0 || o.x0 === gallery.x1 || o.z0 === gallery.z1, `${o.id} is on the edge of the gallery`);
    for (const id of o.floors) assert.ok(W.MAP.floors.some(f => f.id === id), id);
  }
  assert.equal(D.openings[0].gate, 'door-draught');
  // The rest of the map is that of world 42, and the old numbers of the draught stay.
  for (const n of ['floors', 'solids', 'texts', 'props', 'plates', 'zones', 'shafts', 'lights', 'objects', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  assert.deepEqual({ ...D, reach: undefined, lean: undefined, flicker: undefined, flutter: undefined, openings: undefined }, { ...O.MAP.draught, reach: undefined, lean: undefined, flicker: undefined, flutter: undefined, openings: undefined });
  const at = (S, x, z) => { Object.assign(S, { x, z }); const r = W.draughtOf(S); return [+r.d.toFixed(4), +r.x.toFixed(3) || 0, +r.z.toFixed(3) || 0, r.from]; };
  // With the door of the Draught Room closed, the room and its passage have no draught.
  const S = atGalleryDoor(W, 'hand');
  const shut = { ...S, gates: { ...S.gates, 'door-draught': null } };
  assert.deepEqual(at(shut, 10.4, -9.8), [0, 0, 0, null]);
  // From the moment that the door starts to slide, the draught counts: also before the door is fully open.
  const slides = { ...S, gates: { ...S.gates, 'door-draught': 0.05 } };
  assert.deepEqual(at(slides, 10.4, -9.8), [0.45, -1, 0, 'west']);
  // In the Draught Room, the lean starts 4 m from the gallery floor: 2.5 m west of the east face of the door. The wind goes west, to the shelf.
  assert.deepEqual(at(S, 8.5, -9.8), [0, 0, 0, null]);
  assert.deepEqual(at(S, 8.6, -9.8), [0, 0, 0, null]);
  assert.deepEqual(at(S, 9.6, -9.8), [0.25, -1, 0, 'west']);
  assert.deepEqual(at(S, 10.6, -9.8), [0.5, -1, 0, 'west']);
  // In the east passage it is strongest, and on the gallery floor it is 1.
  assert.deepEqual(at(S, 12, -9.8), [0.85, -1, 0, 'west']);
  assert.deepEqual(at(S, 12.5, -9.8), [0.975, -1, 0, 'west']);
  assert.equal(at(S, 13.5, -9.8)[0], 1);
  assert.equal(at(S, 16, -7)[0], 1);
  // At the side of the doorway, the nearest point of the opening counts, and the direction is away from it.
  const side = at(S, 9.6, -8);
  assert.equal(side[0], +(1 - Math.hypot(3, 1.2) / 4).toFixed(4));
  assert.ok(side[1] < -0.9 && side[2] > 0.3);
  // In the service passage, the last 4 m before the gallery doorway: the wind goes south.
  assert.deepEqual(at(S, 13.8, -1.8), [0, 0, 0, null]);
  assert.deepEqual(at(S, 13.8, -3.8), [0.5, 0, 1, 'south']);
  assert.deepEqual(at(S, 13.8, -5), [0.8, 0, 1, 'south']);
  assert.deepEqual(at(S, 8, 1.5), [0, 0, 0, null]);
  // On the stair and in the camp: the wind goes east, away from the gallery. In the camp it starts 1.3 m east of the last step.
  assert.deepEqual(at(S, 18.6, -9.8), [0.75, 1, 0, 'east']);
  assert.deepEqual(at(S, 19.85, -9.8), [0.4375, 1, 0, 'east']);
  assert.deepEqual(at(S, 21.2, -9.8), [0.1, 1, 0, 'east']);
  assert.deepEqual(at(S, 21.6, -9.8), [0, 0, 0, null]);
  assert.equal(+(21.6 - W.MAP.floors.find(f => f.id === 'stair-5').x0).toFixed(2), 1.3);
  // No draught in the first room, the chamber, the dark passage, the way to the Shaft Head and the Shaft Head.
  for (const [x, z] of [[0, 2], [3, 1.5], [0, -10], [0, -5], [27.3, -13], [27.3, -17], [23.5, -9.8]]) assert.deepEqual(at(S, x, z), [0, 0, 0, null], `${x}, ${z}`);
  // An opening counts only from its own way: in the camp, the west opening and the south opening do not count, also when they are near on the plan.
  assert.equal(at(S, 13.8, -5.9)[0], 1);
  assert.deepEqual(at(shut, 12, -9.8), [0, 0, 0, null], 'the passage behind the closed door has no draught');
  // The function changes no value, and it has no new state: the same inputs give the same state and the same events as in world 42.
  const before = JSON.stringify(S);
  W.draughtOf(S);
  assert.equal(JSON.stringify(S), before);
  const same = T => JSON.stringify({ ...T, world: 0 });
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), got = [];
    for (let i = 0; i < 900; i++) got.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT));
    return [same(T), JSON.stringify(got)];
  };
  assert.deepEqual(tour(W), tour(O));
  // The draught still blows the lantern out only on the gallery floor, at once.
  const B = atGalleryDoor(W, 'hand');
  Object.assign(B, { x: 12.3, z: -9.8 });
  B.yaw = -Math.PI / 2;
  assert.equal(B.lamp.lit, true);
  let out = [];
  for (let i = 0; i < 2 && B.x <= gallery.x0; i++) out = W.step(B, { f: 1 }, DT);
  for (let i = 0; i < 10 && !out.some(e => e.t === 'blow-out'); i++) { assert.equal(B.lamp.lit, !(B.x >= gallery.x0)); out = W.step(B, { f: 1 }, DT); }
  assert.ok(out.some(e => e.t === 'blow-out') && B.x >= gallery.x0 && B.lamp.lit === false);
});

test('world 44: the eye on the plate begins to open as the Listener comes near, and it is open while the plate holds the Listener', async () => {
  const W = await import('../worlds/44/core.js'), O = await import('../worlds/43/core.js');
  const plate = W.MAP.plates[0], E = plate.eye;
  assert.deepEqual(E, { far: 2.5, slit: 0.6, glow: 0.35, follow: 0.1, open: 0.2 });
  assert.deepEqual([E.slit, E.glow], [W.MAP.puzzle.lift.slit, W.MAP.puzzle.lift.glow], 'the lid is that of a wall eye');
  // The plate and the rest of the map are those of world 43.
  assert.deepEqual({ ...plate, eye: undefined }, { ...O.MAP.plates[0], eye: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const eye = S => { const r = W.plateEyeOf(S, plate); return [+r.lift.toFixed(4), r.open]; };
  // A state with the Listener awake in the first room, at a distance from the centre of the plate.
  const awake = far => {
    const S = W.create(8);
    Object.assign(S, { x: plate.x, z: 2.6 });
    S.carried = ['lantern']; S.flags.took = true;
    Object.assign(S.listener, { since: 2, awake: true, lit: 0.25, x: plate.x, z: plate.z - far });
    S.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind };
    return S;
  };
  // The progress: 0 at 2.5 m and more, 1 at 0.5 m, and a straight line between the two.
  assert.deepEqual([3, 2.5, 2, 1.5, 1, 0.5].map(d => eye(awake(d))), [[0, false], [0, false], [0.25, false], [0.5, false], [0.75, false], [1, false]]);
  // Before the Listener wakes, the eye is shut, also when the Listener is near.
  const asleep = awake(1);
  Object.assign(asleep.listener, { since: null, awake: false, lit: 0 });
  assert.deepEqual(eye(asleep), [0, false]);
  // The adventurer on the plate does not count: only the scrape, and no lid.
  const me = W.create(8);
  Object.assign(me, { x: plate.x, z: plate.z });
  const pressed = W.step(me, {}, DT);
  assert.ok(me.plate.pressed && pressed.length >= 1 && !pressed.some(e => e.t === 'plate-lid'));
  assert.deepEqual(eye(me), [0, false]);
  // The Listener walks to the adventurer over the plate, while the adventurer looks down. The lid lifts with each moment, and no lid event comes.
  const S = awake(3);
  S.pitch = -1.2;
  const seen = [], got = [];
  for (let i = 0; i < 40 && !S.plate.locked && !S.over; i++) { got.push(...W.step(S, {}, DT)); assert.equal(W.audit(S), ''); seen.push(W.plateEyeOf(S, plate).lift); }
  assert.equal(S.plate.locked, true, 'the plate locks');
  const up = seen.slice(0, -1);
  assert.ok(up.some(v => v > 0 && v < 0.5) && up.some(v => v > 0.5), `the lid lifts in steps: ${up.map(v => v.toFixed(2))}`);
  assert.ok(up.every((v, i) => i === 0 || v >= up[i - 1]));
  assert.equal(got.some(e => e.t === 'plate-lid'), false);
  // At the lock, the eye is open, and it stays open while the plate holds the Listener.
  assert.deepEqual(eye(S), [1, true]);
  for (let i = 0; i < 60; i++) got.push(...W.step(S, { turn: 0.4 }, DT));
  assert.deepEqual([eye(S), got.some(e => e.t === 'plate-lid')], [[1, true], false]);
  // The Listener comes near the plate and goes away again: the lid sinks, and at 0 one event comes.
  const A = awake(2);
  Object.assign(A, { x: 3, z: -2 });
  A.yaw = Math.atan2(-(A.listener.x - A.x), -(A.listener.z - A.z)); A.pitch = -1.3;
  assert.ok(eye(A)[0] > 0);
  const away = [];
  let last = eye(A)[0], fell = 0;
  for (let i = 0; i < 30 && !A.over; i++) { const ev = W.step(A, {}, DT), now = eye(A)[0]; away.push(now); if (ev.some(e => e.t === 'plate-lid')) { fell++; assert.ok(last > 0 && now === 0); } last = now; }
  assert.equal(fell, 1, `one lid event: ${away}`);
  // After the plate let the Listener go, the eye is closed, and it does not lift again in this run, also with the Listener on the plate.
  const F = afterLowering(W, w5(W));
  assert.deepEqual([F.plate.spent, eye(F)], [true, [0, false]]);
  assert.ok(Math.hypot(F.listener.x - plate.x, F.listener.z - plate.z) < 0.5);
  // The function changes no value, and no rule changes: the same inputs give the same state as in world 43, and the same events apart from the new one.
  const before = JSON.stringify(F);
  W.plateEyeOf(F, plate);
  assert.equal(JSON.stringify(F), before);
  const same = T => JSON.stringify({ ...T, world: 0 });
  const lure = C => {
    const T = C.create(8), list = [];
    Object.assign(T, { x: -2, z: 2.6 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: 1.5, z: -1.5 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 300 && !T.over; i++) list.push(...C.step(T, { dpitch: i < 20 ? -0.08 : 0, turn: Math.sin(i / 15) * 0.5, s: Math.sin(i / 50) * 0.4 }, DT));
    return [same(T), JSON.stringify(list.filter(e => e.t !== 'plate-lid'))];
  };
  assert.deepEqual(lure(W), lure(O));
  const tour = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 600; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0 }, DT);
    return same(T);
  };
  assert.equal(tour(W), tour(O));
});

test('world 45: after the last sheet, a dark band crosses the strip of the glass one time, only while the look is open, with one soft step', async () => {
  const W = await import('../worlds/45/core.js'), O = await import('../worlds/44/core.js');
  const glass = W.MAP.objects.find(o => o.id === 'glass'), SH = glass.shadow;
  assert.deepEqual(SH, { after: 'maps', wait: 1.5, cross: 2.5, wide: 0.2, top: 0.75, dim: 0.35, step: 0.3, level: 0.5 });
  assert.equal(W.MAP.objects.find(o => o.id === 'roll').flag, SH.after, 'the flag is that of the sheet by lamp-light');
  // The map is that of world 44, with the shadow as one more part of the glass.
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  assert.deepEqual(W.MAP.objects.map(o => o.id === 'glass' ? { ...o, shadow: undefined } : o), O.MAP.objects.map(o => o.id === 'glass' ? { ...o, shadow: undefined } : o));
  const KINDS = ['shade', 'shade-step'];
  const run = (C, T, input, n = 1) => { const got = []; for (let i = 0; i < n && !T.over; i++) { got.push(...C.step(T, input, DT)); assert.equal(C.audit(T), ''); } return got.filter(e => KINDS.includes(e.t)); };
  // A state after the lowering, at the glass, with the look closed. "read" tells if the last sheet was read.
  const atGlass = (C, read) => {
    const T = afterLowering(C, w5(C));
    if (read) {
      // The rope goes tight 10 seconds after the lantern is gone. Four hauls bring the roll up, and F opens it.
      for (let i = 0; i < 330; i++) C.step(T, {}, DT);
      for (let n = 0; n < 4; n++) { C.step(T, { use: true }, DT); for (let i = 0; i < 10; i++) C.step(T, {}, DT); }
      assert.equal(T.rope.roll, 'up');
      C.step(T, {}, DT); C.step(T, { use: true }, DT);
      assert.deepEqual([T.reading, T.flags.maps], ['roll', true]);
      C.step(T, { use: true }, DT);
    }
    Object.assign(T, { x: 16.2, z: -9.8 });
    C.step(T, {}, DT);
    assert.deepEqual([T.near, T.reading], ['glass', null]);
    return T;
  };
  // With the last sheet not read, the glass is as in world 44: no band, also after a long look.
  const N = atGlass(W, false);
  assert.deepEqual(run(W, N, { use: true }), []);
  assert.deepEqual([run(W, N, {}, 200), N.shade, W.shadeOf(N, glass)], [[], undefined, null]);
  // With the sheet read: the look opens, and 1.5 seconds later the band starts at the right end of the strip.
  const S = atGlass(W, true);
  assert.equal(S.shade, undefined);
  run(W, S, { use: true });
  assert.equal(S.reading, 'glass');
  assert.deepEqual(run(W, S, {}, 44), []);
  assert.equal(W.shadeOf(S, glass), null);
  assert.deepEqual(run(W, S, {}, 2), [{ t: 'shade', id: 'glass' }]);
  const first = W.shadeOf(S, glass);
  assert.ok(first.x > 1.5 && first.x < 1.6 && first.part > 0 && first.part < 0.05, JSON.stringify(first));
  assert.deepEqual([first.wide, first.top, first.dim], [0.2, 0.75, 0.35]);
  // It moves to the left. The pan does not move it: it lies on the strip.
  run(W, S, { pan: 0.4 }, 1);
  const moved = W.shadeOf(S, glass);
  run(W, S, {}, 14);
  const later = W.shadeOf(S, glass);
  assert.ok(later.x < moved.x && Math.abs((moved.x - later.x) - 3.2 * (14 * DT) / 2.5) < 1e-6);
  assert.equal(W.panOf(S), 0.4);
  // The look closes: the band holds its place. At the next opening, it goes on from there, with no new wait.
  assert.deepEqual(run(W, S, { use: true }), []);
  assert.equal(S.reading, null);
  const held = JSON.stringify(S.shade);
  run(W, S, {}, 90);
  assert.equal(JSON.stringify(S.shade), held);
  run(W, S, { use: true });
  assert.equal(S.reading, 'glass');
  const again = W.shadeOf(S, glass).x;
  run(W, S, {}, 3);
  assert.ok(W.shadeOf(S, glass).x < again, 'the band goes on at once');
  // 0.3 seconds after the middle of the band is at the middle of the strip, one step comes: at 1.55 seconds of the crossing.
  let step = [];
  for (let i = 0; i < 60 && !step.length; i++) step = run(W, S, {});
  assert.deepEqual(step, [{ t: 'shade-step', id: 'glass' }]);
  assert.ok(Math.abs(S.shade.t - 1.55) < DT + 1e-9 && W.shadeOf(S, glass).x < 0);
  // The band leaves at the left end after 2.5 seconds, and it does not come again in this run.
  assert.deepEqual(run(W, S, {}, 40), []);
  assert.deepEqual([W.shadeOf(S, glass), S.shade], [null, { wait: 1.5, t: 2.5, step: true }]);
  run(W, S, { use: true }); run(W, S, { use: true });
  assert.deepEqual([run(W, S, {}, 200), W.shadeOf(S, glass)], [[], null]);
  // A look that closes in the wait: the wait starts again at the next opening.
  const Q = atGlass(W, true);
  run(W, Q, { use: true }); run(W, Q, {}, 30);
  assert.ok(Q.shade.wait > 0.9 && Q.shade.t === 0);
  run(W, Q, { use: true }); run(W, Q, {}, 5); run(W, Q, { use: true });
  assert.deepEqual([Q.reading, Q.shade], ['glass', { wait: 0, t: 0, step: false }]);
  assert.deepEqual(run(W, Q, {}, 44), []);
  assert.deepEqual(run(W, Q, {}, 2), [{ t: 'shade', id: 'glass' }]);
  // No other value changes: the same inputs give the same state as in world 44, apart from the shadow, and the same events apart from the two new ones.
  const same = T => { const U = { ...T, world: 0 }; delete U.shade; return JSON.stringify(U); };
  const look = (C, read) => {
    const T = atGlass(C, read), got = [];
    for (let i = 0; i < 400; i++) got.push(...C.step(T, { use: i % 150 === 0, pan: Math.sin(i / 30) * 0.02, turn: i % 90 > 80 ? 0.5 : 0 }, DT));
    return [same(T), JSON.stringify(got.filter(e => !KINDS.includes(e.t)))];
  };
  assert.deepEqual(look(W, true), look(O, true));
  assert.deepEqual(look(W, false), look(O, false));
});

test('world 46: a small plate is under the lantern, and after the take it rises and its eye opens in the 2 seconds before the Listener wakes', async () => {
  const W = await import('../worlds/46/core.js'), O = await import('../worlds/45/core.js');
  const { run, take, toLantern } = w5(W);
  const r = W.MAP.rests[0], lantern = W.MAP.objects.find(o => o.id === 'lantern'), actor = W.MAP.actors[0], chamber = W.MAP.floors.find(f => f.id === 'chamber');
  assert.equal(W.MAP.rests.length, 1);
  assert.deepEqual(r, { id: 'lantern-plate', under: 'lantern', wakes: 'listener', x: 0, z: -11.8, size: 0.4, groove: 0.01, eye: 0.3, rise: 0.02, slit: 0.6, glow: 0.35, open: 0.2 });
  // The place: directly below the lantern, in the middle of the north wall, 0.5 m from the wall. The base of the lantern (0.2 m) hides the middle of the eye (0.3 m).
  assert.deepEqual([r.x, r.z], [lantern.x, lantern.z]);
  assert.deepEqual([+(r.x - (chamber.x0 + chamber.x1) / 2).toFixed(2), +(r.z - chamber.z0).toFixed(2)], [0, 0.5]);
  assert.ok(lantern.size < r.eye && r.eye < r.size);
  assert.deepEqual([r.slit, r.glow], [W.MAP.puzzle.lift.slit, W.MAP.puzzle.lift.glow], 'the lid is that of a wall eye');
  assert.equal(actor.wake, 2);
  // It is not solid, it has no text, and the rest of the map is that of world 45.
  assert.equal(W.MAP.solids.some(s => s.id === r.id), false);
  assert.equal(W.MAP.objects.some(o => o.id === r.id), false);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates', 'objects']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const rest = S => { const q = W.restOf(S, r); return [+q.lift.toFixed(3), q.open, +q.up.toFixed(4)]; };
  // Before the take: the plate is level with the floor, and its eye is shut. A step near it does nothing.
  const S = W.create(3);
  assert.deepEqual(rest(S), [0, false, 0]);
  toLantern(S);
  run(S, { f: 1 }, 5);
  assert.deepEqual(rest(S), [0, false, 0]);
  // The take with the Listener on the screen. The progress is the time since the take divided by 2 seconds, and the plate rises with it.
  const stare = () => { S.yaw = Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)); };
  stare(); run(S, {}); run(S, { use: true });
  assert.ok(S.carried.includes('lantern'));
  const first = rest(S);
  assert.ok(first[0] >= 0 && first[0] <= 0.02 && first[1] === false);
  for (let i = 0; i < 30; i++) { stare(); run(S, {}); }
  const half = rest(S);
  assert.ok(Math.abs(half[0] - (first[0] + 0.5)) < 1e-3 && half[1] === false && Math.abs(half[2] - 0.02 * half[0]) < 1e-4, JSON.stringify(half));
  assert.equal(S.listener.awake, false);
  // At 2 seconds: the Listener wakes, and in the same moment the eye on the plate is open, with the plate 0.02 m up.
  take();
  let n = 0;
  while (!S.listener.awake && n < 40) { const before = rest(S); assert.ok(before[0] < 1 && !before[1]); stare(); run(S, {}); n++; }
  assert.deepEqual(take('wake'), [{ t: 'wake', id: 'listener' }]);
  assert.deepEqual(rest(S), [1, true, 0.02]);
  // It stays so to the end of the run: while the Listener hunts, while the plate of the first room holds it, and after that plate let it go.
  for (let i = 0; i < 20; i++) { stare(); run(S, {}); }
  assert.deepEqual(rest(S), [1, true, 0.02]);
  assert.deepEqual(rest(atGalleryDoor(W, 'hand')), [1, true, 0.02]);
  assert.deepEqual(rest(afterLowering(W, w5(W))), [1, true, 0.02]);
  // A new run starts with the plate down and the eye shut.
  assert.deepEqual(rest(W.create(4)), [0, false, 0]);
  // The function changes no value, and no rule changes: the same inputs give the same state and the same events as in world 45.
  const before = JSON.stringify(S);
  W.restOf(S, r);
  assert.equal(JSON.stringify(S), before);
  const same = T => JSON.stringify({ ...T, world: 0 });
  const grab = C => {
    const T = C.create(3), h = w5(C), got = [];
    h.toLantern(T);
    C.step(T, {}, DT); got.push(...C.step(T, { use: true }, DT));
    for (let i = 0; i < 200 && !T.over; i++) got.push(...C.step(T, { turn: Math.sin(i / 20) * 0.6, f: i > 80 ? -1 : 0 }, DT));
    return [same(T), JSON.stringify(got)];
  };
  assert.deepEqual(grab(W), grab(O));
});

test('world 47: the closed service door answers from the first room: F pushes it, the bar jumps, and the door does not open', async () => {
  const W = await import('../worlds/47/core.js'), O = await import('../worlds/46/core.js');
  const door = W.MAP.objects.find(o => o.id === 'door-try'), slab = W.MAP.solids.find(s => s.id === 'service-door'), bar = W.MAP.objects.find(o => o.id === 'service-bar');
  // The object: at the middle of the west face of the door, in range from the floor of the first room only, within 1.5 m.
  assert.deepEqual([door.use, door.prompt, door.range, door.within, door.shut, door.rattles], ['try', 'F: Try the door', 1.5, 'room', 'service-door', 'service-bar']);
  assert.deepEqual([door.x, door.z], [slab.x0, (slab.z0 + slab.z1) / 2]);
  assert.deepEqual([door.push, door.bar, door.time, door.dust], [0.015, 0.01, 0.25, { points: 8, fall: 0.4, fade: 0.6 }]);
  assert.deepEqual(door.sound, { knock: { band: 180, seconds: 0.09 }, rattle: { after: 0.06, apart: 0.08, low: 1200, level: 0.5 }, creak: 0.15 });
  // No other text changes: each other object, the torches, the entrance and the start are more than 1.5 m from the door, or behind a wall.
  for (const o of W.MAP.objects) if (o.id !== door.id && !o.within && Math.hypot(o.x - door.x, o.z - door.z) <= 1.5 + (o.range || 0)) assert.fail(`${o.id} is near the door`);
  assert.ok(Math.hypot(W.MAP.spawn.x - door.x, W.MAP.spawn.z - door.z) > 1.5);
  // The map is that of world 46, with the door to try as one more object.
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'tallies', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates', 'rests']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== door.id), O.MAP.objects);
  const step = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { got.push(...W.step(S, input, DT)); assert.equal(W.audit(S), ''); } return got.filter(e => e.t === 'door-try'); };
  // At the start of a run, no text shows. The adventurer walks east to the door: within 1.5 m, the text shows.
  const S = W.create(6);
  assert.deepEqual([S.push, S.near], [0, null]);
  Object.assign(S, { x: 2.3, z: 1.5 });
  step(S, {});
  assert.equal(S.near, null, 'at 1.7 m, no text shows');
  Object.assign(S, { x: 2.6, z: 1.5 });
  step(S, {});
  assert.deepEqual([S.near, W.promptOf(S, door)], ['door-try', 'F: Try the door']);
  assert.deepEqual(W.pushOf(S, door), { part: 0, door: 0, bar: 0 });
  // F pushes the door: one event. The door goes 0.015 m into its frame and comes back in 0.25 seconds, and the bar jumps 0.01 m in the same time.
  const before = JSON.stringify({ ...S, push: 0, t: 0 });
  assert.deepEqual(step(S, { use: true }), [{ t: 'door-try', id: 'door-try' }]);
  const seen = [W.pushOf(S, door)];
  for (let i = 0; i < 7; i++) { step(S, {}); seen.push(W.pushOf(S, door)); }
  const most = Math.max(...seen.map(p => p.door)), jump = Math.max(...seen.map(p => p.bar));
  assert.ok(most > 0.013 && most <= 0.015 + 1e-9 && jump > 0.0087 && jump <= 0.01 + 1e-9, `${most}, ${jump}`);
  assert.ok(seen[0].part === 0 && seen[3].door > seen[1].door && seen[6].door < seen[3].door, 'the door goes out and comes back');
  step(S, {});
  assert.deepEqual([S.push, W.pushOf(S, door)], [0, { part: 0, door: 0, bar: 0 }]);
  // The push changes no other value: the door stays closed, and the Listener sleeps.
  assert.equal(JSON.stringify({ ...S, push: 0, t: 0 }), before);
  assert.deepEqual([S.gates['service-door'], W.blocked(4.05, 1.5, 0.05, S)], [null, true]);
  // No new push starts while the door moves: F in each moment gives one event each 0.25 seconds and a little more.
  const many = step(S, { use: true }, 30);
  assert.ok(many.length >= 3 && many.length <= 4, `${many.length} pushes in 1 second`);
  // From the service passage, the door has no text for a try: the bar has its text there.
  const P = atGalleryDoor(W, 'hand');
  Object.assign(P, { x: 5.2, z: 1.5 });
  step(P, {});
  assert.deepEqual([P.near, W.promptOf(P, bar)], ['service-bar', 'F: Lift bar']);
  // After the bar is lifted, the door has no text from either side: not while it swings, and not when it is open.
  step(P, { use: true });
  assert.ok(P.gates['service-door'] !== null);
  step(P, {}, 60);
  assert.equal(P.near, null);
  Object.assign(P, { x: 2.8, z: 1.5 });
  step(P, {}, 3);
  assert.equal(P.near, null, 'the open door has no text from the room');
  assert.deepEqual(step(P, { use: true }, 3), []);
  // The try does not wake, hold or slow the Listener: it hunts as before while the adventurer tries the door with the back to it.
  const hunt = C => {
    const T = C.create(41), got = [];
    Object.assign(T, { x: 2.8, z: 1.5 });
    T.yaw = -Math.PI / 2;
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: -3, z: -2 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 90 && !T.over; i++) got.push(...C.step(T, { use: i % 3 === 0 }, DT));
    const U = { ...T, world: 0 }; delete U.push;
    return [JSON.stringify(U), JSON.stringify(got.filter(e => e.t !== 'door-try' && e.t !== 'near' && e.t !== 'far'))];
  };
  const hw = hunt(W), ho = hunt(O);
  assert.equal(JSON.parse(hw[0]).over, 'caught');
  assert.deepEqual([JSON.stringify({ ...JSON.parse(hw[0]), near: null }), hw[1]], [JSON.stringify({ ...JSON.parse(ho[0]), near: null }), ho[1]]);
  // A run with no try is the same as in world 46: the same inputs give the same state, apart from the new value, when F is not in use at the door.
  const same = T => { const U = { ...T, world: 0 }; delete U.push; return JSON.stringify(U); };
  const tour = C => {
    const T = atGalleryDoor(C, 'hand');
    for (let i = 0; i < 900; i++) C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT);
    return same(T);
  };
  assert.equal(tour(W), tour(O));
});

test('world 48: the tally of the entrance passage counts the adventurer out with a strike, and in again with a new stroke, to four strokes at most', async () => {
  const W = await import('../worlds/48/core.js'), O = await import('../worlds/47/core.js');
  const k = W.MAP.tallies[0], exit = W.MAP.zones.find(q => q.id === 'exit');
  assert.deepEqual([k.out, k.again], [{ zone: 'exit', after: 0.5, long: 0.02, time: 0.15 }, { floor: 'room', most: 4 }]);
  assert.deepEqual({ ...k, out: undefined, again: undefined }, { ...O.MAP.tallies[0], out: undefined, again: undefined });
  // The tally is 1.1 m north of the exit. The strike is shorter than the space between two strokes, so it crosses one stroke only.
  assert.equal(+(exit.z0 - k.z).toFixed(2), 1.1);
  assert.ok(k.out.long < k.gap);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates', 'rests']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['count', 'strike'];
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { got.push(...W.step(S, input, DT)); assert.equal(W.audit(S), ''); } return got.filter(e => KINDS.includes(e.t)); };
  const tally = S => [W.strokesOf(S, k), W.strikesOf(S, k)];
  // A run starts with one whole stroke. After 2 seconds, the stroke of the adventurer is cut, as before.
  const S = W.create(5);
  assert.deepEqual(tally(S), [1, []]);
  assert.deepEqual(run(S, {}, 60), [{ t: 'count', id: 'threshold-tally' }]);
  assert.deepEqual(tally(S), [2, []]);
  // In the entrance passage, north of the exit, no strike comes.
  Object.assign(S, { x: 0, z: 5.4 });
  assert.deepEqual(run(S, {}, 60), []);
  // In the exit: no strike in the first 14 moments. The strike comes 0.5 seconds after the centre came in, one time. The first stroke stays whole.
  Object.assign(S, { x: 0, z: 5.8 });
  assert.deepEqual(run(S, {}, 14), []);
  assert.deepEqual(run(S, {}, 2), [{ t: 'strike', id: 'threshold-tally', stroke: 1 }]);
  assert.deepEqual(tally(S), [2, [1]]);
  assert.deepEqual(run(S, {}, 90), [], 'no second strike in the exit');
  assert.equal(W.promptOf ? S.leaving : 'exit', 'exit');
  // A step out of the exit before the 0.5 seconds end: no strike. The time starts again at the next step in.
  const B = W.create(5);
  run(B, {}, 60);
  Object.assign(B, { x: 0, z: 5.8 }); assert.deepEqual(run(B, {}, 10), []);
  Object.assign(B, { x: 0, z: 5.2 }); assert.deepEqual(run(B, {}, 10), []);
  Object.assign(B, { x: 0, z: 5.8 }); assert.deepEqual(run(B, {}, 14), []);
  assert.deepEqual(run(B, {}, 2).map(e => e.t), ['strike']);
  // In the exit before the stroke of the start: the strike waits until 0.5 seconds after that stroke.
  const E = W.create(5);
  Object.assign(E, { x: 0, z: 5.8 });
  const early = [];
  for (let i = 0; i < 90; i++) for (const e of run(E, {})) early.push([e.t, +E.t.toFixed(2)]);
  assert.deepEqual(early, [['count', 2], ['strike', 2.5]]);
  // The adventurer goes in again: in the passage, no stroke. On the floor of the first room, one new stroke is cut, north of the last one. It has no strike.
  Object.assign(S, { x: 0, z: 3.4 });
  assert.deepEqual(run(S, {}, 20), []);
  Object.assign(S, { x: 0, z: 2.9 });
  assert.deepEqual(run(S, {}), [{ t: 'count', id: 'threshold-tally', stroke: 2 }]);
  assert.deepEqual(tally(S), [3, [1]]);
  assert.deepEqual(run(S, {}, 60), [], 'one stroke for one way in');
  // The next time in the exit, the new stroke gets the strike. Then the way in gives the fourth stroke, and the exit gives its strike.
  Object.assign(S, { x: 0, z: 5.8 });
  assert.deepEqual(run(S, {}, 16), [{ t: 'strike', id: 'threshold-tally', stroke: 2 }]);
  assert.deepEqual(tally(S), [3, [1, 2]]);
  Object.assign(S, { x: 0, z: 2.9 });
  assert.deepEqual(run(S, {}, 3), [{ t: 'count', id: 'threshold-tally', stroke: 3 }]);
  Object.assign(S, { x: 0, z: 5.8 });
  assert.deepEqual(run(S, {}, 16), [{ t: 'strike', id: 'threshold-tally', stroke: 3 }]);
  assert.deepEqual(tally(S), [4, [1, 2, 3]]);
  // The limit is four upright strokes: after that, no stroke and no strike is cut. The first stroke never has a strike.
  Object.assign(S, { x: 0, z: 2.9 }); assert.deepEqual(run(S, {}, 30), []);
  Object.assign(S, { x: 0, z: 5.8 }); assert.deepEqual(run(S, {}, 60), []);
  assert.deepEqual(tally(S), [4, [1, 2, 3]]);
  // F in the exit ends the run at once: it does not wait for the strike. The end screen is as before.
  const F = W.create(5);
  run(F, {}, 60);
  Object.assign(F, { x: 0, z: 5.8 });
  run(F, {}, 2); run(F, { use: true });
  assert.deepEqual([F.over, tally(F)], ['exit', [2, []]]);
  assert.deepEqual(W.endingOf(F, 'exit'), O.endingOf(F, 'exit'));
  // A new run starts with one whole stroke.
  assert.deepEqual(tally(W.create(6)), [1, []]);
  // No rule changes: the same inputs give the same state as in world 47, apart from the new value, and the same events apart from the new cuts.
  const same = T => { const U = { ...T, world: 0 }; delete U.outs; return JSON.stringify(U); };
  const walk = C => {
    const T = C.create(9), got = [];
    for (let i = 0; i < 700 && !T.over; i++) got.push(...C.step(T, { f: Math.sin(i / 55) > 0 ? -1 : 1, turn: Math.sin(i / 200) * 0.05 }, DT));
    return [same(T), JSON.stringify(got.filter(e => e.t !== 'strike' && !(e.t === 'count' && e.stroke !== undefined))), got.filter(e => e.t === 'strike').length];
  };
  const a = walk(W), b = walk(O);
  assert.deepEqual([a[0], a[1], b[2]], [b[0], b[1], 0]);
  assert.ok(a[2] >= 1, 'the walk goes into the exit');
});

test('world 49: the field sheet has the floors where the adventurer walked, with gaps at openings, a thick line at a closed door, and a mark at each used thing', async () => {
  const W = await import('../worlds/49/core.js'), O = await import('../worlds/48/core.js');
  const K = W.MAP.sheet, B = W.MAP.bounds;
  assert.deepEqual([K.ending, K.title, K.wide, K.high, K.margin, K.line, K.mark], ['exit', 'Your field sheet', 640, 440, 20, 2, 6]);
  for (const f of W.MAP.floors) assert.ok(K.names[f.id], `the floor ${f.id} has a name`);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'actors', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates', 'rests', 'tallies']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const has = (list, line) => list.some(q => q.every((v, n) => Math.abs(v - line[n]) < 1e-6));
  // Each line of a list that lies on the given line of the map: [fixed coordinate, "x" or "z"], as sorted ranges along it.
  const along = (list, axis, c) => list.filter(q => (axis === 'z' ? Math.abs(q[1] - c) < 1e-6 && Math.abs(q[3] - c) < 1e-6 : Math.abs(q[0] - c) < 1e-6 && Math.abs(q[2] - c) < 1e-6))
    .map(q => (axis === 'z' ? [q[0], q[2]] : [q[1], q[3]])).sort((p, q) => p[0] - q[0]);
  // A bot that turns and leaves at once: the first room and the entrance passage.
  const S = W.create(2);
  assert.deepEqual([S.seen, S.used], [[], []]);
  S.yaw = Math.PI;
  for (let i = 0; i < 80 && !S.leaving; i++) { W.step(S, { f: 1 }, DT); assert.equal(W.audit(S), ''); }
  W.step(S, {}, DT); W.step(S, { use: true }, DT);
  assert.equal(S.over, 'exit');
  const A = W.sheetOf(S);
  assert.deepEqual([A.shown, A.floors, A.names, A.marks, A.treads], [true, ['room', 'passage'], ['the first room', 'the entrance passage'], [], []]);
  // The room: its north wall is whole, because the slab did not open. Its south wall has a gap at the doorway. Its east wall has a gap at the service door,
  // with one thick line across it. Its west wall is whole.
  assert.deepEqual(along(A.lines, 'z', -3), [[-4, 4]]);
  assert.deepEqual(along(A.lines, 'z', 3), [[-4, -0.6], [0.6, 4]]);
  assert.deepEqual(along(A.lines, 'x', 4), [[-3, 0.9], [2.1, 3]]);
  assert.deepEqual(along(A.lines, 'x', -4), [[-3, 3]]);
  assert.deepEqual(A.doors, [[4, 0.9, 4, 2.1]]);
  // The entrance passage: two side walls, and no line at its south end: it is open to the outside.
  assert.ok(has(A.lines, [-0.6, 3, -0.6, 6.3]) && has(A.lines, [0.6, 3, 0.6, 6.3]));
  assert.deepEqual(along(A.lines, 'z', 6.3), []);
  // Six lines for the room (the north wall, the west wall, two parts of the south wall and two parts of the east wall), and two for the passage.
  assert.equal(A.lines.length, 8);
  // One scale fits the bounds of the map into 640 by 440 points, with a margin of 20 points or more. It is the same in each run.
  const { k, x, y } = A.fit;
  assert.ok(Math.abs(Math.min(x + k * B.x0, y + k * B.z0) - 20) < 1e-6 && x + k * B.x0 >= 20 - 1e-6 && y + k * B.z0 >= 20 - 1e-6);
  assert.ok(x + k * B.x1 <= 620 + 1e-6 && y + k * B.z1 <= 420 + 1e-6);
  assert.ok(Math.abs((x + k * B.x0) - (640 - (x + k * B.x1))) < 1e-6 && Math.abs((y + k * B.z0) - (440 - (y + k * B.z1))) < 1e-6, 'the map is in the middle');
  assert.deepEqual(W.sheetOf(W.create(9)).fit, A.fit);
  // A run to the Listening Chamber and the Draught Room: the sheet grows to the north and the east. The read and the take have marks.
  // First a real walk: the read of the journal, the three sightings, the way around the lectern and through the dark passage, and the take of the lantern.
  const R = W.create(3), h = w5(W), book = W.MAP.objects.find(o => o.use === 'read' && Math.hypot(o.x, o.z) < 0.1);
  h.go(R, 0, 1.2);
  h.run(R, {}); h.run(R, { use: true }); h.run(R, { use: true });
  for (const deg of [90, 270, 0]) { h.face(R, 45); h.run(R, {}); h.face(R, deg); h.run(R, {}, 47); }
  h.run(R, {}, 95);
  h.go(R, 1, 1.2); h.go(R, 1, -2.5); h.go(R, 0, -2.8); h.go(R, 0, -8); h.go(R, 0, -10.6);
  h.run(R, {}); h.run(R, { use: true });
  assert.ok(R.carried.includes('lantern'));
  const walked = W.sheetOf(R);
  assert.deepEqual([walked.shown, walked.floors, R.seen], [false, ['room', 'passage-north', 'chamber'], ['room', 'passage-north', 'chamber']]);
  assert.deepEqual(walked.marks, [{ id: book.id, x: book.x, z: book.z }, { id: 'lantern', x: 0, z: -11.8 }]);
  assert.deepEqual(along(walked.lines, 'z', -3), [[-4, -0.6], [0.6, 4]], 'the slab is open: the north wall has a gap');
  // The states of the next cases come from a helper that jumps, so the test gives them the record of the floors and of the things.
  const G = atGalleryDoor(W, 'hand');
  G.seen = ['room', 'passage-north', 'chamber', 'passage-east', 'draught', 'passage-gallery'];
  G.used = ['lantern', 'pedestal-south'];
  assert.equal(W.audit(G), '');
  const T = W.sheetOf(G);
  assert.equal(T.shown, false, 'the run did not end');
  for (const id of ['room', 'passage-north', 'chamber', 'passage-east', 'draught']) assert.ok(T.floors.includes(id), id);
  assert.ok(T.marks.some(m => m.id === 'lantern') && T.marks.some(m => m.id === 'pedestal-south'));
  assert.deepEqual(T.marks.find(m => m.id === 'lantern'), { id: 'lantern', x: 0, z: -11.8 });
  // The north wall of the room now has a gap: the slab is open. The east wall of the chamber has a gap too.
  assert.deepEqual(along(T.lines, 'z', -3).filter(([p]) => p < 4.1 && p >= -4), [[-4, -0.6], [0.6, 4]]);
  assert.deepEqual(along(T.lines, 'x', 3).filter(([p]) => p < -7), [[-12.3, -10.4], [-9.2, -7.3]]);
  // A closed stone door of the Draught Room is a thick line. With the door open, it is a gap.
  const shut = { ...G, gates: { ...G.gates, 'door-draught': null }, seen: G.seen.filter(id => id !== 'passage-gallery' && id !== 'gallery') };
  const C = W.sheetOf(shut);
  assert.ok(has(C.doors, [10.8, -10.4, 10.8, -9.2]));
  assert.deepEqual(along(C.lines, 'x', 10.8), [[-12.3, -10.4], [-9.2, -7.3]]);
  assert.ok(!C.floors.includes('passage-gallery'), 'the parchment is empty behind the door');
  assert.equal(has(T.doors, [10.8, -10.4, 10.8, -9.2]), false);
  // The slab in the east wall of the chamber, before the plate locks: plain wall, and no thick line. The sheet shows no secret.
  const secret = { ...G, gates: { ...G.gates, 'slab-east': null }, seen: ['room', 'passage-north', 'chamber'] };
  const Z = W.sheetOf(secret);
  assert.deepEqual(along(Z.lines, 'x', 3).filter(([p]) => p < -7), [[-12.3, -7.3]]);
  assert.equal(Z.doors.some(d => Math.abs(d[0] - 3) < 1e-6), false);
  // A full run gets each floor, to the Shaft Head, with five lines for the stair.
  const F = afterLowering(W, w5(W));
  F.seen = W.MAP.floors.map(f => f.id);
  F.used = [...new Set([...F.used, 'rope', 'tube'])];
  assert.equal(W.audit(F), '');
  const U = W.sheetOf(F);
  assert.deepEqual(U.floors, W.MAP.floors.map(f => f.id));
  for (const id of ['room', 'chamber', 'draught', 'gallery', 'stair-1', 'stair-5', 'camp', 'way-north', 'shaft-head']) assert.ok(U.floors.includes(id), id);
  assert.equal(U.treads.length, 5);
  assert.ok(U.names.includes('the Shaft Head') && U.names.includes('the stair') && U.names.filter(n => n === 'the stair').length === 1);
  assert.ok(U.marks.some(m => m.id === 'rope') && U.marks.some(m => m.id === 'tube'));
  // A try at the service door has a mark at the door.
  const D = W.create(6);
  Object.assign(D, { x: 2.8, z: 1.5 });
  W.step(D, {}, DT); W.step(D, { use: true }, DT);
  assert.deepEqual([D.used, W.sheetOf(D).marks], [['door-try'], [{ id: 'door-try', x: 4, z: 1.5 }]]);
  // If the Listener reaches the adventurer, no sheet shows.
  const H = W.create(41);
  Object.assign(H, { x: 0, z: -8 });
  H.carried = ['lantern']; H.flags.took = true;
  Object.assign(H.listener, { since: 2, awake: true, lit: 0.25 });
  H.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind };
  for (let i = 0; i < 400 && !H.over; i++) W.step(H, { f: 1, turn: Math.sin(i / 20) }, DT);
  assert.deepEqual([H.over, W.sheetOf(H).shown], ['caught', false]);
  // The function changes no value. No rule changes: the same inputs give the same state as in world 48, apart from the two records, and the same events.
  const before = JSON.stringify(F);
  W.sheetOf(F);
  assert.equal(JSON.stringify(F), before);
  const same = X => { const V = { ...X, world: 0 }; delete V.seen; delete V.used; return JSON.stringify(V); };
  const tour = M => {
    const X = atGalleryDoor(M, 'hand'), got = [];
    for (let i = 0; i < 900; i++) got.push(...M.step(X, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(X), JSON.stringify(got)];
  };
  assert.deepEqual(tour(W), tour(O));
  assert.deepEqual(W.endingOf(S, 'exit'), O.endingOf(S, 'exit'));
});

test('world 50: the catch has a moment of 1.2 seconds: the look turns to the eye of the Listener, the lantern dies, and then the run ends', async () => {
  const W = await import('../worlds/50/core.js'), O = await import('../worlds/49/core.js');
  const actor = W.MAP.actors[0], K = actor.catch;
  assert.deepEqual(K, { time: 1.2, turn: 0.4, lamp: 0.4, hiss: 0.5, fade: 0.7 });
  assert.deepEqual({ ...actor, catch: undefined }, { ...O.MAP.actors[0], catch: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'pits', 'footsteps', 'dying', 'gates', 'draught', 'plates', 'rests', 'tallies', 'sheet']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  assert.deepEqual(W.ENDINGS, O.ENDINGS);
  // A state in the Listening Chamber after the take: the adventurer looks north, and the Listener is awake at the west side. "lit" tells if the lantern burns.
  const start = (C, lit = true) => {
    const T = C.create(41);
    Object.assign(T, { x: 0, z: -9.5, yaw: 0 });
    T.carried = ['lantern']; T.flags.took = true; T.lamp.lit = lit;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: -2.2, z: -9.5 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    return T;
  };
  const S = start(W), all = [];
  const run = (input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { const ev = W.step(S, input, DT); assert.equal(W.audit(S), ''); got.push(...ev); all.push(...ev); } return got; };
  // The Listener walks, because its eye is not on the screen. When it is within 0.8 m, the state "caught" starts. The run does not end at that moment.
  let n = 0, first = [];
  while (!S.caught && n < 60) { first = run({}); n++; }
  assert.ok(S.caught && S.over === null);
  const ev = first.find(e => e.t === 'caught');
  assert.deepEqual([ev.id, S.caught.left], ['listener', 1.2]);
  assert.ok(ev.bearing < -45 && ev.bearing > -135, `the Listener is at the left: ${ev.bearing}`);
  assert.ok(Math.hypot(S.listener.x - S.x, S.listener.z - S.z) <= actor.reach + 1e-9);
  assert.equal(W.fadeOf(S), 0);
  // In world 49 the run ends in that same moment, at the same place.
  const P = start(O);
  let m = 0;
  while (!P.over && m < 60) { O.step(P, {}, DT); m++; }
  assert.deepEqual([m, P.over, P.x, P.z, +P.t.toFixed(6)], [n, 'caught', S.x, S.z, +S.t.toFixed(6)]);
  // In the state: no input has an effect. The adventurer does not move, the time of the run stands still, and no text for F shows.
  const at = { x: S.x, z: S.z, t: S.t, dist: S.dist, lx: S.listener.x, lz: S.listener.z, lyaw: S.listener.yaw };
  const eye = W.eyeOf(S.listener), yawTo = Math.atan2(-(eye.x - S.x), -(eye.z - S.z)), pitchTo = Math.atan2(eye.y - 1.6, Math.hypot(eye.x - S.x, eye.z - S.z));
  assert.ok(yawTo > 0.5 && pitchTo > 0.1, 'the eye is to the left and above');
  // The turn: slow, fast, slow, to the left, on the shortest way. After 0.4 seconds the centre of the eye is in the middle of the screen.
  const yaws = [S.yaw];
  for (let i = 0; i < 12; i++) { run({ f: 1, s: 1, turn: -1, dyaw: -0.3, dpitch: -0.2, use: true, quarter: 1, run: true }); yaws.push(S.yaw); }
  const moves = yaws.slice(1).map((v, i) => v - yaws[i]);
  assert.ok(moves.every(v => v >= -1e-12), 'the look turns to the left only');
  assert.ok(moves[5] > moves[0] * 2 && moves[5] > moves[11] * 2, `slow, fast, slow: ${moves.map(v => v.toFixed(3))}`);
  assert.ok(Math.abs(S.yaw - yawTo) < 1e-9 && Math.abs(S.pitch - pitchTo) < 1e-9, 'the look is at the eye');
  assert.ok(W.sees(S, eye, 16 / 9));
  assert.deepEqual([S.x, S.z, S.t, S.dist, S.near, S.reading, S.leaving], [at.x, at.z, at.t, at.dist, null, null, null]);
  assert.deepEqual([S.listener.x, S.listener.z, S.listener.yaw], [at.lx, at.lz, at.lyaw], 'the Listener does not walk and does not turn');
  // At 0.4 seconds the flame of the lit lantern dies: the event of the draught, with the level 0.5.
  assert.deepEqual(all.filter(e => e.t === 'blow-out'), [{ t: 'blow-out', id: 'lantern', level: 0.5 }]);
  assert.equal(S.lamp.lit, false);
  // From 0.7 seconds the picture fades, and at 1.2 seconds the run ends with the ending of before. No key saves the run.
  run({ use: true }, 8);
  assert.equal(W.fadeOf(S), 0);
  run({ f: -1 }, 8);
  assert.ok(W.fadeOf(S) > 0.35 && W.fadeOf(S) < 0.5 && S.over === null);
  const last = run({ f: -1, use: true }, 8);
  assert.deepEqual([S.over, W.fadeOf(S), S.caught.left], ['caught', 1, 0]);
  assert.deepEqual(last.filter(e => e.t === 'over'), [{ t: 'over', reason: 'caught' }]);
  assert.equal(all.filter(e => e.t === 'caught').length, 1);
  assert.equal(all.indexOf(all.find(e => e.t === 'over')), all.length - 1);
  // The state lasted 36 moments of 1/30 second. The time and the distance of the end screen are those of the start of the state.
  assert.deepEqual([S.t, S.dist, S.x, S.z], [at.t, at.dist, at.x, at.z]);
  assert.deepEqual(W.endingOf(S, 'caught'), O.endingOf(P, 'caught'));
  assert.equal(W.sheetOf(S).shown, false);
  assert.deepEqual(W.step(S, { f: 1 }, DT), [], 'the run is over');
  // With an unlit lantern, no flame dies. With the Listener at the right, the look turns to the right.
  const U = start(W, false);
  Object.assign(U.listener, { x: 2.2 });
  const got = [];
  let yaw0 = null;
  for (let i = 0; i < 120 && !U.over; i++) { got.push(...W.step(U, {}, DT)); if (U.caught && yaw0 === null) yaw0 = U.yaw; }
  assert.equal(U.over, 'caught');
  assert.ok(got.find(e => e.t === 'caught').bearing > 45 && U.yaw < yaw0 - 0.5);
  assert.equal(got.some(e => e.t === 'blow-out'), false);
  // An open panel closes at once at the catch.
  const R = start(W), book = W.MAP.objects.find(o => o.use === 'read' && Math.hypot(o.x, o.z) < 0.1);
  Object.assign(R, { x: 0, z: 1.2, yaw: Math.PI });
  Object.assign(R.listener, { x: 0, z: -2.5 });
  W.step(R, {}, DT); W.step(R, { use: true }, DT);
  assert.equal(R.reading, book.id);
  let shut = [];
  for (let i = 0; i < 60 && !R.caught; i++) shut = W.step(R, {}, DT);
  assert.ok(R.caught && R.reading === null);
  assert.ok(shut.some(e => e.t === 'close' && e.id === book.id) && shut.findIndex(e => e.t === 'close') < shut.findIndex(e => e.t === 'caught'));
  // A run with no catch is the same as in world 49: the same inputs give the same state and the same events.
  const same = T => JSON.stringify({ ...T, world: 0 });
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), list = [];
    for (let i = 0; i < 900; i++) list.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0, dpitch: Math.sin(i / 9) * 0.02 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(tour(W), tour(O));
});

test('world 51: the grind of the east slab has a pan, a filter and a level from the place and the look of the adventurer', async () => {
  const W = await import('../worlds/51/core.js'), O = await import('../worlds/50/core.js');
  const gate = W.MAP.gates.find(g => g.id === 'slab-east'), slab = W.MAP.solids.find(s => s.id === 'slab-east'), chamber = W.MAP.floors.find(f => f.id === 'chamber');
  assert.deepEqual(gate.sound, { pan: 0.85, front: 1800, back: 500, glide: 0.1, far: 8, near: 1, most: 2 });
  assert.deepEqual({ ...gate, sound: undefined }, { ...O.MAP.gates.find(g => g.id === 'slab-east'), sound: undefined });
  assert.deepEqual([gate.delay, gate.time], [1, 2.5]);
  assert.deepEqual([actorSound(W).pan], [gate.sound.pan], 'the pan is that of the steps of the Listener');
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'rests', 'tallies', 'sheet', 'actors']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // The source: the middle of the slab in the east wall of the Listening Chamber.
  const src = W.grindSound({ x: 0, z: 0 }, 0);
  assert.deepEqual([src.id, +src.x.toFixed(2), +src.z.toFixed(2)], ['slab-east', 3.15, -9.8]);
  assert.ok(Math.abs(slab.x0 - chamber.x1) < 1e-9 && src.z > chamber.z0 && src.z < chamber.z1);
  const at = (x, z, look) => { const r = W.grindSound({ x, z }, look); return [r.bearing, r.pan, r.filter, +r.level.toFixed(4)]; };
  // With the source 5 m to the east and a look north: the right ear, clear. With a look south: the left ear, clear. A bearing of exactly 90 degrees is in front.
  assert.deepEqual(at(-1.85, -9.8, 0), [90, 0.85, 1800, 1.4286]);
  assert.deepEqual(at(-1.85, -9.8, 180), [-90, -0.85, 1800, 1.4286]);
  // With a look at the source: the middle, clear. With the back to it: the middle, dull.
  assert.deepEqual(at(-1.85, -9.8, 90), [0, 0, 1800, 1.4286]);
  assert.deepEqual(at(-1.85, -9.8, 270), [180, 0, 500, 1.4286]);
  // South of the plate, with the back to the room: the slab is behind and a little to the left. The grind is dull, and the level is that of before.
  const far = W.grindSound({ x: -2, z: 2.4 }, 180);
  assert.ok(far.d > 8 && far.level === 1 && far.filter === 500 && far.pan < -0.2 && far.pan > -0.5, JSON.stringify(far));
  // A turn to the left, by the east and to the north: the sound goes to the left ear, and then to the middle. In front it is clear.
  const turn = [180, 135, 90, 45, 23].map(look => W.grindSound({ x: -2, z: 2.4 }, look));
  assert.deepEqual(turn.map(r => r.filter), [500, 500, 1800, 1800, 1800]);
  assert.ok(turn[1].pan < turn[0].pan && turn[2].pan < 0 && Math.abs(turn[4].pan) < 0.01, turn.map(r => r.pan).join(' '));
  // The level: 1 at 8 m or more, a straight line to 2 at 1 m, and 2 nearer than 1 m. The look does not change it.
  const lev = d => +W.grindSound({ x: 3.15 - d, z: -9.8 }, 37).level.toFixed(4);
  assert.deepEqual([12, 8, 4.5, 1, 0.4].map(lev), [1, 1, 1.5, 2, 2]);
  // The look up or down does not count: the function has no value for it. The function adds no state, and it gives the same result for the same values.
  assert.deepEqual(W.grindSound({ x: 1, z: 2 }, 50), W.grindSound({ x: 1, z: 2, pitch: 1 }, 50));
  assert.deepEqual(W.grindSound({ x: 1, z: 2 }, 50, 'slab-east'), W.grindSound({ x: 1, z: 2 }, 410));
  assert.equal(W.grindSound({ x: 1, z: 2 }, 50, 'door-draught'), null, 'the door of the Draught Room has no direction');
  // No rule changes: the lock, the delay of 1 second and the event of the slab are as in world 50, with the same state.
  const lock = C => {
    const T = C.create(8), got = [];
    Object.assign(T, { x: -2, z: 2.6, yaw: Math.PI, pitch: -1.2 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: -2, z: -1.8 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 200 && !T.over; i++) for (const e of C.step(T, { turn: Math.sin(i / 30) * 0.5 }, DT)) got.push([i, e.t, e.id]);
    return [JSON.stringify({ ...T, world: 0 }), got.filter(e => ['lock', 'gate', 'gate-move', 'gate-open'].includes(e[1]))];
  };
  const a = lock(W), b = lock(O);
  assert.deepEqual(a, b);
  const steps = Object.fromEntries(a[1].map(e => [e[1], e[0]]));
  assert.ok(steps.lock !== undefined && steps['gate-move'] - steps.lock >= 29 && steps['gate-move'] - steps.lock <= 31, 'the grind starts 1 second after the clunk');
  assert.ok(steps['gate-open'] - steps['gate-move'] >= 74 && steps['gate-open'] - steps['gate-move'] <= 76, 'the slab needs 2.5 seconds');
});
// The numbers of the direction of the steps of the Listener in a world.
function actorSound(W) { return W.MAP.actors[0].sound; }

test('world 52: the rope answers a wrong number of pulls: a hold after one pull, a swing after three or more, and the two jerks after two', async () => {
  const W = await import('../worlds/52/core.js'), O = await import('../worlds/51/core.js');
  const rope = W.MAP.objects.find(o => o.id === 'rope'), old = O.MAP.objects.find(o => o.id === 'rope');
  assert.deepEqual(rope.wrong, { few: { down: 0.05, in: 0.2, hold: 1.5, tremble: 0.004, rate: 8, out: 0.3, creak: 0.5, lower: 0.2, clink: 0.3 },
    many: { swing: 0.04, swings: 2, time: 1.2, less: 0.5, creaks: 2, apart: 0.3, creak: 0.5, clink: 0.3 } });
  assert.deepEqual({ ...rope, wrong: undefined }, { ...old, wrong: undefined });
  assert.deepEqual([rope.pulls, rope.group, rope.wait, rope.jerks], [2, 2, 3, 2]);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'rests', 'tallies', 'sheet', 'actors', 'gates']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['pull', 'pull-end', 'rope-hold', 'rope-shake', 'answer', 'catch'];
  const at = C => { const T = C.create(3); Object.assign(T, { x: 27.3, z: -16.1 }); C.step(T, {}, DT); assert.equal(T.near, 'rope'); return T; };
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { for (const e of W.step(S, input, DT)) if (KINDS.includes(e.t)) got.push(e.t); assert.equal(W.audit(S), ''); } return got; };
  const secs = s => Math.round(s * 30);
  const none = { kind: null, part: 0, down: 0, side: 0, let: false };
  // Too few: one pull. The group ends after 2 seconds, and 3 seconds later the rope goes tight: the event "rope-hold". No answer with a thud comes.
  const S = at(W);
  assert.deepEqual([S.rope.reply, S.rope.motion, W.ropeOf(S, rope)], [null, null, none]);
  assert.deepEqual(run(S, { use: true }), ['pull']);
  assert.deepEqual(run(S, {}, secs(2) - 2), []);
  assert.deepEqual(run(S, {}, 3), ['pull-end']);
  assert.deepEqual([S.rope.reply, S.rope.motion], ['few', null]);
  assert.deepEqual(run(S, {}, secs(3) - 4), []);
  let start = [];
  for (let i = 0; i < 6 && !S.rope.motion; i++) start = run(S, {});
  assert.deepEqual(start, ['rope-hold']);
  assert.equal(S.rope.motion.kind, 'hold');
  // The hold: down 0.05 m in 0.2 seconds, tight for 1.5 seconds with a tremble of 0.004 m, and back in 0.3 seconds. 2 seconds together.
  const hold = [];
  let moves = 0;
  while (S.rope.motion && moves < 90) { hold.push(W.ropeOf(S, rope)); run(S, {}); moves++; }
  assert.ok(moves >= 58 && moves <= 61, `the hold lasts 2 seconds: ${moves}`);
  assert.ok(hold.every(m => m.kind === 'hold' && m.side === 0 && m.down >= -1e-9 && m.down <= 0.054 + 1e-9));
  const tight = hold.filter(m => m.part > 0.11 && m.part < 0.84);
  assert.ok(tight.every(m => Math.abs(m.down - 0.05) <= 0.004 + 1e-9) && tight.some(m => m.down > 0.052) && tight.some(m => m.down < 0.048), 'the rope trembles');
  assert.ok(hold[2].down > hold[1].down && hold[hold.length - 1].down < 0.02 && hold[hold.length - 1].let === true && hold[10].let === false);
  assert.deepEqual([W.ropeOf(S, rope), S.rope.motion, S.rope.tube], [none, null, 'none'], 'the rope hangs still, and no tube comes');
  assert.deepEqual(run(S, {}, secs(4)), []);
  // Too many: three pulls and four pulls. 3 seconds after the group ends, the rope swings: the event "rope-shake".
  for (const pulls of [3, 4]) {
    const T = at(W), got = [];
    for (let i = 0; i < pulls; i++) { got.push(...run(T, { use: true })); got.push(...run(T, {}, 6)); }
    for (let i = 0; i < secs(5) + 4 && !T.rope.motion; i++) got.push(...run(T, {}));
    assert.deepEqual(got, [...Array(pulls).fill('pull'), 'pull-end', 'rope-shake'], `${pulls} pulls`);
    // The swing: first to the east, to 0.04 m, then to the west. The second swing has half the size. 1.2 seconds together.
    const swing = [];
    let n = 0;
    while (T.rope.motion && n < 60) { swing.push(W.ropeOf(T, rope)); run(T, {}); n++; }
    assert.ok(n >= 34 && n <= 37, `the swing lasts 1.2 seconds: ${n}`);
    const one = swing.filter(m => m.part < 0.5), two = swing.filter(m => m.part >= 0.5);
    const top = list => Math.max(...list.map(m => m.side)), low = list => Math.min(...list.map(m => m.side));
    assert.ok(top(one) > 0.038 && top(one) <= 0.04 + 1e-9 && low(one) < -0.038, 'the first swing goes 0.04 m to each side');
    assert.ok(top(two) > 0.018 && top(two) <= 0.02 + 1e-9 && low(two) < -0.018, 'the second swing has half the size');
    assert.ok(swing[1].side > 0 && swing.every(m => m.kind === 'shake' && m.down === 0));
    assert.deepEqual([W.ropeOf(T, rope), T.rope.tube], [none, 'none']);
  }
  // Two pulls: the two jerks of the true answer, as before, and then the rope goes tight for the tube. No hold and no swing.
  const A = at(W), ans = [];
  ans.push(...run(A, { use: true }), ...run(A, {}, 6), ...run(A, { use: true }), ...run(A, {}, secs(8)));
  assert.deepEqual(ans, ['pull', 'pull', 'pull-end', 'answer', 'answer', 'catch']);
  assert.deepEqual([A.rope.tube, A.rope.reply, A.rope.motion], ['tight', null, null]);
  // A pull before the 3 seconds end starts a new group, and the answer that was due does not come.
  const B = at(W);
  run(B, { use: true }); run(B, {}, secs(2) + 2);
  assert.equal(B.rope.reply, 'few');
  run(B, {}, secs(1));
  assert.deepEqual(run(B, { use: true }), ['pull']);
  assert.deepEqual([B.rope.reply, B.rope.due, B.rope.n], [null, null, 1]);
  // A pull while the rope holds ends the hold at once, and it is the first pull of a new group: a second pull then gives the true answer.
  run(B, {}, secs(5) + 4);
  assert.equal(B.rope.motion.kind, 'hold');
  run(B, {}, 10);
  assert.ok(W.ropeOf(B, rope).down > 0.04);
  assert.deepEqual(run(B, { use: true }), ['pull']);
  assert.deepEqual([B.rope.motion, W.ropeOf(B, rope), B.rope.n], [null, none, 1]);
  const then = [...run(B, {}, 6), ...run(B, { use: true }), ...run(B, {}, secs(7.5))];
  assert.deepEqual(then, ['pull', 'pull-end', 'answer', 'answer', 'catch']);
  // While the rope is tight for the tube, a haul is not a pull: no hold and no swing come.
  assert.equal(B.rope.tube, 'tight');
  run(B, { use: true });
  assert.deepEqual([run(B, {}, secs(6)), B.rope.reply, B.rope.motion], [[], null, null]);
  // A hold that is in progress ends at once when the rope goes tight for a thing.
  const C2 = at(W);
  Object.assign(C2.rope, { motion: { kind: 'hold', left: 1.5 }, tube: 'coming', catch: 0.05 });
  assert.equal(W.audit(C2), '');
  assert.deepEqual(run(C2, {}, 3), ['catch']);
  assert.deepEqual([C2.rope.tube, C2.rope.motion, W.ropeOf(C2, rope)], ['tight', null, none]);
  // No other rule changes: with groups of two pulls only, the same inputs give the same state as in world 51, apart from the two new values, and the same events.
  const same = T => { const U = JSON.parse(JSON.stringify({ ...T, world: 0 })); delete U.rope.reply; delete U.rope.motion; return JSON.stringify(U); };
  const twos = C => {
    const T = at(C), list = [];
    for (let i = 0; i < 600; i++) list.push(...C.step(T, { use: i === 5 || i === 15 || i === 400 || i === 410 || i === 420 || i === 430 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(twos(W), twos(O));
});

test('world 53: the lantern goes back on its plate, the Listener walks home while the adventurer does not see its eye, sleeps, and wakes at a new take', async () => {
  const W = await import('../worlds/53/core.js'), O = await import('../worlds/52/core.js');
  const actor = W.MAP.actors[0], rest = W.MAP.objects.find(o => o.id === 'lantern-rest'), plate = W.MAP.rests[0], lantern = W.MAP.objects.find(o => o.id === 'lantern'), large = W.MAP.plates[0];
  assert.deepEqual([rest.use, rest.prompt, rest.range, rest.holds, rest.x, rest.z], ['return', 'F: Set the lantern back', 1.5, 'lantern', plate.x, plate.z]);
  assert.deepEqual([actor.home, plate.sinks], [{ near: 0.1, lamp: 0.4, fall: 0.3, lower: 0.2, level: 0.6 }, 2]);
  assert.deepEqual([actor.x, actor.z], [-2.2, -11.5]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== rest.id), O.MAP.objects);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'sheet', 'gates']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['take', 'set', 'return', 'rest-shut', 'sleep', 'wake', 'lock', 'caught', 'over'];
  const all = [];
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { for (const e of W.step(S, input, DT)) { all.push(e); if (KINDS.includes(e.t)) got.push(e.t); } assert.equal(W.audit(S), ''); } return got; };
  const stare = S => { S.yaw = Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)); S.pitch = 0.05; };
  const away = S => { S.yaw = Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z)) + Math.PI; S.pitch = 0; };
  const watch = (S, n) => { const got = []; for (let i = 0; i < n && !S.over; i++) { stare(S); got.push(...run(S, {})); } return got; };
  const { toLantern } = w5(W);
  // The take, with the eye of the Listener on the screen. Before the Listener wakes, the plate has no text for the lantern.
  const S = W.create(3);
  toLantern(S);
  stare(S); run(S, {}); assert.deepEqual(run(S, { use: true }), ['take']);
  watch(S, 30);
  assert.deepEqual([S.listener.awake, S.near], [false, null], 'no text before the Listener is awake');
  assert.deepEqual(watch(S, 40), ['wake']);
  // The adventurer looks away for a moment: the Listener walks. Then the adventurer looks at it again.
  away(S); run(S, {}, 4);
  const far = Math.hypot(S.listener.x - actor.x, S.listener.z - actor.z);
  assert.ok(far > 0.4, `the Listener walked ${far.toFixed(2)} m`);
  watch(S, 3);
  // Within 1.5 m of the plate, with the lantern in the hand: the text shows. F sets the lantern back, with the event of the shelf.
  assert.deepEqual([S.near, W.promptOf(S, rest), W.restOf(S, plate).open], ['lantern-rest', 'F: Set the lantern back', true]);
  stare(S);
  assert.deepEqual(run(S, { use: true }), ['set', 'return']);
  assert.deepEqual([S.carried, S.listener.home, S.back, S.placed, S.lamp.lit], [[], true, 0, {}, true]);
  assert.deepEqual(W.placeOf(S, lantern), { x: lantern.x, y: lantern.y, z: lantern.z });
  // The Listener does not hunt from that moment. Its lamp has 40 % of its strength, pale blue. While the adventurer sees its eye, it stands.
  assert.deepEqual([W.lampOf(S).state, W.lampOf(S).level], ['home', 0.4]);
  const stood = [S.listener.x, S.listener.z];
  // The plate sinks in 2 seconds, and the lid closes from full to shut. Then one event comes. The lantern has no text while the Listener is on its way.
  const r0 = W.restOf(S, plate);
  assert.ok(r0.closing && r0.open === false && r0.lift > 0.95 && r0.up > 0.019);
  assert.deepEqual(watch(S, 29), []);
  const r1 = W.restOf(S, plate);
  assert.ok(Math.abs(r1.lift - 0.5) < 0.02 && Math.abs(r1.up - 0.01) < 0.001 && r1.closing);
  assert.deepEqual(watch(S, 31), ['rest-shut']);
  assert.deepEqual([W.restOf(S, plate), S.back], [{ lift: 0, open: false, up: 0, closing: false }, 2]);
  assert.deepEqual([[S.listener.x, S.listener.z], S.near], [stood, null]);
  // The adventurer looks away: the Listener walks home, with steps, and it sleeps at its first place, with its face to the south.
  let home = [];
  for (let i = 0; i < 60 && !home.includes('sleep'); i++) { away(S); home.push(...run(S, {})); }
  assert.deepEqual(home, ['sleep']);
  assert.deepEqual(S.listener, { x: actor.x, z: actor.z, yaw: actor.yaw, since: null, awake: false, lit: 0, seen: false, walk: 0, locked: false, home: false });
  assert.deepEqual([W.lampOf(S).state, S.over, W.plateEyeOf(S, large).lift], ['off', null, 0]);
  // After it sleeps, the lantern has its text again. A take wakes it as before: the plate rises, and after 2 seconds the eye opens.
  run(S, {});
  assert.deepEqual([S.near, W.promptOf(S, lantern)], ['lantern', 'F: Take the lantern']);
  stare(S);
  assert.deepEqual(run(S, { use: true }), ['take']);
  assert.ok(S.back === null && S.listener.since >= 0 && S.listener.since <= DT + 1e-9 && S.listener.awake === false, 'the time of the waking starts again');
  watch(S, 30);
  assert.ok(Math.abs(W.restOf(S, plate).lift - 0.5) < 0.03 && !W.restOf(S, plate).closing);
  assert.deepEqual(watch(S, 32), ['wake']);
  assert.deepEqual([W.restOf(S, plate).open, W.lampOf(S).state], [true, 'awake']);
  // The same again, with an unlit lantern: the lantern stands unlit on its plate.
  watch(S, 10);
  S.lamp.lit = false;
  stare(S); run(S, {});
  assert.deepEqual(run(S, { use: true }), ['set', 'return']);
  assert.deepEqual([S.lamp.lit, W.audit(S)], [false, '']);
  for (let i = 0; i < 70; i++) { away(S); run(S, {}); }
  assert.equal(S.listener.awake, false);
  // The lantern has one circle on the field sheet, also after two takes and two returns.
  assert.deepEqual(S.used, ['lantern']);
  // The adventurer in its way: it waits, and it does not end the run. When the adventurer steps aside, it goes home.
  const homing = (lx, lz, x, z) => {
    const T = W.create(8);
    Object.assign(T, { x, z });
    T.flags.took = true; T.flags.returned = true; T.back = 2;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: lx, z: lz, home: true });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind };
    assert.equal(W.audit(T), '');
    return T;
  };
  const B = homing(1, -9, -1.6, -11);
  for (let i = 0; i < 90; i++) { away(B); run(B, {}); }
  assert.deepEqual([B.listener.awake, B.listener.home, B.over], [true, true, null]);
  assert.ok(Math.hypot(B.listener.x - B.x, B.listener.z - B.z) >= 0.6 - 1e-9 && Math.hypot(B.listener.x - B.x, B.listener.z - B.z) < 1.2, 'it waits near the adventurer');
  Object.assign(B, { x: 2, z: -8 });
  let slept = [];
  for (let i = 0; i < 60 && !slept.includes('sleep'); i++) { away(B); slept.push(...run(B, {})); }
  assert.deepEqual(slept, ['sleep']);
  // From the first room, over the large plate: the plate does not lock it, its eye stays shut, and it goes home through the dark passage.
  const P = homing(large.x, large.z, 3, 2);
  let trip = [];
  for (let i = 0; i < 200 && !trip.includes('sleep'); i++) { away(P); assert.equal(W.plateEyeOf(P, large).lift, 0); trip.push(...run(P, {})); }
  assert.deepEqual([trip, P.plate.locked, P.gates['slab-east']], [['sleep'], false, null]);
  // While the large plate holds the Listener, the small plate has no text.
  const held = atGalleryDoor(W, 'hand');
  Object.assign(held, { x: 0, z: -10.9 });
  run(held, {});
  assert.notEqual(held.near, 'lantern-rest');
  // A run with no return is the same as in world 52: the same inputs give the same state, apart from the new value, and the same events.
  const same = T => { const U = { ...T, world: 0 }; delete U.back; return JSON.stringify(U); };
  const chase = C => {
    const T = C.create(41), list = [];
    Object.assign(T, { x: 0, z: -8 });
    T.carried = ['lantern']; T.flags.took = true;
    Object.assign(T.listener, { since: 2, awake: true, lit: 0.25 });
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    for (let i = 0; i < 400 && !T.over; i++) list.push(...C.step(T, { f: 1, turn: Math.sin(i / 20) }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(chase(W), chase(O));
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), list = [];
    for (let i = 0; i < 900; i++) list.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(tour(W), tour(O));
});

test('world 54: before the lowering, the strip of the glass has her coal: a haze, the end of the bedroll, the lit dish and her sign in coal', async () => {
  const W = await import('../worlds/54/core.js'), O = await import('../worlds/53/core.js');
  const glass = W.MAP.objects.find(o => o.id === 'glass'), K = glass.coal, old = O.MAP.objects.find(o => o.id === 'glass');
  assert.deepEqual(K, { color: '#2fae90', dish: [40, 14], lump: 20, glow: 180, part: 0.5, patch: [260, 90], roll: 0.25, shift: 0.2, eye: 70, strokes: 2, long: 26, apart: 13, sign: 0.6, haze: 0.06, quarter: 0.25 });
  assert.deepEqual({ ...glass, coal: undefined }, { ...old, coal: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'sheet', 'gates', 'actors', 'rests']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // Her sign in coal is the later chalk sign: an eye of the same size, and the same number of strokes. The lump fits in the dish, and the glow is wider than the two.
  assert.deepEqual([K.eye, K.strokes], [glass.right.eye, glass.right.strokes]);
  assert.ok(K.lump < K.dish[0] && K.dish[0] < K.glow && K.glow < K.patch[0] && K.patch[1] < K.patch[0]);
  // The places on the strip, in points of the picture of 512 points, as the view computes them. The dish is 0.2 picture widths left of the later place of the lantern.
  const N = glass.size, c = N / 2, lantern = c + N + 10, dish = lantern - K.shift * N, roll = c + N - glass.right.bedroll / 2 - 10, sign = c + N - 6;
  assert.deepEqual([N, +(lantern - dish).toFixed(1), +dish.toFixed(1)], [512, 102.4, 675.6]);
  // The rolled end of the bedroll is within the glow of the lump. The sign and the dish are in the right picture of the strip, and the haze is in the middle picture.
  assert.ok(Math.hypot(roll - dish, (c - 2 + 13) - (c + 98 - K.dish[1] - K.lump * 0.25)) < K.glow / 2, 'the glow reaches the end of the bedroll');
  assert.ok(dish > N && sign > N && dish - K.patch[0] / 2 > N && N * (1 - K.quarter) === 384);
  // With a pan to the right end, the dish and the sign are in the round picture: within 256 points of its middle.
  for (const x of [dish, sign, roll]) assert.ok(Math.abs(x - N - c) < c - 20, `${x}`);
  // Before the lowered lantern is out of view: the strip has only her coal. No plinth and no sleeper show.
  const S = W.create(3);
  assert.deepEqual([W.glassOf(S), W.stripOf(S, glass)], [1, ['haze', 'bedroll-end', 'dish-lit', 'coal-sign']]);
  const G = atGalleryDoor(W, 'hand');
  assert.deepEqual(W.stripOf(G, glass), ['haze', 'bedroll-end', 'dish-lit', 'coal-sign']);
  // While the lantern goes down, and while it hangs at the foot, the strip still has the coal. From the moment that it is out of view: the lantern strip, with the dull dish.
  const F = afterLowering(W, w5(W));
  assert.deepEqual([W.glassOf(F), W.stripOf(F, glass)], [2, ['plinth-left', 'plinth', 'bedroll', 'dish-dull', 'lantern', 'chalk-sign']]);
  const going = { ...F, lamp: { ...F.lamp, down: { ...F.lamp.down, phase: 'hold' } } };
  assert.deepEqual(W.stripOf(going, glass), ['haze', 'bedroll-end', 'dish-lit', 'coal-sign']);
  assert.ok(!W.stripOf(S, glass).some(n => n.startsWith('plinth')) && !W.stripOf(F, glass).includes('coal-sign') && !W.stripOf(F, glass).includes('dish-lit'));
  // The function changes no value, and the state has no new value: the same inputs give the same state and the same events as in world 53, with a look and a pan.
  const before = JSON.stringify(F);
  W.stripOf(F, glass);
  assert.equal(JSON.stringify(F), before);
  const same = T => JSON.stringify({ ...T, world: 0 });
  const look = C => {
    const T = atGalleryDoor(C, 'hand'), list = [];
    Object.assign(T, { x: 16.2, z: -9.8 });
    for (let i = 0; i < 300; i++) list.push(...C.step(T, { use: i === 3 || i === 200, pan: i > 10 && i < 120 ? 0.02 : 0 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  const a = look(W), b = look(O);
  assert.deepEqual(a, b);
  assert.ok(a[1].includes('"t":"open","id":"glass","picture":1') && a[1].includes('pan-stop'));
});

test('world 55: the sleeping Listener turns its head to the last footstep in its room while the adventurer does not see its eye', async () => {
  const W = await import('../worlds/55/core.js'), O = await import('../worlds/54/core.js');
  const actor = W.MAP.actors[0], H = actor.heed, room = W.MAP.floors.find(f => f.id === 'chamber');
  assert.deepEqual(H, { floor: 'chamber', rate: 60, limit: 100, start: 5, grit: { band: 300, level: 0.15 }, dust: { points: 6, fall: 0.3, fade: 0.6, least: 10 } });
  assert.deepEqual({ ...actor, heed: undefined }, { ...O.MAP.actors[0], heed: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'sheet', 'gates', 'rests']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['head-turn', 'head-stop', 'wake', 'take', 'caught', 'over', 'step'];
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { for (const e of W.step(S, input, DT)) if (KINDS.includes(e.t)) got.push(e); assert.equal(W.audit(S), ''); } return got; };
  const h = w5(W);
  const stare = S => { const e = W.eyeOf(S.listener); S.yaw = Math.atan2(-(e.x - S.x), -(e.z - S.z)); S.pitch = Math.atan2(e.y - 1.6, Math.hypot(e.x - S.x, e.z - S.z)); };
  // The direction of the face of the Listener on the floor plan, from the eye point: a unit vector.
  const facing = S => { const e = W.eyeOf(S.listener), L = S.listener, d = Math.hypot(e.x - L.x, e.z - L.z); return [(e.x - L.x) / d, (e.z - L.z) / d]; };
  const open = () => { const S = W.create(3); S.puzzle = { n: 3, dir: null, held: 0, fired: true, door: W.MAP.puzzle.grind }; return S; };
  // At the start, the head has no turn, and the closed eye looks south.
  const S = open();
  assert.deepEqual([S.listener.head, S.listener.heard, S.listener.turn], [0, null, null]);
  assert.ok(Math.abs(facing(S)[0]) < 1e-9 && facing(S)[1] > 0.999);
  // Steps in the first room and in the dark passage do not count: the head does not turn, also with the back to the chamber.
  Object.assign(S, { x: 0, z: -3.6, yaw: Math.PI });
  h.go(S, 0, -6.8);
  S.yaw = Math.PI;
  assert.deepEqual([run(S, {}, 30), S.listener.head, S.listener.heard], [[], 0, null]);
  // The adventurer walks into the chamber, to a place east of the figure, and looks north at the wall: the eye is not on the screen.
  h.go(S, 0, -8); h.go(S, 0.5, -10.2);
  assert.ok(S.listener.heard && Math.hypot(S.listener.heard.x - S.x, S.listener.heard.z - S.z) < 0.76, 'the last footstep is near the adventurer');
  const heard = { ...S.listener.heard };
  S.yaw = 0; S.pitch = 0;
  const L = S.listener, want = (() => { let a = (Math.atan2(L.x - heard.x, L.z - heard.z) - L.yaw) * 180 / Math.PI; a -= Math.round(a / 360) * 360; return a; })();
  assert.ok(want > 50 && want < 80, `the place is to the left of the figure: ${want.toFixed(1)}`);
  // The turn can have started in the walk, while the adventurer did not see the eye. From now it goes on to the target, at 60 degrees each second.
  const head0 = L.head;
  const t0 = run(S, {}, 1);
  if (L.turn !== null) assert.ok(Math.abs((L.head - head0) - 2) < 1e-6 || Math.abs(want - L.head) < 2, 'the head turns 2 degrees in 1/30 second');
  let turns = [...t0, ...run(S, {}, 80)];
  assert.ok(Math.abs(L.head - want) < 1e-6 && L.turn === null, `the head is at the target: ${L.head}`);
  assert.ok(turns.every(e => e.t === 'head-turn' || e.t === 'head-stop'));
  assert.ok(turns.filter(e => e.t === 'head-stop').every(e => e.dust === false), 'no dust when the head comes to its target');
  // The face now points at the place of the footstep. The body did not turn, and the figure did not move.
  const to = [heard.x - L.x, heard.z - L.z], d = Math.hypot(...to), f = facing(S);
  assert.ok(Math.abs(f[0] - to[0] / d) < 1e-6 && Math.abs(f[1] - to[1] / d) < 1e-6);
  assert.deepEqual([L.x, L.z, L.yaw, L.awake, L.since, S.over], [actor.x, actor.z, actor.yaw, false, null, null]);
  assert.equal(W.lampOf(S).state, 'off');
  // A look with no new footstep gives no new turn: the target is less than 5 degrees from the head.
  assert.deepEqual(run(S, {}, 30), []);
  // A new footstep, at the south wall of the chamber, west of the passage: the head turns back, with one event that has the pan of a step.
  // The adventurer is east of the figure and looks north, so the figure is at the left: the pan is negative.
  L.heard = { x: -2, z: -7.8 };
  const start = run(S, {});
  assert.deepEqual(start.map(e => e.t), ['head-turn']);
  assert.ok(start[0].pan < -0.5 && start[0].pan >= -0.85, `the grit is at the left: ${start[0].pan}`);
  run(S, {}, 6);
  assert.ok(L.turn !== null && Math.abs(L.turn - 14) < 1e-6, 'the head turned 14 degrees in 7 moments');
  const before = L.head;
  // The adventurer looks at the eye: the head stands still at once, and it stays so while the look holds. The turn had more than 10 degrees: dust falls.
  stare(S);
  assert.ok(W.sees(S, W.eyeOf(L), 16 / 9), 'the eye is on the screen');
  assert.deepEqual(run(S, {}), [{ t: 'head-stop', id: 'listener', dust: true }]);
  assert.deepEqual([L.head, L.turn], [before, null]);
  for (let i = 0; i < 20; i++) { stare(S); assert.deepEqual(run(S, {}), []); }
  assert.equal(L.head, before);
  // The adventurer looks away: the head follows again, to the same target.
  S.yaw = 0; S.pitch = 0;
  assert.deepEqual(run(S, {}).map(e => e.t), ['head-turn']);
  // A turn of 16 degrees that stops because of the look gives the dust.
  const D = open();
  Object.assign(D, { x: 0.5, z: -10.2, yaw: 0 });
  D.listener.heard = { x: 0.5, z: -10.2 };
  assert.deepEqual(run(D, {}).map(e => e.t), ['head-turn']);
  run(D, {}, 7);
  assert.ok(Math.abs(D.listener.turn - 16) < 1e-6);
  stare(D);
  assert.deepEqual(run(D, {}), [{ t: 'head-stop', id: 'listener', dust: true }]);
  // A turn of 6 degrees that stops because of the look gives no dust.
  const E = open();
  Object.assign(E, { x: 0.5, z: -10.2, yaw: 0 });
  E.listener.heard = { x: 0.5, z: -10.2 };
  run(E, {}, 3);
  stare(E);
  assert.deepEqual(run(E, {}), [{ t: 'head-stop', id: 'listener', dust: false }]);
  // The limit: a footstep behind the figure turns the head to 100 degrees and not more.
  const B = open();
  Object.assign(B, { x: -2.2, z: -12, yaw: Math.PI / 2 });
  B.listener.heard = { x: -2.6, z: -12 };
  Object.assign(B, { x: 2, z: -8, yaw: -Math.PI / 2 });
  run(B, {}, 120);
  assert.equal(Math.abs(B.listener.head), 100);
  // When the adventurer leaves the chamber, the head stops, and it keeps its turn.
  const G = open();
  Object.assign(G, { x: 0.5, z: -10.2, yaw: 0 });
  G.listener.heard = { x: 0.5, z: -10.2 };
  run(G, {}, 5);
  Object.assign(G, { x: 0, z: -6, yaw: Math.PI });
  assert.deepEqual(run(G, {}), [{ t: 'head-stop', id: 'listener', dust: false }]);
  const kept = G.listener.head;
  assert.ok(kept > 9 && run(G, {}, 30).length === 0 && G.listener.head === kept);
  // The take: in the 2 seconds before the waking the head can still turn. At the waking, the head goes to the front of the body in the 0.25 seconds.
  Object.assign(S, { x: 0.3, z: -10.7, yaw: 0, pitch: 0 });
  run(S, {});
  assert.equal(S.near, 'lantern');
  assert.deepEqual(run(S, { use: true }).filter(e => e.t === 'take').length, 1);
  let woke = [];
  for (let i = 0; i < 70 && !woke.some(e => e.t === 'wake'); i++) { stare(S); woke = run(S, {}); }
  assert.ok(L.awake && Math.abs(L.head) > 0 && Math.abs(L.head) <= 100);
  const atWake = Math.abs(L.head);
  for (let i = 0; i < 4; i++) { stare(S); run(S, {}); }
  assert.ok(Math.abs(L.head) < atWake && Math.abs(L.head) > 0, 'the head goes back');
  for (let i = 0; i < 5; i++) { stare(S); run(S, {}); }
  assert.deepEqual([L.head, L.turn, L.lit], [0, null, 0.25]);
  // A sleeping Listener with a turned head cannot end the run: the adventurer stands beside it with the back to it.
  const N = open();
  Object.assign(N, { x: -1.45, z: -11.5, yaw: -Math.PI / 2 });
  N.listener.heard = { x: -1.45, z: -11.5 };
  run(N, {}, 120);
  assert.deepEqual([N.over, N.caught, N.listener.awake], [null, undefined, false]);
  // No rule changes: the same inputs give the same state as in world 54, apart from the three values of the head, and the same events apart from the two new ones.
  const same = T => { const U = JSON.parse(JSON.stringify({ ...T, world: 0 })); delete U.listener.head; delete U.listener.heard; delete U.listener.turn; return JSON.stringify(U); };
  const bare = list => JSON.stringify(list.filter(e => e.t !== 'head-turn' && e.t !== 'head-stop'));
  const visit = C => {
    const T = C.create(3), list = [];
    T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
    Object.assign(T, { x: 0, z: -7.5, yaw: 0 });
    for (let i = 0; i < 500 && !T.over; i++) list.push(...C.step(T, { f: i < 90 ? 1 : Math.sin(i / 30), turn: Math.sin(i / 45) * 0.8, s: Math.cos(i / 70) * 0.5, use: i === 300 }, DT));
    return [same(T), bare(list), list.filter(e => e.t === 'head-turn').length];
  };
  const a = visit(W), b = visit(O);
  assert.deepEqual([a[0], a[1], b[2]], [b[0], b[1], 0]);
  assert.ok(a[2] >= 1, 'the head turned in the visit');
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), list = [];
    for (let i = 0; i < 900; i++) list.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(T), bare(list)];
  };
  assert.deepEqual(tour(W), tour(O));
  assert.ok(room.x0 < actor.x && actor.x < room.x1);
});

test('world 57: the plug answers a knock: one tap for one knock, two taps for two knocks, and a scratch for three or more', async () => {
  const W = await import('../worlds/57/core.js'), O = await import('../worlds/56/core.js');
  const plug = W.MAP.objects.find(o => o.id === 'plug'), stone = W.MAP.solids.find(s => s.id === 'shaft-plug'), gallery = W.MAP.floors.find(f => f.id === 'gallery'), rope = W.MAP.objects.find(o => o.id === 'rope');
  assert.deepEqual([plug.use, plug.prompt, plug.range, plug.within, plug.solid], ['knock', 'F: Knock', 1.5, 'gallery', 'shaft-plug']);
  // The place: the middle of the foot of the plug, at its south face, on the edge of the gallery floor. The bore is in the plug.
  assert.deepEqual([+plug.x.toFixed(6), plug.z, plug.y], [+((stone.x0 + stone.x1) / 2).toFixed(6), stone.z1, 0]);
  assert.ok(stone.z1 === gallery.z0 && stone.bore && stone.face === 'south');
  // The groups are those of the rope: 2 seconds, the right number 2, and an answer after 3 seconds, with 0.5 seconds between two taps.
  assert.deepEqual([plug.group, plug.pulls, plug.wait, plug.apart], [rope.group, rope.pulls, rope.wait, rope.apart]);
  assert.deepEqual([plug.dust, plug.sound], [{ points: 6, out: 0.15, fade: 0.6 }, { knock: { seconds: 0.05, band: 300 }, tail: { tone: 70, fade: 1.2, level: 0.4 }, tap: { level: 0.5 }, scratch: 0.3 }]);
  assert.deepEqual(W.MAP.objects.filter(o => o.id !== 'plug'), O.MAP.objects);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'sheet', 'gates', 'rests', 'actors']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['knock', 'knock-end', 'plug-answer'];
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { for (const e of W.step(S, input, DT)) if (KINDS.includes(e.t)) got.push(e); assert.equal(W.audit(S), ''); } return got; };
  const secs = s => Math.round(s * 30);
  const at = C => { const T = atGalleryDoor(C, 'hand'); Object.assign(T, { x: 15.1, z: -13.2 }); C.step(T, {}, DT); return T; };
  // Within 1.5 m of the foot of the plug, on the gallery floor, the text shows. At 1.7 m it does not show.
  const S = at(W);
  assert.deepEqual([S.near, W.promptOf(S, plug), S.knock], ['plug', 'F: Knock', { n: 0, quiet: 0, due: null, kind: null, taps: 0, next: 0 }]);
  const off = at(W);
  Object.assign(off, { x: 15.1, z: -12.05 });
  W.step(off, {}, DT);
  assert.notEqual(off.near, 'plug');
  // One knock: the group ends after 2 seconds, and 3 seconds later one soft tap comes. Then silence.
  assert.deepEqual(run(S, { use: true }), [{ t: 'knock', id: 'plug', n: 1 }]);
  assert.deepEqual(run(S, {}, secs(2) - 2), []);
  assert.deepEqual(run(S, {}, 3), [{ t: 'knock-end', id: 'plug', n: 1 }]);
  assert.deepEqual([S.knock.kind, S.knock.n], ['one', 0]);
  assert.deepEqual(run(S, {}, secs(3) - 4), []);
  assert.deepEqual(run(S, {}, 5), [{ t: 'plug-answer', id: 'plug', kind: 'one', n: 1, clink: false }]);
  assert.deepEqual([run(S, {}, secs(4)), S.knock], [[], { n: 0, quiet: 0, due: null, kind: null, taps: 0, next: 0 }]);
  // Two knocks: two taps come back, 0.5 seconds apart.
  const two = [...run(S, { use: true }), ...run(S, {}, 8), ...run(S, { use: true })], when = [];
  for (let i = 0; i < secs(7); i++) for (const e of run(S, {})) { two.push(e); if (e.t === 'plug-answer') when.push(i); }
  assert.deepEqual(two.map(e => [e.t, e.n, e.kind]), [['knock', 1, undefined], ['knock', 2, undefined], ['knock-end', 2, undefined], ['plug-answer', 1, 'two'], ['plug-answer', 2, 'two']]);
  assert.ok(two.slice(3).every(e => e.clink === false));
  assert.ok(Math.abs(when[0] - secs(5)) <= 2 && when[1] - when[0] === 15, `the taps come after 5 seconds, 0.5 seconds apart: ${when}`);
  // Three knocks and four knocks: no tap, and one answer of the kind "many": a scratch of coal.
  for (const n of [3, 4]) {
    const got = [];
    for (let i = 0; i < n; i++) { got.push(...run(S, { use: true })); got.push(...run(S, {}, 5)); }
    got.push(...run(S, {}, secs(7)));
    assert.deepEqual(got.filter(e => e.t === 'plug-answer'), [{ t: 'plug-answer', id: 'plug', kind: 'many' }], `${n} knocks`);
    assert.equal(got.filter(e => e.t === 'knock').length, n);
  }
  // A knock before the answer starts a new group, and the answer that was due does not come. A knock between two taps stops the second tap.
  run(S, { use: true }); run(S, {}, secs(3.5));
  assert.equal(S.knock.kind, 'one');
  assert.deepEqual(run(S, { use: true }), [{ t: 'knock', id: 'plug', n: 1 }]);
  assert.deepEqual([S.knock.kind, S.knock.due], [null, null]);
  run(S, {}, 6); run(S, { use: true });
  let first = [];
  for (let i = 0; i < secs(6) && !first.some(e => e.t === 'plug-answer'); i++) first = run(S, {});
  assert.deepEqual(first.filter(e => e.t === 'plug-answer').map(e => e.n), [1]);
  assert.equal(S.knock.taps, 1);
  run(S, {}, 5);
  assert.deepEqual(run(S, { use: true }), [{ t: 'knock', id: 'plug', n: 1 }]);
  assert.deepEqual(run(S, {}, 20), [], 'the second tap does not come');
  run(S, {}, secs(6));
  // After the lowered lantern is out of view, each tap has the clink of brass too.
  const F = afterLowering(W, w5(W));
  Object.assign(F, { x: 15.1, z: -13.2 });
  run(F, {});
  const low = [...run(F, { use: true }), ...run(F, {}, 6), ...run(F, { use: true }), ...run(F, {}, secs(6))];
  assert.deepEqual(low.filter(e => e.t === 'plug-answer'), [{ t: 'plug-answer', id: 'plug', kind: 'two', n: 1, clink: true }, { t: 'plug-answer', id: 'plug', kind: 'two', n: 2, clink: true }]);
  // The plug does not open, and the knock changes no other value: the state is that of a run with no knock, apart from the knocks and the mark of the field sheet.
  assert.ok(W.blocked(15.1, -13.9, 0.1, S));
  assert.deepEqual([S.used.includes('plug'), W.sheetOf(S).marks.filter(m => m.id === 'plug')], [true, [{ id: 'plug', x: 15.1, z: -13.8 }]]);
  const same = T => { const U = { ...T, world: 0 }; delete U.knock; return JSON.stringify(U); };
  const calm = at(W);
  for (let i = 0; i < 300; i++) W.step(calm, {}, DT);
  const loud = at(W);
  for (let i = 0; i < 300; i++) W.step(loud, { use: i === 5 || i === 12 || i === 200 }, DT);
  assert.equal(same({ ...loud, used: [] }), same({ ...calm, used: [] }));
  // A run with no knock is the same as in world 56: the same inputs give the same state, apart from the new value, and the same events.
  const tour = C => {
    const T = atGalleryDoor(C, 'hand'), list = [];
    for (let i = 0; i < 900; i++) list.push(...C.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  const a = tour(W), b = tour(O);
  assert.deepEqual(a, b);
  assert.equal(a[1].includes('"t":"knock"'), false, 'the walk has no knock');
});

test('world 58: the key M opens the field sheet in a run, the world does not stop, and M, F or a step closes it', async () => {
  const W = await import('../worlds/58/core.js'), O = await import('../worlds/57/core.js');
  const K = W.MAP.sheet;
  assert.deepEqual([K.key, K.hint, K.close, K.now, K.line], ['M', 'M: Field sheet', 'M: Close', 4, 2]);
  const old = { ...K }; for (const n of ['key', 'hint', 'close', 'now']) delete old[n];
  assert.deepEqual(old, O.MAP.sheet);
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'gates', 'rests', 'actors', 'objects', 'intro']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  const KINDS = ['sheet-open', 'sheet-close', 'open', 'close', 'listen', 'listen-end', 'caught', 'over'];
  const run = (S, input, n = 1) => { const got = []; for (let i = 0; i < n && !S.over; i++) { for (const e of W.step(S, input, DT)) if (KINDS.includes(e.t)) got.push(e.t); assert.equal(W.audit(S), ''); } return got; };
  // At the start the sheet is closed. M opens it while the adventurer stands.
  const S = W.create(5);
  assert.equal(S.sheet, false);
  run(S, {}, 3);
  assert.deepEqual([run(S, { sheet: true }), S.sheet], [['sheet-open'], true]);
  // The drawing is that of the end screen, from the state of this moment. The floor where the adventurer is has its wall lines in "now", and its name in "where".
  const P = W.sheetOf(S), here = W.MAP.floors.filter(f => S.x >= f.x0 && S.x <= f.x1 && S.z >= f.z0 && S.z <= f.z1).map(f => K.names[f.id] || f.id);
  assert.equal(P.shown, false);
  assert.deepEqual(P.where, [...new Set(here)]);
  assert.ok(P.where.length >= 1 && P.now.length >= 4 && P.now.length <= P.lines.length,`${P.where}: ${P.now.length} of ${P.lines.length} lines`);
  assert.ok(P.now.every(l => P.lines.includes(l)));
  // The world does not stop, and a turn leaves the sheet open: the mouse, Q, E and the arrow keys for a turn.
  const t0 = S.t, yaw0 = S.yaw;
  assert.deepEqual(run(S, { turn: 1, dyaw: 0.01, dpitch: 0.01 }, 20), []);
  assert.deepEqual(run(S, { quarter: 1 }), []);
  assert.deepEqual(run(S, { quarter: -1 }, 20), []);
  assert.ok(S.sheet === true && S.t > t0 + 1.3 && S.yaw !== yaw0);
  // M closes it. A step closes it. M does not open it while the adventurer walks.
  assert.deepEqual([run(S, { sheet: true }), S.sheet], [['sheet-close'], false]);
  assert.deepEqual([run(S, { sheet: true }), S.sheet], [['sheet-open'], true]);
  assert.deepEqual([run(S, { f: 1 }), S.sheet], [['sheet-close'], false]);
  assert.deepEqual([run(S, { f: 1, sheet: true }), run(S, { s: -1, sheet: true }), S.sheet], [[], [], false]);
  // F closes the sheet and does no other thing in that moment. The next F is a use. M does nothing while a panel is open.
  const lectern = W.MAP.objects.find(o => o.id === 'journal');
  const L = W.create(5);
  Object.assign(L, { x: lectern.x, z: lectern.z + 0.9 });
  run(L, {});
  assert.equal(L.near, 'journal');
  assert.deepEqual(run(L, { sheet: true }), ['sheet-open']);
  assert.deepEqual([run(L, { use: true }), L.sheet, L.reading, L.used], [['sheet-close'], false, null, []]);
  assert.deepEqual([run(L, { use: true }), L.reading], [['open'], 'journal']);
  assert.deepEqual([run(L, { sheet: true }), L.sheet, L.reading], [[], false, 'journal']);
  assert.deepEqual([run(L, { use: true }), L.reading], [['close'], null]);
  // M is not a use: it leaves no circle on the sheet. The use of the lectern leaves one.
  assert.deepEqual(L.used, ['journal']);
  // M does nothing while the adventurer listens at a bore.
  const bore = W.MAP.objects.find(o => o.id === 'bore');
  const B = atGalleryDoor(W, 'hand');
  Object.assign(B, { x: bore.x, z: bore.z + 0.8 });
  run(B, {});
  assert.equal(B.near, 'bore');
  run(B, { use: true });
  assert.equal(B.listening, 'bore');
  assert.deepEqual([run(B, { sheet: true }), B.sheet], [[], false]);
  // A catch closes the sheet at once, and M does nothing in the time of the catch.
  const C = faceToFace(W, 3);
  C.yaw = Math.PI;
  assert.deepEqual(run(C, { sheet: true }), ['sheet-open']);
  let got = [];
  for (let i = 0; i < 300 && !C.caught; i++) got = run(C, {});
  assert.ok(C.caught, 'the Listener reaches the adventurer');
  assert.deepEqual([got.filter(e => e.startsWith('sheet')), C.sheet], [['sheet-close'], false]);
  assert.deepEqual([run(C, { sheet: true }).filter(e => e.startsWith('sheet')), C.sheet], [[], false]);
  // The sheet changes no other value: a run with M is the same as a run with no M, apart from the value of the sheet.
  const same = T => { const U = { ...T, world: 0 }; delete U.sheet; return JSON.stringify(U); };
  const calm = W.create(5), open = W.create(5);
  for (let i = 0; i < 300; i++) { W.step(calm, { turn: Math.sin(i / 20) }, DT); W.step(open, { turn: Math.sin(i / 20), sheet: i === 5 || i === 120 || i === 200 }, DT); }
  assert.deepEqual([open.sheet, same(open)], [true, same(calm)]);
  // A run with no M is the same as in world 57: the same inputs give the same state, apart from the new value, and the same events.
  const tour = (Q, T) => {
    const list = [];
    for (let i = 0; i < 900; i++) list.push(...Q.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(tour(W, W.create(5)), tour(O, O.create(5)));
  assert.deepEqual(tour(W, atGalleryDoor(W, 'hand')), tour(O, atGalleryDoor(O, 'hand')));
});

// A state for the bow of the head: the Listener is awake in the first room, "far" metres north of the adventurer, with its face to the adventurer.
function faceToFace(C, far, pitch = 0) {
  const T = C.create(41);
  Object.assign(T, { x: 2, z: 1.5, yaw: 0, pitch });
  T.carried = ['lantern']; T.flags.took = true;
  Object.assign(T.listener, { since: 2, awake: true, lit: 0.25, x: 2, z: 1.5 - far, yaw: Math.PI });
  T.puzzle = { n: 3, dir: null, held: 0, fired: true, door: C.MAP.puzzle.grind };
  // In a real run the head bows while the two come near. So the state has the bow of its distance, in a world that has the bow.
  if (C.bowOf) T.listener.pitch = C.bowOf(T);
  return T;
}

test('world 56: the Listener is awake 0.5 m in front of the adventurer, and a level look sees its eye for 3 seconds: it does not walk', async () => {
  const W = await import('../worlds/56/core.js'), O = await import('../worlds/55/core.js');
  const actor = W.MAP.actors[0];
  assert.deepEqual(actor.bow, { down: 35, up: 0, rate: 120, back: 0.3 });
  const S = faceToFace(W, 0.5);
  assert.equal(W.audit(S), '');
  const at = [S.listener.x, S.listener.z];
  let events = [];
  for (let i = 0; i < 90; i++) { events.push(...W.step(S, {}, DT)); assert.equal(W.audit(S), ''); assert.equal(S.listener.seen, true, `the eye is in view in moment ${i}`); }
  // The head bows to about 31 degrees. The eye is then about 30 degrees above the middle of the level view, and the top of the screen is at 36 degrees.
  assert.ok(Math.abs(S.listener.pitch - Math.atan2(0.3, 0.5) * 180 / Math.PI) < 1e-6 && Math.abs(S.listener.pitch - 31) < 0.1);
  const e = W.eyeOf(S.listener), up = Math.atan2(e.y - 1.6, Math.hypot(e.x - S.x, e.z - S.z)) * 180 / Math.PI;
  assert.ok(up > 28 && up < 33 && up < W.MAP.view.fov / 2, `the eye is ${up.toFixed(1)} degrees above the middle`);
  assert.ok(W.sees(S, e, 16 / 9) && W.inView(S, e, 4 / 3));
  // It does not walk, and no catch comes.
  assert.deepEqual([[S.listener.x, S.listener.z], S.over, S.caught, events.filter(x => ['step', 'caught', 'over'].includes(x.t))], [at, null, undefined, []]);
  // In world 55 the same place and the same look lose the eye above the screen, and the Listener catches the adventurer.
  const P = faceToFace(O, 0.5);
  for (let i = 0; i < 90 && !P.over; i++) O.step(P, {}, DT);
  assert.equal(P.over, 'caught');
  // A real walk: from 3 m, the adventurer walks straight to the Listener with a level look, until the two solids touch. The head bows on the way,
  // the eye stays in view in each moment, and no catch comes.
  const A = faceToFace(W, 3), bows = [];
  for (let i = 0; i < 90; i++) { const ev = W.step(A, { f: 1 }, DT); assert.equal(W.audit(A), ''); assert.equal(A.listener.seen, true, `moment ${i}, at ${Math.hypot(A.x - A.listener.x, A.z - A.listener.z).toFixed(2)} m`); assert.equal(ev.some(x => x.t === 'caught'), false); bows.push(A.listener.pitch); }
  const gap = Math.hypot(A.x - A.listener.x, A.z - A.listener.z);
  assert.ok(gap < 0.62 && gap >= 0.5 - 1e-9, `the adventurer is at the figure: ${gap.toFixed(3)} m`);
  assert.ok(bows[0] < 7 && bows[bows.length - 1] > 26 && bows.every((v, i) => i === 0 || v >= bows[i - 1] - 1e-9), 'the head bows more and more');
  assert.equal(A.over, null);
});

test('world 56: the same place with a look 40 degrees down loses the eye, and the Listener walks', async () => {
  const W = await import('../worlds/56/core.js');
  const S = faceToFace(W, 0.5, -40 * Math.PI / 180);
  const events = [];
  for (let i = 0; i < 90 && !S.over; i++) { events.push(...W.step(S, {}, DT)); assert.equal(W.audit(S), ''); }
  assert.equal(events.some(x => x.t === 'caught'), true, 'the Listener is within its reach and not seen: the catch starts');
  assert.equal(S.over, 'caught');
  // From 2 m, with the same look down, it walks first: its place changes, and then it reaches the adventurer.
  const F = faceToFace(W, 2, -40 * Math.PI / 180), start = F.listener.z;
  W.step(F, {}, DT); W.step(F, {}, DT);
  assert.ok(F.listener.z > start + 0.1 && F.listener.seen === false, 'it walks to the adventurer');
});

test('world 56: the bow of the head follows the distance, the eye point and the lamp are on the line of the face, and the other states keep their rules', async () => {
  const W = await import('../worlds/56/core.js'), O = await import('../worlds/55/core.js');
  const actor = W.MAP.actors[0], K = actor.lamp;
  assert.deepEqual({ ...actor, bow: undefined }, { ...O.MAP.actors[0], bow: undefined });
  for (const n of ['floors', 'solids', 'texts', 'props', 'zones', 'shafts', 'lights', 'objects', 'puzzle', 'pits', 'footsteps', 'dying', 'draught', 'plates', 'tallies', 'sheet', 'gates', 'rests']) assert.deepEqual(W.MAP[n], O.MAP[n]);
  // The numbers of the text: about 6 degrees at 3 m, 17 degrees at 1 m, and 31 degrees at 0.5 m. The limit is 35 degrees down and 0 degrees up.
  const bow = far => +W.bowOf(faceToFace(W, far)).toFixed(1);
  assert.deepEqual([3, 1, 0.5, 0.35].map(bow), [5.7, 16.7, 31, 35]);
  const pit = faceToFace(W, 3);
  assert.ok(W.bowOf({ ...pit, x: 7.6, z: -8.5, listener: { ...pit.listener, x: 7.6, z: -7.2 } }) >= 0, 'the bow is never up');
  // With no bow, the eye point is that of world 55. With a bow, it is on the head ball: 0.2 m from the centre of the head, along the face.
  const L = { x: 1, z: 2, yaw: 0.7, head: 0, pitch: 0 };
  assert.deepEqual(W.eyeOf(L), O.eyeOf(L));
  const B = { ...L, pitch: 30 }, e = W.eyeOf(B), f = W.faceOf(B);
  assert.ok(Math.abs(Math.hypot(e.x - 1, e.y - 1.9, e.z - 2) - 0.2) < 1e-9 && Math.abs(Math.hypot(...f) - 1) < 1e-9);
  assert.ok(Math.abs(e.y - (1.9 - 0.2 * Math.sin(Math.PI / 6))) < 1e-9 && Math.abs(f[1] + 0.5) < 1e-9);
  // The lamp is 0.15 m in front of the eye, on the same line: lower than the eye when the head bows.
  const S = faceToFace(W, 1);
  for (let i = 0; i < 20; i++) W.step(S, {}, DT);
  const eye = W.eyeOf(S.listener), lamp = W.lampOf(S), face = W.faceOf(S.listener);
  assert.ok(Math.abs(Math.hypot(lamp.x - eye.x, lamp.y - eye.y, lamp.z - eye.z) - K.front) < 1e-9 && lamp.y < eye.y && lamp.state === 'awake');
  for (const [n, k] of [[0, 'x'], [1, 'y'], [2, 'z']]) assert.ok(Math.abs((lamp[k] - eye[k]) - face[n] * K.front) < 1e-9);
  // The bow follows its target at 120 degrees each second, also while the adventurer sees the eye: 4 degrees in 1/30 second.
  const R = faceToFace(W, 3);
  for (let i = 0; i < 10; i++) W.step(R, {}, DT);
  const far = R.listener.pitch;
  assert.ok(Math.abs(far - 5.7) < 0.1 && R.listener.seen === true);
  R.listener.z = R.z - 0.6;
  W.step(R, {}, DT);
  assert.ok(Math.abs(R.listener.pitch - far - 4) < 1e-6 && R.listener.seen === true);
  // At the waking, the bow goes from 0 to its target in the 0.25 seconds in which the Listener does not hunt.
  const N = faceToFace(W, 1);
  Object.assign(N.listener, { lit: 0, pitch: 0 });
  const grow = [];
  for (let i = 0; i < 8; i++) { W.step(N, {}, DT); grow.push(N.listener.pitch); }
  assert.ok(grow.every((v, i) => i === 0 || v >= grow[i - 1]) && grow[3] > 5 && grow[3] < 12 && Math.abs(grow[7] - 16.7) < 0.1, `${grow.map(v => v.toFixed(1))}`);
  // A Listener that the plate holds keeps its bow. A sleeping Listener has no bow, and the head turn of world 55 is as before.
  const held = atGalleryDoor(W, 'hand');
  held.listener.pitch = 12;
  for (let i = 0; i < 30; i++) W.step(held, { f: 1 }, DT);
  assert.deepEqual([held.listener.pitch, W.audit(held)], [12, '']);
  const asleep = W.create(3);
  assert.deepEqual([asleep.listener.pitch, W.eyeOf(asleep.listener).y], [0, 1.9]);
  // On its way home the head bows too, and at home the bow is 0 again.
  const H = faceToFace(W, 1);
  Object.assign(H, { x: 0.3, z: -10.6, yaw: 0 });
  Object.assign(H.listener, { x: -1, z: -10, pitch: 10, home: true });
  H.carried = []; H.flags.returned = true; H.back = 2;
  assert.equal(W.audit(H), '');
  W.step(H, {}, DT);
  assert.ok(H.listener.pitch > 10, 'the bow follows on the way home');
  for (let i = 0; i < 60 && H.listener.awake; i++) W.step(H, {}, DT);
  assert.deepEqual([H.listener.awake, H.listener.pitch], [false, 0]);
  // At the catch, the view turns to the true place of the eye, on the bowed head.
  const C2 = faceToFace(W, 0.7, -1.2);
  for (let i = 0; i < 20 && !C2.caught; i++) W.step(C2, {}, DT);
  assert.ok(C2.caught);
  for (let i = 0; i < 12; i++) W.step(C2, {}, DT);
  const ce = W.eyeOf(C2.listener);
  assert.ok(Math.abs(C2.pitch - Math.atan2(ce.y - 1.6, Math.hypot(ce.x - C2.x, ce.z - C2.z))) < 1e-9 && ce.y < 1.9);
  // A run in which the Listener is not awake and free gives the same state as in world 55, apart from the new value, and the same events.
  const same = T => { const U = JSON.parse(JSON.stringify({ ...T, world: 0 })); delete U.listener.pitch; return JSON.stringify(U); };
  const tour = M => {
    const T = atGalleryDoor(M, 'hand'), list = [];
    for (let i = 0; i < 900; i++) list.push(...M.step(T, { f: Math.sin(i / 40), s: Math.cos(i / 31) * 0.5, turn: Math.sin(i / 25), use: i % 60 === 0, quarter: i % 70 === 0 ? -1 : 0 }, DT));
    return [same(T), JSON.stringify(list)];
  };
  assert.deepEqual(tour(W), tour(O));
});
