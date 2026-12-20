#!/usr/bin/env node
// Plays the input record of a run again in Node, and prints an analysis for a person or an advisor. Usage:
//   node tools/replay.js <run id>            the analysis of one run, as text
//   node tools/replay.js <run id> --json     the same analysis, as JSON
//   node tools/replay.js --list [count]      the newest runs (default 30), with a flag for a record
// The tool gets the run and its record from the server on HTTP, with an API key of an administrator in the environment variable A3D_API_KEY.
// It never prints the key, and it does not read the data directory. A3D_URL gives the address (default http://127.0.0.1:8800).
// It loads worlds/<n>/core.js of the world of the run, and calls create(seed) and step(S, input, dt) for each step of the record.
// The exit code is 0 when the replay agrees with the record and with the report of the browser, 2 when it does not agree, and 1 for an error.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { joinParts } from '../public/telemetry.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// A stop is a time of this length or more with no movement.
export const STOP_SECONDS = 3;

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// The compass heading of a yaw, in degrees: north is 0, east is 90. A larger yaw turns left. This is the same as heading() in the worlds.
const headingOf = yaw => { const h = (-(Number.isFinite(yaw) ? yaw : 0) * 180 / Math.PI) % 360; return h < 0 ? h + 360 : h + 0; };
const point = h => POINTS[Math.round(h / 45) % 8];
const r2 = v => Math.round(v * 100) / 100;
const r1 = v => Math.round(v * 10) / 10;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// The text for one event of step().
export function describe(e) {
  const rest = Object.fromEntries(Object.entries(e).filter(([k]) => k !== 't'));
  switch (e.t) {
    case 'near': return `came into the range of ${e.id}`;
    case 'far': return `went out of the range of ${e.id}`;
    case 'open': return `opened the panel of ${e.id}`;
    case 'close': return `closed the panel of ${e.id}`;
    case 'eye': return `the ${e.dir} eye opened (number ${e.n} of the order)`;
    case 'reset': return `the open eyes closed (${e.why === 'far' ? 'too far from the lectern' : e.why === 'wrong' ? 'a wrong direction' : e.why})`;
    case 'door': return `${e.id} started to sink`;
    case 'take': return `took ${e.id}`;
    case 'wake': return `${e.id} woke`;
    case 'step': return `${e.id} made a step, ${e.d} m from the adventurer`;
    case 'exit-near': return `went into the exit zone ${e.id}`;
    case 'exit-far': return `went out of the exit zone ${e.id}`;
    case 'over': return `the run ended: ${e.reason}`;
    default: return `${e.t}${Object.keys(rest).length ? ' ' + JSON.stringify(rest) : ''}`;
  }
}

