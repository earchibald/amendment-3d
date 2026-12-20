// World 10: the keys Q and E make a quarter turn. This file is the world definition and the pure simulation.
// It has no DOM and no renderer. The browser view and the gate (tools/check.js, in Node) import it.
// Units: metres and seconds. x goes east, z goes south, y goes up. A yaw of 0 looks north (to -z). A larger yaw turns left.
export const WORLD = 10;
export const VERSION = '0.10.0';

// "quarter" is the time in seconds that a quarter turn (90 degrees) needs.
export const PLAYER = { radius: 0.3, height: 1.8, eye: 1.6, speed: 3.2, run: 5.2, turn: 2.4, quarter: 0.2 };

// The map is data. The view draws each entry, and the simulation collides with each solid.
// A solid is a box. It blocks the adventurer when its bottom (y0) is below the height of the adventurer.
// A solid with "door: true" is a slab that sinks into the floor. It blocks the adventurer until it is fully down.
// An object is a thing that the adventurer can use. "range" is the distance in metres, from the centre of the adventurer
// to the centre of the object, at which the prompt shows and the key "use" operates. The use "read" opens a panel with "title" and "text".
// An eye is a carving on a wall. "heading" is the compass direction of the look that opens it. "on" names a solid: the eye moves with it.
// The use "take" puts the object in S.carried. A taken object is not in the world: it has no prompt and no range.
// An actor is a thing that moves. Before it wakes, the solid with the same id and "actor: true" is its body. After it wakes,
// its place is in the state (S.listener), and its body is a circle with the radius "radius".
// A text is a writing on a wall. The view draws its "lines", or its "signs" (drawings with no words).
// A zone with "ends" is an exit. It does not end the run when the adventurer enters it. While the adventurer is in it,
// S.leaving holds its id and the view shows its "prompt". The key "use" then ends the run with the value of "ends".
// A step out of the zone removes the prompt. The zone with "ends: 'exit'" must stay: it is the entrance of the world.
// An undefined area is a way into a place that no change has built, for example an open end of a passage.
// Mark it as a zone with "undefined: true". It is an exit: it ends the run with "unknown", unless it has its own "ends".
// Without its own "prompt", it shows UNDEFINED_PROMPT. Each value of "ends" needs a text in ENDINGS.

// The last page of the field journal. The panel shows the title and this text. The two together have 90 words at most.
const JOURNAL = [
  'I am Orla Venn, mapmaker. This is my last page.',
  'I came into this room to map it. I counted 8 paces from east to west and 6 from south to north.',
  'The room was not empty when I arrived. I did not see it at first. I saw it when I measured the north wall.',
  'The north wall was not a wall. It was a door.',
  'My apprentice will come to look for me. Tell my apprentice that the door opens only when',
];

// The torn page. The change text of the player gives these words.
const TORN_PAGE = [
  'Stand at the book.',
  'Look east, then west, then north.',
  'Hold each look for a breath.',
  'The wall will hear you.',
];

