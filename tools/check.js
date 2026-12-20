// Headless check and gate for a world: node tools/check.js [world] [runs] [--json]
// The check fails when the files of the world do not agree, when the start is in a solid,
// when a bot cannot leave through the entrance, when a random walk breaks the state, or when the simulation throws.
// The server runs this tool in a child process before it makes a world active.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const quiet = process.argv.includes('--json');
const dirs = fs.existsSync(path.join(root, 'worlds')) ? fs.readdirSync(path.join(root, 'worlds')).filter(n => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b) : [];
const n = args[0] ? +args[0] : dirs[dirs.length - 1];
const runs = +(args[1] || 200);
const dir = path.join(root, 'worlds', String(n));
const out = { ok: false, world: n, version: '', walk: null, fuzz: { runs, steps: 0, exits: 0, endings: {} }, errors: [] };
const bad = text => { if (out.errors.length < 20) out.errors.push(text); };
const DT = 1 / 30;

try {
  // 1. The files of the world agree.
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const notes = JSON.parse(fs.readFileSync(path.join(dir, 'notes.json'), 'utf8'));
  const C = await import(pathToFileURL(path.join(dir, 'core.js')).href);
  out.version = manifest.version;
  if (manifest.world !== n) bad(`manifest.json has the world ${manifest.world}, but the directory is ${n}.`);
  if (C.WORLD !== n || notes.world !== n) bad('core.js, notes.json and manifest.json do not have the same world number.');
  if (C.VERSION !== manifest.version || notes.version !== manifest.version) bad('core.js, notes.json and manifest.json do not have the same version.');
  if (!/^\d+\.\d+\.\d+$/.test(String(manifest.version))) bad('The version does not have the form major.minor.patch.');
  for (const fn of ['create', 'step', 'blocked', 'audit', 'rnd']) if (typeof C[fn] !== 'function') bad(`core.js has no ${fn}().`);
  for (const k of ['MAP', 'PLAYER', 'ENDINGS']) if (!C[k] || typeof C[k] !== 'object') bad(`core.js has no ${k}.`);
  for (const k of ['summary', 'features', 'defaults', 'controls']) if (!notes[k] || !notes[k].length) bad(`notes.json has no "${k}".`);
  if (!C.ENDINGS || !C.ENDINGS.exit) bad('ENDINGS has no "exit". A run must end when the adventurer leaves through the entrance.');
  for (const f of ['view.js']) {
    if (!fs.existsSync(path.join(dir, f))) { bad(`The file ${f} is missing.`); continue; }
    try { execFileSync(process.execPath, ['--check', path.join(dir, f)], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 20000 }); }
    catch (e) { bad(`${f} has a syntax error: ${String(e.stderr || e.message).trim().split('\n').slice(0, 4).join(' ')}`); }
  }
  // The view can import only files that the server gives to the browser.
  const src = fs.existsSync(path.join(dir, 'view.js')) ? fs.readFileSync(path.join(dir, 'view.js'), 'utf8') : '';
  for (const m of src.matchAll(/\bfrom\s+['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]/g)) {
    const spec = m[1] || m[2];
    const file = spec.startsWith('/vendor/') ? path.join(root, 'public', spec) : spec.startsWith('./') ? path.join(dir, spec) : null;
    if (!file) bad(`view.js imports "${spec}". An import must start with "./" or "/vendor/".`);
    else if (!fs.existsSync(file)) bad(`view.js imports "${spec}", but this file does not exist.`);
  }
  if (out.errors.length) throw new Error('stop');

  // 2. The start is sound.
  const S0 = C.create(1);
  const a0 = C.audit(S0);
  if (a0) bad(`At the start: ${a0}`);
  if (S0.over) bad('The run is over at the start.');
  if (out.errors.length) throw new Error('stop');

  // 3. A bot leaves through the entrance. The world can give the bot its inputs with solve(S).
  // Without solve(), the bot searches a path on a grid and walks along it.
  // An exit can ask for a confirmation (world 6 and later). Thus the bot presses "use" in each step in which it stands in a zone
  // with "ends: 'exit'". This applies to the path search and to solve(). A world that ends the run on entry ends it before that step.
  const exits = (C.MAP.zones || []).filter(q => q.ends === 'exit');
  if (!exits.length) bad('The map has no zone that ends the run with "exit".');
  for (const q of C.MAP.zones || []) {
    const e = q.ends || (q.undefined === true ? 'unknown' : null);
    if (e && !(C.ENDINGS && C.ENDINGS[e])) bad(`The zone "${q.id}" ends the run with "${e}", but ENDINGS has no text for it.`);
  }
  const inExit = R => exits.some(q => R.x >= q.x0 && R.x <= q.x1 && R.z >= q.z0 && R.z <= q.z1);
  const S = C.create(7);
  let plan = null;
  if (typeof C.solve !== 'function' && exits.length) {
    const G = 0.1, b = C.MAP.bounds, W = Math.ceil((b.x1 - b.x0) / G), H = Math.ceil((b.z1 - b.z0) / G);
    const at = (i, j) => [b.x0 + (i + 0.5) * G, b.z0 + (j + 0.5) * G];
    const cell = (x, z) => [Math.floor((x - b.x0) / G), Math.floor((z - b.z0) / G)];
    const free = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H) return false; const [x, z] = at(i, j); return !C.blocked(x, z, C.PLAYER.radius + 0.02); };
    const goal = (i, j) => { const [x, z] = at(i, j); return exits.some(q => x >= q.x0 + 0.05 && x <= q.x1 - 0.05 && z >= q.z0 + 0.05 && z <= q.z1 - 0.05); };
    const [si, sj] = cell(S.x, S.z);
    const prev = new Map([[sj * W + si, -1]]);
    const queue = [[si, sj]];
    let end = null;
    while (queue.length && !end) {
      const [i, j] = queue.shift();
      if (goal(i, j)) { end = [i, j]; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (j + dj) * W + (i + di);
        if (!prev.has(k) && free(i + di, j + dj)) { prev.set(k, j * W + i); queue.push([i + di, j + dj]); }
      }
    }
    if (!end) bad('No path goes from the start to the entrance. The adventurer cannot leave.');
    else { plan = []; for (let k = end[1] * W + end[0]; k !== -1; k = prev.get(k)) plan.unshift(at(k % W, Math.floor(k / W))); }
  }
  if (!out.errors.length) {
    let steps = 0, next = 0;
    const LIMIT = 300 / DT; // 5 minutes of game time
    while (!S.over && steps < LIMIT) {
      let input;
      if (typeof C.solve === 'function') input = C.solve(S) || {};
      else {
        while (next < plan.length - 1 && Math.hypot(plan[next][0] - S.x, plan[next][1] - S.z) < 0.25) next++;
        const dx = plan[next][0] - S.x, dz = plan[next][1] - S.z, d = Math.hypot(dx, dz) || 1;
        const sin = Math.sin(S.yaw), cos = Math.cos(S.yaw);
        input = { f: (-sin * dx - cos * dz) / d, s: (cos * dx - sin * dz) / d };
      }
      if (inExit(S)) input = { ...input, use: true };
      C.step(S, input, DT);
      steps++;
      const a = C.audit(S);
      if (a) { bad(`The bot walk, step ${steps}: ${a}`); break; }
    }
    if (!out.errors.length && S.over !== 'exit') bad(S.over ? `The bot walk ended with "${S.over}", not with "exit".` : 'The bot did not leave through the entrance in 5 minutes of game time.');
    out.walk = { seconds: +S.t.toFixed(1), metres: +S.dist.toFixed(1), solver: typeof C.solve === 'function' ? 'solve()' : 'path search' };
  }

  // 4. Random walks. No input must break the state. The same seed and inputs must give the same run.
  let seed = 12345;
  const rand = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const walk = (g, record) => {
    const R = C.create(1000 + g);
    let input = {};
    for (let k = 0; k < 900 && !R.over; k++) {
      if (k % 15 === 0) input = { f: rand() * 2 - 1, s: rand() * 2 - 1, turn: rand() * 2 - 1, dyaw: (rand() - 0.5) * 0.2, dpitch: (rand() - 0.5) * 0.2, run: rand() < 0.4, use: rand() < 0.2 };
      // Some inputs are not valid on purpose.
      const odd = rand() < 0.01 ? { ...input, f: NaN, dyaw: Infinity, s: 1e9 } : input;
      C.step(R, odd, k % 50 === 0 ? 5 : DT);
      if (record) out.fuzz.steps++;
      const a = C.audit(R);
      if (a) { bad(`Random walk ${g}, step ${k}: ${a}`); break; }
    }
    return R;
  };
  for (let g = 0; g < runs && out.errors.length < 5; g++) {
    const R = walk(g, true);
    if (R.over) { out.fuzz.endings[R.over] = (out.fuzz.endings[R.over] || 0) + 1; if (R.over === 'exit') out.fuzz.exits++; }
  }
  if (!out.errors.length) {
    seed = 777; const A = JSON.stringify(walk(0, false));
    seed = 777; const B = JSON.stringify(walk(0, false));
    if (A !== B) bad('The same seed and the same inputs gave two different runs. All random numbers must come from rnd(S).');
  }
} catch (err) {
  if (err.message !== 'stop') bad(`${err.name}: ${err.message}`);
}

out.ok = out.errors.length === 0;
if (quiet) console.log(JSON.stringify(out));
else {
  console.log(`World ${out.world} (${out.version || 'no version'})`);
  if (out.walk) console.log(`  bot walk: left through the entrance after ${out.walk.seconds} s and ${out.walk.metres} m (${out.walk.solver})`);
  console.log(`  random walks: ${out.fuzz.runs} runs, ${out.fuzz.steps} steps, ${out.fuzz.exits} left through the entrance`);
  for (const e of out.errors) console.log(`  FAULT: ${e}`);
  console.log(`ok: ${out.ok}`);
}
process.exit(out.ok ? 0 : 1);