// Plays a record again and analyses it.
//   C: the module core.js of the world.   rec: the joined record (joinParts in public/telemetry.js).   seed: the seed of the run.
//   info: optional facts from the server: { run, record } as the route /api/v1/admin/runs/:id gives them.
// Returns { report, S }: the report is plain data, S is the state after the replay.
export function replay(C, rec, seed, info = {}) {
  const run = info.run || null, meta = info.record || null;
  const M = C.MAP || {};
  const floors = (M.floors || []).map((f, k) => ({ ...f, id: f.id || `floor-${k + 1}` }));
  const areaAt = (x, z) => { for (const f of floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) return f.id; return 'outside'; };
  const actorIds = (M.actors || []).map(a => a.id);
  const problems = [], notes = [];

  // The recorded events, by step.
  const recorded = new Map();
  for (const [i, e] of rec.events) { if (!recorded.has(i)) recorded.set(i, []); recorded.get(i).push(e); }

  const S = C.create(seed);
  const hasListener = !!(S.listener && typeof S.listener === 'object' && actorIds.length);
  const areas = new Map(), route = [], stops = [], uses = [], timeline = [];
  const inputs = { movingSeconds: 0, runningSeconds: 0, keyTurnSeconds: 0, mouseSteps: 0, mouseTurnDegrees: 0 };
  const L = hasListener ? { tookAt: null, wokeAt: null, awakeSeconds: 0, lookedSeconds: 0, steps: 0, nearest: null, caught: false } : null;
  let firstMismatch = null, auditFault = null, slow = 0, extra = 0, last = -1;
  let still = null; // the stop now: { step, at, x, z, area, heading, turned, panels, pushing }. "pushing" is the time with a movement key down: a wall stops the adventurer.

  const endStop = () => {
    if (still && S.t - still.at >= STOP_SECONDS - 1e-9) {
      const h = headingOf(S.yaw);
      stops.push({ step: still.step, at: r2(still.at), seconds: r2(S.t - still.at), x: r2(still.x), z: r2(still.z), area: still.area,
        heading: Math.round(still.heading), compass: point(still.heading), endHeading: Math.round(h), endCompass: point(h), turned: Math.round(still.turned), panels: [...still.panels], pushing: r2(still.pushing) });
    }
    still = null;
  };

  for (let i = 0; i < rec.steps; i++) {
    if (S.over) { extra = rec.steps - i; break; }
    const input = rec.inputs[i], dt = rec.dt[i];
    const b = { t: S.t, x: S.x, z: S.z, yaw: S.yaw, near: S.near, leaving: S.leaving, reading: S.reading };
    const ev = C.step(S, input, dt);
    last = i;
    const d = S.t - b.t;
    // The replay must give the same events as the browser, step by step.
    const want = recorded.get(i) || [];
    if (!firstMismatch && !same(ev, want)) firstMismatch = { step: i, at: r2(S.t), record: want, replay: JSON.parse(JSON.stringify(ev)) };
    if (!auditFault && typeof C.audit === 'function') { const a = C.audit(S); if (a) auditFault = { step: i, at: r2(S.t), text: a }; }
    if (Number.isFinite(dt) && dt >= 0.05 - 1e-12) slow++;

    // The input.
    const moving = !!(Number(input.f) || Number(input.s));
    if (moving) inputs.movingSeconds += d;
    if (moving && input.run) inputs.runningSeconds += d;
    if (Number(input.turn)) inputs.keyTurnSeconds += d;
    if (Number(input.dyaw) || Number(input.dpitch)) { inputs.mouseSteps++; inputs.mouseTurnDegrees += Math.abs(Number(input.dyaw) || 0) * 180 / Math.PI; }

    // The areas and the route.
    const area = areaAt(S.x, S.z);
    const A = areas.get(area) || { id: area, seconds: 0, visits: 0, firstAt: r2(b.t) };
    A.seconds += d;
    if (!route.length || route[route.length - 1].area !== area) { A.visits++; route.push({ area, at: r2(b.t) }); }
    areas.set(area, A);

    // The stops. A step with no change of place continues a stop.
    const movedNow = S.x !== b.x || S.z !== b.z;
    if (movedNow) endStop();
    else {
      if (!still) still = { step: i, at: b.t, x: S.x, z: S.z, area, heading: headingOf(b.yaw), turned: 0, panels: new Set(), pushing: 0 };
      if (moving) still.pushing += d;
      let dy = Math.abs(S.yaw - b.yaw);
      if (dy > Math.PI) dy = 2 * Math.PI - dy;
      still.turned += dy * 180 / Math.PI;
      if (S.reading) still.panels.add(S.reading);
    }

    // The uses of the key for "use" (F in world 11 and later, E before), and what each did.
    if (input.use === true) {
      const kinds = { take: 'took', open: 'read', close: 'closed', over: 'ended the run' };
      const hit = ev.find(e => kinds[e.t]);
      let did = hit ? `${kinds[hit.t]} ${hit.t === 'over' ? `(${hit.reason})` : hit.id}` : 'nothing';
      if (!hit) did += b.near ? ` (${b.near} was in range)` : b.leaving ? ` (in the exit zone ${b.leaving})` : ' (no object in range, not in an exit zone)';
      uses.push({ step: i, at: r2(S.t), did, kind: hit ? kinds[hit.t] : 'nothing', x: r2(S.x), z: r2(S.z), area });
    }

    // The Listener.
    if (L) {
      const st = S.listener;
      if (st.awake) {
        L.awakeSeconds += d;
        if (st.seen) L.lookedSeconds += d;
        const m = Math.hypot(st.x - S.x, st.z - S.z);
        if (!L.nearest || m < L.nearest.metres) L.nearest = { metres: r2(m), at: r2(S.t), x: r2(S.x), z: r2(S.z), area };
      }
      for (const e of ev) {
        if (e.t === 'take' && (M.actors || []).some(a => a.wakes === e.id) && L.tookAt === null) L.tookAt = r2(S.t);
        if (e.t === 'wake' && actorIds.includes(e.id)) L.wokeAt = r2(S.t);
        if (e.t === 'step' && actorIds.includes(e.id)) L.steps++;
      }
      if (S.over === 'caught') L.caught = true;
    }

    // The timeline. The steps of an actor are many, so the Listener part counts them.
    for (const e of ev) if (!(e.t === 'step' && actorIds.includes(e.id))) timeline.push({ step: i, at: r2(S.t), type: e.t, text: describe(e), event: e });
  }
  endStop();

  // The comparisons.
  if (meta && C.VERSION && meta.version && meta.version !== C.VERSION) notes.push(`The run used world ${C.WORLD} version ${meta.version}. The files of world ${C.WORLD} now have version ${C.VERSION}.`);
  if (firstMismatch) problems.push(`At step ${firstMismatch.step} (${firstMismatch.at} s), the browser recorded the events ${JSON.stringify(firstMismatch.record)}, but the replay gives ${JSON.stringify(firstMismatch.replay)}. From this step, the replay is not the run that the player saw.`);
  if (extra) problems.push(`The replay ended at step ${last + 1}, but the record has ${extra} more steps.`);
  const complete = !meta || meta.state === 'complete';
  if (meta && meta.state === 'open') notes.push('The record is not complete: its last part did not arrive. The tab closed, or the run did not end in this page.');
  if (meta && meta.state === 'capped') notes.push('The record reached the size limit. The server kept only the first part of the run.');
  if (run && run.status === 'over') {
    const s = run.summary || {};
    if (!complete && !S.over) notes.push('The run ended, but the replay has no ending, because the record is not complete.');
    else {
      if ((S.over || null) !== (run.reason || null)) problems.push(`The browser reported the ending "${run.reason}", but the replay ends with "${S.over}".`);
      if (Number.isFinite(s.seconds) && +S.t.toFixed(2) !== s.seconds) problems.push(`The browser reported ${s.seconds} s, but the replay takes ${+S.t.toFixed(2)} s.`);
      if (Number.isFinite(s.metres) && +S.dist.toFixed(2) !== s.metres) problems.push(`The browser reported ${s.metres} m, but the replay walks ${+S.dist.toFixed(2)} m.`);
    }
  } else if (run) notes.push(`The run has the state "${run.status}": the browser reported no ending.`);
  if (problems.length && meta && C.VERSION && meta.version && meta.version !== C.VERSION) problems.push('A probable cause: the files of the world changed after the run.');

  const ending = S.over ? { reason: S.over, title: (C.ENDINGS && C.ENDINGS[S.over] && C.ENDINGS[S.over].title) || '' } : null;
  const clock = run && run.endedAt && run.createdAt ? r1((run.endedAt - run.createdAt) / 1000) : null;
  const total = S.t || 0;
  const report = {
    run: run ? { id: run.id, user: run.user, number: run.number, world: run.world, seed: run.seed, status: run.status, reason: run.reason, summary: run.summary, clockSeconds: clock } : { seed },
    record: meta ? { format: meta.format, version: meta.version, state: meta.state, parts: meta.parts, steps: meta.steps, bytes: meta.bytes } : { steps: rec.steps },
    world: { number: C.WORLD, version: C.VERSION },
    agree: problems.length === 0,
    problems, notes,
    end: { seconds: r2(total), metres: r2(S.dist), ending, x: r2(S.x), z: r2(S.z), area: areaAt(S.x, S.z), heading: Math.round(headingOf(S.yaw)) },
    frames: { steps: last + 1, stepsPerSecond: total > 0 ? r1((last + 1) / total) : 0, slowSteps: slow },
    inputs: { movingSeconds: r2(inputs.movingSeconds), runningSeconds: r2(inputs.runningSeconds), keyTurnSeconds: r2(inputs.keyTurnSeconds), mouseSteps: inputs.mouseSteps, mouseTurnDegrees: Math.round(inputs.mouseTurnDegrees) },
    areas: [...areas.values()].map(a => ({ ...a, seconds: r2(a.seconds), share: total > 0 ? Math.round(100 * a.seconds / total) : 0 })),
    route,
    stops,
    uses: { count: uses.length, totals: uses.reduce((o, u) => { o[u.kind] = (o[u.kind] || 0) + 1; return o; }, {}), list: uses },
    listener: L ? { ...L, awakeSeconds: r2(L.awakeSeconds), lookedSeconds: r2(L.lookedSeconds), lookedShare: L.awakeSeconds > 0 ? Math.round(100 * L.lookedSeconds / L.awakeSeconds) : null } : null,
    audit: auditFault,
    timeline,
  };
  return { report, S };
}