export const MAP = {
  height: 3,
  // The view shows this line at the start of each run.
  intro: 'Find out what happened to Orla Venn.',
  // The field of view of the adventurer. "fov" is the full angle from the top of the view to its bottom, in degrees.
  // "aspect" is the width of the view divided by its height. The view in the browser sends its own value with each step (input.aspect).
  // The value here is for a step with no such input, for example a step of the gate bot.
  view: { fov: 72, aspect: 16 / 9 },
  // The instruments of the head-up display. The view draws each entry that it knows.
  // A compass shows "span" degrees of the horizon, with a mark each "step" degrees.
  hud: [
    { id: 'compass', kind: 'compass', span: 120, step: 15 },
  ],
  spawn: { x: 0, z: 2.1, yaw: 0 },
  bounds: { x0: -4.3, z0: -12.6, x1: 4.3, z1: 6.5 },
  floors: [
    { id: 'room', x0: -4, z0: -3, x1: 4, z1: 3, kind: 'flagstone' },
    { id: 'passage', x0: -0.6, z0: 3, x1: 0.6, z1: 6.5, kind: 'flagstone' },
    // The dark passage behind the slab: 0.3 m below the wall, then 4 m to the north.
    { id: 'passage-north', x0: -0.6, z0: -7.3, x1: 0.6, z1: -3, kind: 'flagstone-dark', roof: 'ceiling-dark' },
    // The Listening Chamber: 6 m wide, 5 m long. The passage meets the middle of its south wall.
    { id: 'chamber', x0: -3, z0: -12.3, x1: 3, z1: -7.3, kind: 'flagstone-dark', roof: 'ceiling-dark' },
  ],
  solids: [
    // The north wall has two parts, a lintel and a slab. The slab is 1.2 m wide and 2.2 m high, in the middle of the wall.
    { id: 'wall-north-west', x0: -4.3, z0: -3.3, x1: -0.6, z1: -3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-north-east', x0: 0.6, z0: -3.3, x1: 4.3, z1: -3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'lintel-north', x0: -0.6, z0: -3.3, x1: 0.6, z1: -3, y0: 2.2, y1: 3, kind: 'stone' },
    { id: 'door-north', x0: -0.6, z0: -3.3, x1: 0.6, z1: -3, y0: 0, y1: 2.2, kind: 'stone', door: true },
    { id: 'wall-west', x0: -4.3, z0: -3, x1: -4, z1: 3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-east', x0: 4, z0: -3, x1: 4.3, z1: 3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-south-west', x0: -4.3, z0: 3, x1: -0.6, z1: 3.3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-south-east', x0: 0.6, z0: 3, x1: 4.3, z1: 3.3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'lintel', x0: -0.6, z0: 3, x1: 0.6, z1: 3.3, y0: 2.1, y1: 3, kind: 'stone' },
    { id: 'passage-west', x0: -0.9, z0: 3.3, x1: -0.6, z1: 6.5, y0: 0, y1: 3, kind: 'stone' },
    { id: 'passage-east', x0: 0.6, z0: 3.3, x1: 0.9, z1: 6.5, y0: 0, y1: 3, kind: 'stone' },
    // The walls of the dark passage. It opens into the Listening Chamber.
    { id: 'passage-north-west', x0: -0.9, z0: -7.3, x1: -0.6, z1: -3.3, y0: 0, y1: 3, kind: 'stone-dark' },
    { id: 'passage-north-east', x0: 0.6, z0: -7.3, x1: 0.9, z1: -3.3, y0: 0, y1: 3, kind: 'stone-dark' },
    // The walls of the Listening Chamber. The south wall has two parts, one on each side of the passage.
    { id: 'chamber-south-west', x0: -3.3, z0: -7.3, x1: -0.9, z1: -7, y0: 0, y1: 3, kind: 'stone-dark' },
    { id: 'chamber-south-east', x0: 0.9, z0: -7.3, x1: 3.3, z1: -7, y0: 0, y1: 3, kind: 'stone-dark' },
    { id: 'chamber-west', x0: -3.3, z0: -12.3, x1: -3, z1: -7.3, y0: 0, y1: 3, kind: 'stone-dark' },
    { id: 'chamber-east', x0: 3, z0: -12.3, x1: 3.3, z1: -7.3, y0: 0, y1: 3, kind: 'stone-dark' },
    { id: 'chamber-north', x0: -3.3, z0: -12.6, x1: 3.3, z1: -12.3, y0: 0, y1: 3, kind: 'stone-dark' },
    // The body of the Listener before it wakes: 0.6 m wide, 0.4 m deep and 1.7 m high. The view draws it from MAP.actors.
    { id: 'listener', x0: -2.5, z0: -11.7, x1: -1.9, z1: -11.3, y0: 0, y1: 1.7, kind: 'listener', actor: true },
    // The lectern is in the middle of the room. Its top is 1.1 m above the floor.
    { id: 'lectern', x0: -0.3, z0: -0.25, x1: 0.3, z1: 0.25, y0: 0, y1: 1.1, kind: 'lectern' },
  ],
  objects: [
    { id: 'journal', kind: 'book', x: 0, y: 1.1, z: 0, range: 2, use: 'read', prompt: 'E: Read', sound: 'paper',
      title: 'The field journal of Orla Venn', text: JOURNAL },
    // The torn page lies on the floor in the north-east corner.
    { id: 'torn-page', kind: 'page', x: 3.4, y: 0, z: -2.4, range: 1.5, use: 'read', prompt: 'E: Read',
      title: 'A torn page of the journal', text: TORN_PAGE },
    // The lantern of Orla Venn stands on the floor at the middle of the north wall of the chamber, 0.5 m from the wall.
    // "size" is each side of the box. "reach" is the distance of its light on the floor, and "carry" is the distance when the adventurer carries it.
    { id: 'lantern', kind: 'lantern', x: 0, y: 0, z: -11.8, range: 1.5, use: 'take', prompt: 'E: Take the lantern', size: 0.2, reach: 3, carry: 5 },
  ],
  // The Listener stands in the north-west corner of the chamber, 0.8 m from each wall. It looks south. "head" is the diameter of its stone ball.
  // It wakes "wake" seconds after the adventurer takes the object "wakes". The adventurer sees it when the centre of its eye
  // is in the field of view (MAP.view) and no solid of the map is on the straight line from the eye of the adventurer to it.
  // The eye is on the front of the head, at the height of the centre of the head.
  // After it wakes, it does not hunt for "grace" seconds: it does not walk and it does not catch, also when the adventurer does not see it.
  // While the adventurer does not see it, it walks to the adventurer with "speed" metres each second, and each "stride" metres give one step sound.
  // It catches the adventurer at "reach" metres, between the two centres. It does not go south of "zmax": the entrance passage is safe.
  actors: [
    { id: 'listener', kind: 'listener', x: -2.2, z: -11.5, yaw: Math.PI, body: { w: 0.6, d: 0.4, h: 1.7 }, head: 0.4,
      wakes: 'lantern', wake: 2, grace: 0.25, speed: 6, stride: 0.5, reach: 0.8, radius: 0.3, zmax: 2.6 },
  ],
  // The chalk words of Orla Venn, on the north wall of the chamber above the lantern.
  texts: [
    { id: 'chalk', kind: 'chalk', x: 0, y: 1.4, z: -12.3, face: 'south', width: 2, lines: ['It walks when you do not look.', 'Do not turn your back.', 'O.V.'] },
    // A chalk sign to the west of the words, at the same height: an open eye, and an arrow that points west, to the corner of the Listener.
    // It tells where to look before the take of the lantern. "signs" is the list of the drawings, from west to east. The sign is 1.2 m wide and 0.3 m high.
    // The point of the arrow is at x -2.3. The Listener stands at x -2.2, 0.8 m in front of this wall.
    { id: 'chalk-sign', kind: 'chalk', x: -1.75, y: 1.4, z: -12.3, face: 'south', width: 1.2, signs: ['arrow-west', 'eye'] },
  ],
  // Each eye is in the middle of its wall, at the height of the eye of the adventurer. The north eye is on the slab and sinks with it.
  eyes: [
    { id: 'eye-east', dir: 'east', heading: 90, x: 4, y: 1.6, z: 0, face: 'west', on: 'wall-east' },
    { id: 'eye-west', dir: 'west', heading: 270, x: -4, y: 1.6, z: 0, face: 'east', on: 'wall-west' },
    { id: 'eye-north', dir: 'north', heading: 0, x: 0, y: 1.6, z: -3, face: 'south', on: 'door-north' },
  ],
  // The puzzle of the three sightings. The adventurer must be within "range" of (x, z), which is the centre of the lectern.
  // A look within "tolerance" degrees of the heading of an eye, for "hold" seconds, is a sighting.
  // The sightings must come in "order". The last one opens the solid "opens", which sinks in "grind" seconds.
  puzzle: { id: 'sightings', x: 0, z: 0, range: 2, tolerance: 10, hold: 1.5, order: ['east', 'west', 'north'], opens: 'door-north', grind: 3 },
  zones: [
    { id: 'exit', x0: -0.6, z0: 5.6, x1: 0.6, z1: 6.5, ends: 'exit', prompt: 'E: Leave the dungeon' },
  ],
  lights: [
    // Each torch is in the middle of its wall, above the eye.
    { id: 'torch-west', kind: 'torch', x: -3.9, y: 2.3, z: 0, face: 'east' },
    { id: 'torch-east', kind: 'torch', x: 3.9, y: 2.3, z: 0, face: 'west' },
    { id: 'daylight', kind: 'daylight', x: 0, y: 1.5, z: 6.5, face: 'north' },
    { id: 'book-glow', kind: 'glow', x: 0, y: 1.5, z: 0 },
    { id: 'page-glow', kind: 'glow', x: 3.4, y: 0.4, z: -2.4 },
  ],
};

// Texts for each way that a run can end. The key is the value of "over".
export const ENDINGS = {
  exit: { title: 'You left the room.', text: 'You went out through the entrance. The run is complete. No player wins, and no player loses.' },
  unknown: { title: 'You went into the dark.', text: 'You left through a way that no change has built yet. The run is complete. No player wins, and no player loses.' },
  caught: { title: 'The Listener reached you.', text: 'You did not look at it, and it walked. Its stone hand closed on the lantern. The run is complete. No player wins, and no player loses.' },
};

const num = v => (Number.isFinite(v) ? v : 0);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, num(v)));

