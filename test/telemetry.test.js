import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../server/config.js';
import { FORMAT, PART_CHARS, Recorder, encodeColumn, decodeColumn, encodePart, decodePart, checkPart, joinParts } from '../public/telemetry.js';
import { replay, format } from '../tools/replay.js';

const worlds = fs.readdirSync(path.join(ROOT, 'worlds')).filter(n => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b);
const newest = worlds[worlds.length - 1];

// The frame clock of a browser: a frame each 1/60 s with a small jitter, times in steps of 0.1 ms, and some slow frames.
// The dt is computed as the view computes it: Math.min(0.05, (now - last) / 1000).
function clock(seed = 7) {
  let s = seed, now = 123456.7, last = now, n = 0;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296; };
  return () => { n++; now = Math.round((now + 16.667 + (r() - 0.5) * 2 + (n % 400 === 0 ? 60 : 0)) * 10) / 10; const dt = Math.min(0.05, (now - last) / 1000); last = now; return dt; };
}

// A player that gives inputs only. It reads the state to decide, as a person reads the screen, but the record holds only the inputs.
function player(C, S, rec, dtOf) {
  const aspect = 1.7777777777777777;
  const one = (inp = {}) => {
    if (S.over) return [];
    const input = { f: 0, s: 0, turn: 0, dyaw: 0, dpitch: 0, run: false, use: false, aspect, ...inp };
    const dt = dtOf();
    const ev = C.step(S, input, dt);
    rec.step(input, dt, ev);
    return ev;
  };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // A mouse movement: two mouse events in one frame, as in the view, where dyaw -= movementX * 0.0023 for each event.
  const mouseTo = yaw => {
    const k = Math.max(-40, Math.min(40, Math.round(wrap(yaw - S.yaw) / 0.0023))), m1 = Math.trunc(k / 2);
    let dyaw = 0;
    for (const m of [m1, k - m1]) dyaw -= -m * 0.0023;
    return dyaw;
  };
  const idle = (n, inp = {}) => { for (let i = 0; i < n && !S.over; i++) one(inp); };
  // Turns with the mouse to a compass heading (degrees), then holds the look.
  const face = deg => { const yaw = wrap(-deg * Math.PI / 180); for (let i = 0; i < 200 && Math.abs(wrap(yaw - S.yaw)) > 0.004 && !S.over; i++) one({ dyaw: mouseTo(yaw), dpitch: i % 5 === 0 ? 0.0023 * (i % 2 ? 1 : -1) : 0 }); };
  // Walks to a point. "look" gives the yaw for each step; without it, the look stays.
  const go = (x, z, look, run) => {
    for (let i = 0; i < 2000 && !S.over; i++) {
      const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
      if (d < 0.08) break;
      const yaw = look ? look() : S.yaw;
      const dyaw = look ? Math.max(-1, Math.min(1, wrap(yaw - S.yaw))) : 0;
      const y = S.yaw + dyaw, sin = Math.sin(y), cos = Math.cos(y), k = Math.min(1, d / 0.1);
      one({ f: Math.round((-sin * dx - cos * dz) / d * k * 1e6) / 1e6, s: Math.round((cos * dx - sin * dz) / d * k * 1e6) / 1e6, run: !!run, dyaw });
    }
  };
  const use = () => one({ use: true });
  return { one, idle, face, go, use };
}