// The report as text.
export function format(R) {
  const out = [], line = s => out.push(s);
  const u = R.run;
  line(u.id ? `Run ${u.number} of ${u.user} (id ${u.id}), world ${u.world}, seed ${u.seed}, state ${u.status}` : `A record, seed ${u.seed}`);
  const m = R.record;
  if (m.format) line(`Record: format ${m.format}, world version ${m.version || 'unknown'}, ${plural(m.parts, 'part')}, ${plural(m.steps, 'step')}, ${(m.bytes / 1024).toFixed(1)} KB, ${m.state}.`);
  line(`Replay with world ${R.world.number} version ${R.world.version}.`);
  if (R.agree) line('RESULT: the replay agrees with the record and with the report of the browser.');
  else { line('RESULT: THE REPLAY DOES NOT AGREE.'); for (const p of R.problems) line(`  - ${p}`); }
  for (const n of R.notes) line(`Note: ${n}`);
  if (R.audit) line(`FAULT: audit() found a fault at step ${R.audit.step} (${R.audit.at} s): ${R.audit.text}`);

  line('');
  line('Summary');
  const E = R.end;
  line(`  Duration: ${E.seconds} s of game time, in ${plural(R.frames.steps, 'step')} (${R.frames.stepsPerSecond} steps each second, ${plural(R.frames.slowSteps, 'slow step')} at the limit of 0.05 s).`);
  if (u.clockSeconds !== null && u.clockSeconds !== undefined) line(`  The clock time from the start to the report of the end: ${u.clockSeconds} s.`);
  line(`  Distance: ${E.metres} m.`);
  line(`  Ending: ${E.ending ? `${E.ending.reason}${E.ending.title ? ` ("${E.ending.title}")` : ''}` : 'none'}, at x ${E.x}, z ${E.z} (${E.area}), look ${E.heading}° ${point(E.heading)}.`);
  const I = R.inputs;
  line(`  Input: moved for ${I.movingSeconds} s (ran for ${I.runningSeconds} s), turned with the arrow keys for ${I.keyTurnSeconds} s, moved the mouse in ${I.mouseSteps} steps (${I.mouseTurnDegrees}° of turn in total).`);

  line('');
  line('Time in each area (the floors of MAP.floors)');
  for (const a of R.areas) line(`  ${a.id.padEnd(16)} ${String(a.seconds).padStart(8)} s  ${String(a.share).padStart(3)} %  ${plural(a.visits, 'visit')}, first at ${a.firstAt} s`);
  const shown = R.route.slice(0, 40).map(r => `${r.area} (${r.at} s)`);
  line(`  Route: ${shown.join(' > ')}${R.route.length > 40 ? ` > ... ${R.route.length - 40} more` : ''}`);

  line('');
  line(`Long stops (${STOP_SECONDS} s or more with no movement): ${R.stops.length}`);
  for (const s of R.stops) line(`  at ${s.at} s: ${s.seconds} s at x ${s.x}, z ${s.z} (${s.area}). Look: ${s.heading}° ${s.compass} at the start, ${s.endHeading}° ${s.endCompass} at the end, ${s.turned}° of turn.${s.panels.length ? ` Open panel: ${s.panels.join(', ')}.` : ''}${s.pushing >= 0.5 ? ` A movement key was down for ${s.pushing} s: a wall or a solid stopped the adventurer.` : ''}`);

  line('');
  const tot = Object.entries(R.uses.totals).map(([k, n]) => `${k} ${n}`).join(', ');
  line(`Uses of the key for "use": ${R.uses.count}${tot ? ` (${tot})` : ''}`);
  for (const x of R.uses.list) line(`  at ${x.at} s: ${x.did}, at x ${x.x}, z ${x.z} (${x.area})`);

  if (R.listener) {
    const L = R.listener;
    line('');
    line('The Listener');
    line(`  ${L.tookAt === null ? 'The adventurer did not take the lantern.' : `The adventurer took the lantern at ${L.tookAt} s.`} ${L.wokeAt === null ? 'The Listener did not wake.' : `The Listener woke at ${L.wokeAt} s.`}`);
    if (L.wokeAt !== null) {
      line(`  It was awake for ${L.awakeSeconds} s. The adventurer looked at it for ${L.lookedSeconds} s (${L.lookedShare} % of that time).`);
      line(`  It made ${plural(L.steps, 'step')}.${L.nearest ? ` It came to ${L.nearest.metres} m from the adventurer, at ${L.nearest.at} s, with the adventurer at x ${L.nearest.x}, z ${L.nearest.z} (${L.nearest.area}).` : ''}`);
      line(`  ${L.caught ? 'It reached the adventurer: the run ended with "caught".' : 'It did not reach the adventurer.'}`);
    }
  }

  line('');
  line(`Timeline: ${plural(R.timeline.length, 'event')}${R.listener && R.listener.steps ? ` (and ${plural(R.listener.steps, 'step')} of the Listener, not in the list)` : ''}`);
  for (const t of R.timeline) line(`  ${t.at.toFixed(2).padStart(8)} s  ${t.text}`);
  return out.join('\n');
}