// All random numbers in the simulation come from rnd(S). The same seed and the same inputs give the same run.
export function rnd(S) {
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// The state of the puzzle at the start of a run: each eye is closed, and the slab is up.
//   n: the number of open eyes. The open eyes are the first n entries of MAP.puzzle.order.
//   dir: the direction of an eye that the adventurer looks at now, or null.   held: the seconds of this look.
//   fired: true when this look had its effect. A look has one effect, then the adventurer must look away.
//   door: the seconds since the slab started to sink, from 0 to MAP.puzzle.grind.
const newPuzzle = () => ({ n: 0, dir: null, held: 0, fired: false, door: 0 });

// The state of the Listener at the start of a run: it stands at its place in the map, and it sleeps.
//   since: the seconds since the adventurer took the lantern, or null before that.   awake: true after MAP.actors[0].wake seconds.
//   lit: the seconds since it woke, from 0 to MAP.actors[0].grace. It hunts when "lit" is at the end.
//   seen: true while the adventurer sees its eye: in the field of view, with a free line of sight.   walk: the metres since its last step sound.
const ACTOR = MAP.actors[0];
const newListener = () => ({ x: ACTOR.x, z: ACTOR.z, yaw: ACTOR.yaw, since: null, awake: false, lit: 0, seen: false, walk: 0 });

// The state of one run. It holds what the adventurer did. It holds no part of the map.
export function create(seed = 1) {
  const s = MAP.spawn;
  return { world: WORLD, seed: seed | 0, rng: seed | 0, t: 0, x: s.x, z: s.z, yaw: s.yaw, pitch: 0, spin: 0, dist: 0, over: null, near: null, reading: null, leaving: null, puzzle: newPuzzle(), carried: [], listener: newListener(), flags: {} };
}

// True when the slab is fully down in the state S. With no state, the slab is up, as at the start of a run.
const doorDown = S => !!(S && S.puzzle && S.puzzle.door >= MAP.puzzle.grind);

// True when a circle with the radius r at (x, z) touches a solid or is outside the map.
// S is the state of the run. With no S, the function answers for the start of a run: the slab is up.
export function blocked(x, z, r = PLAYER.radius, S = null) {
  const b = MAP.bounds;
  if (!(x - r >= b.x0 && x + r <= b.x1 && z - r >= b.z0 && z + r <= b.z1)) return true;
  const down = doorDown(S);
  // An actor that is awake is a circle at its place in the state. Its diameter is the depth of the body, so the circle is fully in the solid
  // that the actor had in the map. Thus the adventurer is never in the body at the moment when the actor wakes.
  const L = S && S.listener && S.listener.awake ? S.listener : null;
  if (L && Math.hypot(x - L.x, z - L.z) < r + ACTOR.body.d / 2) return true;
  for (const s of MAP.solids) {
    if (s.y0 >= PLAYER.height) continue;
    if (s.door && down) continue;
    if (s.actor && L) continue;
    const dx = x - Math.max(s.x0, Math.min(x, s.x1)), dz = z - Math.max(s.z0, Math.min(z, s.z1));
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

// The compass heading of a yaw, in degrees from 0 to 360 (not 360). North is 0, east is 90, south is 180 and west is 270.
// A larger yaw turns left, so the heading decreases when the yaw increases.
export function heading(yaw) {
  const h = (-num(yaw) * 180 / Math.PI) % 360;
  return h < 0 ? h + 360 : h + 0;
}

const inside = (q, x, z) => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1;

// The prompt of an undefined area that has no prompt of its own, and of an exit with no prompt.
export const UNDEFINED_PROMPT = 'E: Go into the dark';
const EXIT_PROMPT = 'E: Leave';
// The ending of an exit zone, or null for a zone that is not an exit. An undefined area ends with "unknown" by default.
export const endsOf = q => (q && (q.ends || (q.undefined === true ? 'unknown' : null))) || null;
// The prompt of an exit zone.
export const zonePrompt = q => (q && q.prompt) || (q && q.undefined === true ? UNDEFINED_PROMPT : EXIT_PROMPT);
// The exit zone at (x, z), or null. If two exit zones overlap, the first one in the list counts.
export function zoneAt(x, z, zones = MAP.zones) {
  for (const q of zones || []) if (endsOf(q) && inside(q, x, z)) return q;
  return null;
}

// The puzzle of the three sightings, for one step. It changes S.puzzle and adds events to ev.
function sightings(S, dt, ev) {
  const Q = MAP.puzzle;
  if (!S.puzzle || typeof S.puzzle !== 'object') S.puzzle = newPuzzle();
  const P = S.puzzle;
  // After the last sighting, the slab sinks. The puzzle does nothing more in this run.
  if (P.n >= Q.order.length) { P.door = clamp(P.door + dt, 0, Q.grind); return; }
  // The puzzle works only near the lectern. Away from it, each open eye closes.
  if (Math.hypot(S.x - Q.x, S.z - Q.z) > Q.range) {
    if (P.n > 0) { P.n = 0; ev.push({ t: 'reset', why: 'far' }); }
    P.dir = null; P.held = 0; P.fired = false;
    return;
  }
  const h = heading(S.yaw);
  let cur = null;
  for (const e of MAP.eyes) if (Math.abs(((e.heading - h + 540) % 360) - 180) <= Q.tolerance) cur = e.dir;
  if (cur !== P.dir) { P.dir = cur; P.held = 0; P.fired = false; return; }
  if (!cur || P.fired) return;
  P.held += dt;
  if (P.held < Q.hold - 1e-9) return;
  P.fired = true;
  const k = Q.order.indexOf(cur);
  if (k === P.n) {
    // The correct eye opens. The last eye also starts the slab.
    P.n++;
    ev.push({ t: 'eye', dir: cur, n: P.n });
    if (P.n === Q.order.length) ev.push({ t: 'door', id: Q.opens });
  } else if (k > P.n && P.n > 0) {
    // A wrong direction of the three closes the open eyes. A direction whose eye is open does nothing.
    P.n = 0;
    ev.push({ t: 'reset', why: 'wrong' });
  }
}

// The grid for the walk of the Listener. A cell is free when the Listener can stand at its centre with the slab down.
// The grid is a function of the map only, so it is not a part of the state.
const GRID = 0.2;
const GW = Math.ceil((MAP.bounds.x1 - MAP.bounds.x0) / GRID), GH = Math.ceil((MAP.bounds.z1 - MAP.bounds.z0) / GRID);
const cellX = i => MAP.bounds.x0 + (i + 0.5) * GRID, cellZ = j => MAP.bounds.z0 + (j + 0.5) * GRID;
const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - MAP.bounds.x0) / GRID))), Math.max(0, Math.min(GH - 1, Math.floor((z - MAP.bounds.z0) / GRID)))];
function standable(x, z) {
  const b = MAP.bounds, r = ACTOR.radius + 0.02;
  if (!(x - r >= b.x0 && x + r <= b.x1 && z - r >= b.z0 && z <= ACTOR.zmax)) return false;
  for (const s of MAP.solids) {
    if (s.door || s.actor || s.y0 >= ACTOR.body.h) continue;
    const dx = x - Math.max(s.x0, Math.min(x, s.x1)), dz = z - Math.max(s.z0, Math.min(z, s.z1));
    if (dx * dx + dz * dz < r * r) return false;
  }
  return true;
}
let FREE = null;
const FIELD = { src: -1, key: -1, dist: null };
// The number of cells from each free cell to the cell (ci, cj), on the shortest way. The last result stays, because the adventurer is in one cell for many steps.
function field(ci, cj) {
  if (!FREE) { FREE = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) FREE[j * GW + i] = standable(cellX(i), cellZ(j)) ? 1 : 0; }
  const src = cj * GW + ci;
  if (FIELD.src === src) return FIELD.dist;
  FIELD.src = src;
  // If the adventurer is in a cell that is not free, the nearest free cell is the target.
  if (!FREE[src]) {
    let best = -1, bd = Infinity;
    for (let k = 0; k < FREE.length; k++) if (FREE[k]) { const d = (k % GW - ci) ** 2 + (Math.floor(k / GW) - cj) ** 2; if (d < bd) { bd = d; best = k; } }
    if (best < 0) { FIELD.src = -1; return null; }
    ci = best % GW; cj = Math.floor(best / GW);
  }
  const key = cj * GW + ci;
  if (FIELD.key === key) return FIELD.dist;
  const dist = new Int32Array(GW * GH).fill(-1), queue = new Int32Array(GW * GH);
  let head = 0, tail = 0;
  dist[key] = 0; queue[tail++] = key;
  while (head < tail) {
    const k = queue[head++], i = k % GW, j = Math.floor(k / GW);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj, nk = nj * GW + ni;
      if (ni < 0 || nj < 0 || ni >= GW || nj >= GH || !FREE[nk] || dist[nk] >= 0) continue;
      dist[nk] = dist[k] + 1; queue[tail++] = nk;
    }
  }
  FIELD.key = key; FIELD.dist = dist;
  return dist;
}