test('a column and a part give back the same values', () => {
  const values = [0, 0, 0, 1, 1, -1, 0.1 + 0.2, 0.016700000000000273, true, false, false, null, 'x', 1e-300, -0, 5e-324];
  const col = encodeColumn(values);
  assert.deepEqual(col.slice(0, 3), [[0, 3], [1, 2], -1]);
  const back = decodeColumn(JSON.parse(JSON.stringify(col)), values.length);
  assert.deepEqual(back, values.map(v => (Object.is(v, -0) ? 0 : v)));
  assert.ok(back.every((v, i) => typeof v !== 'number' || v === values[i]), 'each double is exact');
  assert.throws(() => decodeColumn(col, values.length + 1));
  assert.throws(() => decodeColumn([[1, 1]], 1));
  assert.throws(() => decodeColumn([{}], 1));
  // A browser gives few different dt values. Such a column is a dictionary with one character for each step.
  const real = [0.01659999999999991, 0.01669999999999982, 0.016700000000000274];
  const dts = Array.from({ length: 300 }, (_, i) => real[(i * 7 + (i >> 3)) % 3]);
  const dict = encodeColumn(dts);
  assert.deepEqual(dict.values, [real[0], real[1], real[2]]);
  assert.equal(dict.index.length, 300);
  assert.deepEqual(decodeColumn(JSON.parse(JSON.stringify(dict)), 300), dts);
  const many = Array.from({ length: 300 }, (_, i) => i * 0.001);
  assert.ok(Array.isArray(encodeColumn(many)), 'more than 64 different values give a list');
  assert.deepEqual(decodeColumn(encodeColumn(many), 300), many);
  for (const bad of [{ values: [1], index: '01' }, { values: [1], index: '0' }, { values: [{}], index: '00' }, { values: [1], index: '00', x: 1 }])
    assert.throws(() => decodeColumn(bad, 2), JSON.stringify(bad));

  const steps = [
    { input: { f: 1, dyaw: 0.0023, use: false }, dt: 0.0167, events: [] },
    { input: { f: 1, dyaw: -0.0046000000000000004, use: true, aspect: 1.5 }, dt: 0.05, events: [{ t: 'near', id: 'journal' }, { t: 'open', id: 'journal' }] },
  ];
  const p = encodePart(10, steps);
  assert.equal(p.v, FORMAT);
  assert.equal(checkPart(p), '');
  const d = decodePart(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(d.inputs, [{ f: 1, dyaw: 0.0023, use: false }, { f: 1, dyaw: -0.0046000000000000004, use: true, aspect: 1.5 }]);
  assert.deepEqual(d.dt, [0.0167, 0.05]);
  assert.deepEqual(d.events, [[11, { t: 'near', id: 'journal' }], [11, { t: 'open', id: 'journal' }]]);
  // A part that is not valid gives a text.
  for (const bad of [null, [], { ...p, v: 2 }, { ...p, steps: 3 }, { ...p, first: -1 }, { ...p, ev: [[9, { t: 'x' }]] }, { ...p, ev: [[10, {}]] }, { ...p, in: { 'a-b': [[0, 2]] } }, { ...p, dt: [[NaN, 2]] }])
    assert.notEqual(checkPart(bad), '', JSON.stringify(bad));
  // The parts must follow each other with no gap.
  assert.throws(() => joinParts([encodePart(0, steps), encodePart(3, steps)]), /starts at the step 3/);
});

test('the recorder copies the values, cuts parts below the limit, and closes the record', () => {
  const empty = new Recorder();
  assert.deepEqual(empty.cut(true), [], 'a run with no step has no record');
  const rec = new Recorder(2000);
  const input = { f: 1, s: NaN, turn: Infinity, run: 'yes', use: false, junk: { a: 1 }, dyaw: 0 };
  rec.step(input, 0.0167, [{ t: 'near', id: 'journal' }, null]);
  input.f = -1; // a later change to the object has no effect
  for (let i = 0; i < 400; i++) rec.step({ f: 0, dyaw: i * 1e-7 + 0.001 }, 0.0167 + i * 1e-9, []);
  const parts = rec.cut(false);
  assert.ok(parts.length > 2);
  assert.deepEqual(parts.map(p => p.seq), parts.map((_, i) => i));
  assert.ok(parts.every(p => JSON.stringify(p.part).length <= 2000 && !p.final));
  rec.step({ f: 1, use: true }, 0.02, [{ t: 'over', reason: 'exit' }]);
  const last = rec.cut(true);
  assert.equal(last.length, 1);
  assert.equal(last[0].final, true);
  assert.equal(last[0].seq, parts.length);
  rec.step({ f: 1 }, 0.02, []);
  assert.deepEqual(rec.cut(true), [], 'a closed record takes no more steps');
  const all = joinParts([...parts, ...last].map(p => JSON.parse(JSON.stringify(p.part))));
  assert.equal(all.steps, 402);
  assert.deepEqual(all.inputs[0], { f: 1, run: 'yes', use: false, dyaw: 0 });
  assert.equal(all.dt[400], 0.0167 + 399 * 1e-9);
  assert.deepEqual(all.events, [[0, { t: 'near', id: 'journal' }], [401, { t: 'over', reason: 'exit' }]]);
  // A final cut with no new step gives one empty part that closes the record.
  const r2 = new Recorder();
  r2.step({}, 0.1, []);
  r2.cut(false);
  const fin = r2.cut(true);
  assert.deepEqual(fin.map(p => [p.seq, p.final, p.part.steps, p.part.first]), [[1, true, 0, 1]]);
});

test(`a recorded run of the newest world (${newest}) plays again to the identical state`, async () => {
  const C = await import(`../worlds/${newest}/core.js`);
  const S = C.create(424242), rec = new Recorder(1500);
  const P = player(C, S, rec, clock());
  P.idle(30);
  P.go(0, 0.7, null, true);
  for (const d of [90, 270, 0, 200]) { P.face(d); P.idle(20); }
  P.use(); P.idle(60); P.use();
  P.go(S.x + 1, S.z);
  P.idle(220);
  P.go(C.MAP.spawn.x, C.MAP.spawn.z);
  const exit = C.MAP.zones.find(z => z.ends === 'exit');
  P.go((exit.x0 + exit.x1) / 2, (exit.z0 + exit.z1) / 2);
  P.idle(5); P.use();
  assert.equal(S.over, 'exit');
  const parts = rec.cut(true).map(p => JSON.parse(JSON.stringify(p)));
  assert.ok(parts.length > 3 && parts.at(-1).final);
  const record = joinParts(parts.map(p => p.part));
  const run = { id: 1, user: 'tester', number: 1, world: newest, seed: 424242, status: 'over', reason: S.over, summary: { seconds: +S.t.toFixed(2), metres: +S.dist.toFixed(2) }, createdAt: 0, endedAt: 60000 };
  const { report, S: R } = replay(C, record, 424242, { run, record: { format: 1, version: C.VERSION, state: 'complete', parts: parts.length, steps: record.steps, bytes: 0 } });
  assert.equal(JSON.stringify(R), JSON.stringify(S));
  assert.equal(report.agree, true, report.problems.join(' '));
  assert.equal(report.end.ending.reason, 'exit');
  assert.ok(report.uses.count >= 3 && report.uses.totals.read >= 1, JSON.stringify(report.uses));
  assert.ok(report.stops.some(s => s.seconds >= 3), 'the long wait is a stop');
  assert.ok(report.areas.some(a => a.id === 'room'));
  assert.match(format(report), /RESULT: the replay agrees/);
  // A changed input makes the replay disagree, and the report says so.
  const bad = joinParts(parts.map(p => p.part));
  bad.inputs[40] = { ...bad.inputs[40], f: -1, s: 1 };
  const { report: no } = replay(C, bad, 424242, { run });
  assert.equal(no.agree, false);
  assert.match(format(no), /THE REPLAY DOES NOT AGREE/);
});

test('world 8: a recorded run with the lantern and the Listener plays again to the identical state', async () => {
  const C = await import('../worlds/8/core.js');
  const L = C.MAP.actors[0];
  const S = C.create(99), rec = new Recorder();
  const P = player(C, S, rec, clock(3));
  // The three sightings at the lectern open the north wall.
  P.go(0, 0.6);
  for (const d of [90, 270, 0]) { P.face(d); P.idle(Math.ceil(1.6 * 60)); }
  P.idle(200);
  for (const [x, z] of [[1.5, 1], [1.5, -2], [0, -2.6], [0, -8], [0, -10.6]]) P.go(x, z, null, true);
  // The take along the sign: the look to the Listener, then E. The way out with the look on the Listener.
  const stare = () => Math.atan2(-(S.listener.x - S.x), -(S.listener.z - S.z));
  P.face(C.heading(stare()));
  assert.equal(S.near, 'lantern');
  P.use();
  P.idle(150);
  for (const [x, z] of [[0, -8], [0, -2.6], [1.5, -2], [1.5, 1], [0, 2.5], [0, 6]]) P.go(x, z, stare);
  P.use();
  assert.equal(S.over, 'exit');
  const parts = rec.cut(true).map(p => JSON.parse(JSON.stringify(p.part)));
  const record = joinParts(parts);
  const { report, S: R } = replay(C, record, 99, {});
  assert.equal(JSON.stringify(R), JSON.stringify(S));
  assert.equal(report.agree, true, report.problems.join(' '));
  const Ls = report.listener;
  assert.ok(Ls.tookAt > 0 && Math.abs(Ls.wokeAt - Ls.tookAt - L.wake) < 0.06, JSON.stringify(Ls));
  assert.ok(Ls.lookedShare >= 90, `looked at it ${Ls.lookedShare} % of the time`);
  assert.equal(Ls.caught, false);
  assert.deepEqual(report.timeline.filter(e => ['eye', 'door', 'take', 'wake', 'over'].includes(e.type)).map(e => e.type), ['eye', 'eye', 'eye', 'door', 'take', 'wake', 'over']);
  assert.ok(report.areas.find(a => a.id === 'chamber').seconds > 1);
  // The size of the record, in characters for each minute of play.
  const chars = parts.reduce((n, p) => n + JSON.stringify(p).length, 0);
  assert.ok(chars / (S.t / 60) < 200000, `${chars} characters for ${S.t.toFixed(1)} s`);
  assert.ok(JSON.stringify(parts[0]).length <= PART_CHARS);
});