// Loads core.js of a world of this copy of the repository.
export async function loadWorld(n) {
  const file = path.join(ROOT, 'worlds', String(n), 'core.js');
  if (!/^\d+$/.test(String(n)) || !fs.existsSync(file)) return null;
  return import(pathToFileURL(file).href);
}

/* ---------- The command line ---------- */
async function main() {
  const fail = (text, code = 1) => { console.error(text); process.exit(code); };
  const args = process.argv.slice(2);
  const json = args.includes('--json'), list = args.includes('--list');
  const rest = args.filter(a => !a.startsWith('--'));
  const USAGE = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => /^\/\/ {3}node /.test(l)).map(l => l.slice(3)).join('\n');
  if (!list && !/^\d+$/.test(rest[0] || '')) fail('Usage:\n' + USAGE);
  const key = process.env.A3D_API_KEY;
  if (!key) fail('The environment variable A3D_API_KEY is not set.\nAn administrator creates a key in the browser: Settings, section "API keys", "Create key".\nThen set the variable in the shell that runs this tool: export A3D_API_KEY=<the key>');
  const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');
  const get = async p => {
    let res, out = {};
    try {
      res = await fetch(base + p, { signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${key}` } });
      try { out = await res.json(); } catch { /* no JSON body */ }
    } catch (err) {
      fail(`The server at ${base} gave no answer (${err.name === 'TimeoutError' ? 'no answer in 30 seconds' : (err.cause && err.cause.code) || err.message}). Start the server, or set A3D_URL.`);
    }
    if (res.status === 401) fail(`Error: ${out.error || 'The API key is not valid.'} Create a new key in Settings, section "API keys".`);
    if (!res.ok || out.error) fail(`Error: ${out.error || `status ${res.status}`}`);
    return out;
  };

  if (list) {
    const n = /^\d+$/.test(rest[0] || '') ? rest[0] : 30;
    const out = await get(`/api/v1/admin/runs?limit=${n}`);
    if (json) { console.log(JSON.stringify(out.runs, null, 2)); return; }
    if (!out.runs.length) { console.log('There are no runs.'); return; }
    for (const r of out.runs) {
      const s = r.summary || {}, rec = r.record;
      const end = r.status === 'over' ? `${r.reason}, ${s.seconds} s, ${s.metres} m` : r.status;
      console.log(`${String(r.id).padStart(5)}  run ${r.number} of ${r.user}  world ${r.world}  ${new Date(r.createdAt).toISOString().replace('T', ' ').slice(0, 16)}  ${end}`);
      console.log(`       record: ${rec ? `${rec.steps} steps, ${rec.parts} parts, ${(rec.bytes / 1024).toFixed(1)} KB, ${rec.state}` : 'none'}`);
    }
    return;
  }

  const run = await get(`/api/v1/admin/runs/${rest[0]}`);
  if (!run.record) fail(`Run ${run.id} has no record. The browser recorded nothing: the world does not call api.telemetry, or the run is older than the recorder.`);
  if (!run.record.data.length) fail(`The record of run ${run.id} has no parts.`);
  const C = await loadWorld(run.world);
  if (!C) fail(`World ${run.world} is not in this copy of the repository (worlds/${run.world}/core.js). The tool cannot play the run.`);
  let rec;
  try { rec = joinParts(run.record.data); } catch (err) { fail(`The record of run ${run.id} is not valid: ${err.message}`); }
  const { report } = replay(C, rec, run.seed, { run, record: run.record });
  console.log(json ? JSON.stringify(report, null, 2) : format(report));
  process.exit(report.agree ? 0 : 2);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