// The aspect of the view for one step: the value of the input, or the value of the map when the input has none.
const MIN_ASPECT = 0.4, MAX_ASPECT = 4;
const aspectOf = a => (Number.isFinite(a) && a > 0 ? Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, a)) : MAP.view.aspect);

// The centre of the eye of the Listener, for its state L: on the front of the head, at the height of the centre of the head.
// The front of the Listener is to -z at a yaw of 0, as for the adventurer.
export function eyeOf(L) {
  const r = ACTOR.head / 2, yaw = num(L && L.yaw);
  return { x: num(L && L.x) - Math.sin(yaw) * r, y: ACTOR.body.h + r, z: num(L && L.z) - Math.cos(yaw) * r };
}

// True when the point p is in the field of view of the adventurer: in the picture that the view draws, between its four edges.
// The camera is at the eye height of the adventurer. The yaw turns it, and the pitch tilts it. This function does not know walls: see lineOfSight().
export function inView(S, p, aspect) {
  const yaw = num(S.yaw), pitch = num(S.pitch), sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const vx = num(p.x) - S.x, vy = num(p.y) - PLAYER.eye, vz = num(p.z) - S.z;
  // The parts of the vector to the point: to the front, to the right and up, as the camera sees it.
  const front = -sy * cp * vx + sp * vy - cy * cp * vz;
  const right = cy * vx - sy * vz;
  const up = sy * sp * vx + cp * vy + cy * sp * vz;
  if (!(front > 0.05)) return false;
  const tan = Math.tan(MAP.view.fov * Math.PI / 360);
  return Math.abs(up) <= front * tan && Math.abs(right) <= front * tan * aspectOf(aspect);
}

// True when no solid of the map is on the straight line from the eye of the adventurer to the point p.
// Each solid counts with its full height: a wall hides the point, and the lectern (1.1 m) does not hide a point above it.
// A slab counts with the height that it has now, while it sinks. The body of an actor does not count. The dark does not count.
export function lineOfSight(S, p) {
  const ax = S.x, ay = PLAYER.eye, az = S.z, dx = num(p.x) - ax, dy = num(p.y) - ay, dz = num(p.z) - az;
  const sunk = S.puzzle ? clamp(S.puzzle.door / MAP.puzzle.grind, 0, 1) : 0;
  for (const s of MAP.solids) {
    if (s.actor) continue;
    const y1 = s.door ? s.y0 + (s.y1 - s.y0) * (1 - sunk) : s.y1;
    if (y1 <= s.y0) continue;
    // The part of the line that is in the box, as two numbers from 0 (the adventurer) to 1 (the point).
    let t0 = 0, t1 = 1, hit = true;
    for (const [a, d, lo, hi] of [[ax, dx, s.x0, s.x1], [ay, dy, s.y0, y1], [az, dz, s.z0, s.z1]]) {
      if (Math.abs(d) < 1e-12) { if (a <= lo || a >= hi) { hit = false; break; } continue; }
      const u = (lo - a) / d, v = (hi - a) / d;
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      if (t0 >= t1) { hit = false; break; }
    }
    if (hit) return false;
  }
  return true;
}

// True when the adventurer sees the point p: it is in the field of view, and the line of sight to it is free.
export const sees = (S, p, aspect) => inView(S, p, aspect) && lineOfSight(S, p);

// The Listener, for one step. It changes S.listener, it can end the run, and it adds events to ev.
function listener(S, dt, ev, aspect) {
  if (!S.listener || typeof S.listener !== 'object') S.listener = newListener();
  const L = S.listener, A = ACTOR;
  if (L.since === null) return;
  if (!L.awake) {
    L.since = clamp(L.since + dt, 0, A.wake);
    if (L.since >= A.wake - 1e-9) { L.awake = true; ev.push({ t: 'wake', id: A.id }); }
    return;
  }
  // The adventurer sees the Listener when the centre of its eye is in the field of view and no solid hides it.
  L.seen = sees(S, eyeOf(L), aspect);
  // The Listener does not hunt in the first moment after its eye opens. This time runs also while the adventurer sees it.
  if (!Number.isFinite(L.lit)) L.lit = 0;
  if (L.lit < A.grace - 1e-9) { L.lit = clamp(L.lit + dt, 0, A.grace); return; }
  if (L.seen) return;
  const caught = () => {
    if (Math.hypot(L.x - S.x, L.z - S.z) > A.reach) return false;
    S.over = 'caught'; ev.push({ t: 'over', reason: 'caught' });
    return true;
  };
  if (caught()) return;
  // The Listener walks in small parts along the shortest way to the adventurer. It turns its face to the adventurer.
  const [ci, cj] = cellOf(S.x, S.z);
  const dist = field(ci, cj);
  let left = A.speed * dt, guard = 0;
  while (dist && left > 1e-6 && guard++ < 40) {
    const [li, lj] = cellOf(L.x, L.z);
    let ti = li, tj = lj, best = dist[lj * GW + li];
    if (best < 0) best = Infinity;
    for (const [di, dj] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = li + di, nj = lj + dj;
      if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
      const d = dist[nj * GW + ni];
      if (d < 0 || d >= best) continue;
      // A diagonal part must not cut a corner.
      if (di && dj && (dist[lj * GW + ni] < 0 || dist[nj * GW + li] < 0)) continue;
      best = d; ti = ni; tj = nj;
    }
    // In the target cell, the Listener goes to its centre and stops there.
    const gx = cellX(ti) - L.x, gz = cellZ(tj) - L.z, gd = Math.hypot(gx, gz);
    if (gd < 1e-6) break;
    const m = Math.min(0.1, left, gd);
    L.x += gx / gd * m; L.z += gz / gd * m;
    left -= m; L.walk += m;
    if (caught()) break;
  }
  L.yaw = Math.atan2(L.x - S.x, L.z - S.z);
  if (L.walk >= A.stride) { L.walk %= A.stride; ev.push({ t: 'step', id: A.id, d: +Math.hypot(L.x - S.x, L.z - S.z).toFixed(2) }); }
}

// One step of the simulation. "input" holds:
//   f, s: forward and strafe, each from -1 to 1.   turn: keyboard turn, from -1 (right) to 1 (left).
//   dyaw, dpitch: a look change in radians, from the mouse.   run: true to run.   use: true in the step when the player presses "use".
//   quarter: 1 in the step when the player asks for a quarter turn to the left (the key Q), and -1 for a quarter turn to the right.
//     "use" is also a quarter turn to the right when it has no other effect: no object is in range and the adventurer is in no exit zone.
//     A quarter turn is 90 degrees from the direction of the look, and it needs PLAYER.quarter seconds. S.spin is the part that is still to turn, in radians.
//   aspect: the width of the view divided by its height. It gives the left and right edges of the field of view. With no value, MAP.view.aspect counts.
// The function changes S and returns a list of events:
//   { t: 'near', id } and { t: 'far', id }: the adventurer came into the range of an object, or went out of it.
//   { t: 'open', id } and { t: 'close', id }: a panel opened or closed.   { t: 'over', reason }: the run ended.
//   { t: 'eye', dir, n }: the eye of the direction "dir" opened. It is the eye number n of the order.
//   { t: 'reset', why }: the open eyes closed. "why" is 'wrong' (a wrong direction) or 'far' (too far from the lectern).
//   { t: 'door', id }: the slab started to sink.
//   { t: 'take', id }: the adventurer took an object.   { t: 'wake', id }: the Listener woke.
//   { t: 'step', id, d }: the Listener made one step. "d" is its distance from the adventurer in metres.
//   { t: 'exit-near', id } and { t: 'exit-far', id }: the adventurer went into an exit zone, or out of it.
// S.leaving is the id of the exit zone where the adventurer stands, or null. "Use" there ends the run, if no object is in range.
// S.carried is the list of the ids of the objects that the adventurer carries. S.listener is the state of the Listener.
// S.near is the id of the object in range, or null. S.reading is the id of the object whose panel is open, or null.
export function step(S, input, dt) {
  const ev = [];
  if (S.over) return ev;
  const i = input || {};
  dt = clamp(dt, 0, 0.1);
  // The quarter turn that is in progress. A positive spin turns left, as a positive yaw does.
  S.spin = clamp(S.spin, -Math.PI, Math.PI);
  const spun = Math.sign(S.spin) * Math.min(Math.abs(S.spin), Math.PI / 2 / PLAYER.quarter * dt);
  S.spin -= spun;
  if (Math.abs(S.spin) < 1e-9) S.spin = 0;
  S.yaw = num(S.yaw + spun + clamp(i.turn, -1, 1) * PLAYER.turn * dt + clamp(i.dyaw, -1, 1));
  if (S.yaw > Math.PI) S.yaw -= 2 * Math.PI; else if (S.yaw < -Math.PI) S.yaw += 2 * Math.PI;
  S.pitch = clamp(S.pitch + clamp(i.dpitch, -1, 1), -1.45, 1.45);
  let f = clamp(i.f, -1, 1), s = clamp(i.s, -1, 1);
  const len = Math.hypot(f, s);
  if (len > 1) { f /= len; s /= len; }
  const v = (i.run ? PLAYER.run : PLAYER.speed) * dt;
  const sin = Math.sin(S.yaw), cos = Math.cos(S.yaw);
  let dx = (-sin * f + cos * s) * v, dz = (-cos * f - sin * s) * v;
  // Small parts, so that a fast step cannot go through a thin wall. Each axis moves alone, so the adventurer slides along a wall.
  const parts = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
  dx /= parts; dz /= parts;
  for (let n = 0; n < parts; n++) {
    const x0 = S.x, z0 = S.z;
    if (!blocked(S.x + dx, S.z, PLAYER.radius, S)) S.x += dx;
    if (!blocked(S.x, S.z + dz, PLAYER.radius, S)) S.z += dz;
    S.dist += Math.hypot(S.x - x0, S.z - z0);
  }
  S.t += dt;
  // The object in range. If two objects are in range, the nearest one counts.
  let near = null, best = Infinity;
  if (!Array.isArray(S.carried)) S.carried = [];
  for (const o of MAP.objects) {
    if (S.carried.includes(o.id)) continue;
    const d = Math.hypot(S.x - o.x, S.z - o.z);
    if (d <= o.range && d < best) { near = o.id; best = d; }
  }
  if (near !== S.near) {
    if (S.near) ev.push({ t: 'far', id: S.near });
    if (near) ev.push({ t: 'near', id: near });
    S.near = near;
  }
  // The exit zone. "Use" confirms the exit only when the prompt showed before this step: the adventurer was in the same zone.
  const was = typeof S.leaving === 'string' ? S.leaving : null, zone = zoneAt(S.x, S.z);
  S.leaving = zone ? zone.id : null;
  if (was !== S.leaving) {
    if (was) ev.push({ t: 'exit-far', id: was });
    if (zone) ev.push({ t: 'exit-near', id: zone.id });
  }
  // "Use" opens the panel. "Use" again closes it, and a movement closes it. A look change does not close it.
  // "Use" takes an object with the use "take". The adventurer can take it during a movement.
  const moving = f !== 0 || s !== 0, use = i.use === true;
  const target = S.near ? MAP.objects.find(o => o.id === S.near) : null;
  if (use && !S.reading && target && target.use === 'take') {
    S.carried.push(target.id); S.near = null; S.flags.took = true;
    ev.push({ t: 'take', id: target.id });
    if (!S.listener || typeof S.listener !== 'object') S.listener = newListener();
    if (ACTOR.wakes === target.id && S.listener.since === null) S.listener.since = 0;
  }
  else if (S.reading && (use || moving || S.reading !== S.near)) { ev.push({ t: 'close', id: S.reading }); S.reading = null; }
  else if (!S.reading && use && !moving && S.near) { S.reading = S.near; S.flags.read = true; ev.push({ t: 'open', id: S.near }); }
  // An object in range wins over the exit: "use" ends the run only when no object is in range.
  else if (use && zone && was === zone.id && !S.near && !S.reading) { S.over = endsOf(zone); ev.push({ t: 'over', reason: S.over }); return ev; }
  // "Use" with no object in range and no exit zone is a quarter turn to the right. Thus the key E turns only when no prompt shows.
  let quarter = Math.sign(clamp(i.quarter, -1, 1));
  if (use && !target && !zone) quarter = Math.max(-1, quarter - 1);
  if (quarter) {
    // A new quarter turn adds to the turn in progress. The limit is a half turn to each side.
    S.spin = clamp(S.spin + quarter * Math.PI / 2, -Math.PI, Math.PI);
    ev.push({ t: 'quarter', dir: quarter });
  }
  sightings(S, dt, ev);
  listener(S, dt, ev, i.aspect);
  return ev;
}

// Finds a fault in the state. Returns a text, or an empty text when the state is sound.
export function audit(S) {
  for (const k of ['t', 'x', 'z', 'yaw', 'pitch', 'spin', 'dist']) if (!Number.isFinite(S[k])) return `The value "${k}" is not a number.`;
  if (Math.abs(S.spin) > Math.PI + 1e-9) return 'The quarter turn in progress is more than a half turn.';
  if (blocked(S.x, S.z, PLAYER.radius, S)) return `The adventurer is in a solid or outside the map, at x ${S.x.toFixed(2)}, z ${S.z.toFixed(2)}.`;
  const ids = MAP.objects.map(o => o.id);
  for (const k of ['near', 'reading']) if (S[k] !== null && !ids.includes(S[k])) return `The value "${k}" is not an object of the map.`;
  if (S.reading && S.reading !== S.near) return 'A panel is open, but its object is not in range.';
  const P = S.puzzle, Q = MAP.puzzle;
  if (!P || typeof P !== 'object') return 'The state has no puzzle.';
  if (!Number.isInteger(P.n) || P.n < 0 || P.n > Q.order.length) return 'The number of open eyes is not valid.';
  if (P.dir !== null && !Q.order.includes(P.dir)) return 'The direction of the look is not a direction of an eye.';
  if (!Number.isFinite(P.held) || P.held < 0) return 'The time of the look is not valid.';
  if (!Number.isFinite(P.door) || P.door < 0 || P.door > Q.grind) return 'The time of the slab is not valid.';
  if (P.door > 0 && P.n < Q.order.length) return 'The slab moves, but an eye is closed.';
  if (!Array.isArray(S.carried) || S.carried.some(id => !ids.includes(id))) return 'The list of the carried objects is not valid.';
  if (S.near && S.carried.includes(S.near)) return 'A carried object is in range.';
  const L = S.listener;
  if (!L || typeof L !== 'object') return 'The state has no Listener.';
  for (const k of ['x', 'z', 'yaw', 'walk']) if (!Number.isFinite(L[k])) return `The value "${k}" of the Listener is not a number.`;
  if (L.since !== null && !(L.since >= 0 && L.since <= ACTOR.wake)) return 'The time of the Listener is not valid.';
  if (L.awake && L.since === null) return 'The Listener is awake, but the lantern is in its place.';
  if ((L.since !== null) !== S.carried.includes(ACTOR.wakes)) return 'The time of the Listener does not agree with the lantern.';
  if (!(L.lit >= 0 && L.lit <= ACTOR.grace)) return 'The time since the Listener woke is not valid.';
  if (L.lit > 0 && !L.awake) return 'The time since the Listener woke runs, but the Listener sleeps.';
  if ((!L.awake || L.lit < ACTOR.grace - 1e-9) && (L.x !== ACTOR.x || L.z !== ACTOR.z)) return 'The Listener moved before it started to hunt.';
  if (L.z > ACTOR.zmax + 1e-6) return 'The Listener is in the entrance passage.';
  if (S.over === 'caught' && !L.awake) return 'The run ended with "caught", but the Listener sleeps.';
  if (S.leaving !== null) {
    const q = (MAP.zones || []).find(z => z.id === S.leaving);
    if (!q || !endsOf(q)) return 'The value "leaving" is not an exit zone of the map.';
    if (!inside(q, S.x, S.z)) return 'The value "leaving" names an exit zone, but the adventurer is not in it.';
  }
  if (S.over && !ENDINGS[S.over]) return `The ending "${S.over}" has no text in ENDINGS.`;
  return '';
}
