// World 3: the compass. This file is the world definition and the pure simulation.
// It has no DOM and no renderer. The browser view and the gate (tools/check.js, in Node) import it.
// Units: metres and seconds. x goes east, z goes south, y goes up. A yaw of 0 looks north (to -z). A larger yaw turns left.
export const WORLD = 3;
export const VERSION = '0.3.0';

export const PLAYER = { radius: 0.3, height: 1.8, eye: 1.6, speed: 3.2, run: 5.2, turn: 2.4 };

// The map is data. The view draws each entry, and the simulation collides with each solid.
// A solid is a box. It blocks the adventurer when its bottom (y0) is below the height of the adventurer.
// An object is a thing that the adventurer can use. "range" is the distance in metres, from the centre of the adventurer
// to the centre of the object, at which the prompt shows and the key "use" operates. The use "read" opens a panel with "title" and "text".
// A zone with "ends" ends the run when the adventurer enters it. The zone "exit" must stay: it is the entrance of the world.

// The last page of the field journal. The panel shows the title and this text. The two together have 90 words at most.
const JOURNAL = [
  'I am Orla Venn, mapmaker. This is my last page.',
  'I came into this room to map it. I counted 8 paces from east to west and 6 from south to north.',
  'The room was not empty when I arrived. I did not see it at first. I saw it when I measured the north wall.',
  'The north wall was not a wall. It was a door.',
  'My apprentice will come to look for me. Tell my apprentice that the door opens only when',
];

export const MAP = {
  height: 3,
  // The view shows this line at the start of each run.
  intro: 'Find out what happened to Orla Venn.',
  // The instruments of the head-up display. The view draws each entry that it knows.
  // A compass shows "span" degrees of the horizon, with a mark each "step" degrees.
  hud: [
    { id: 'compass', kind: 'compass', span: 120, step: 15 },
  ],
  spawn: { x: 0, z: 2.1, yaw: 0 },
  bounds: { x0: -4.3, z0: -3.3, x1: 4.3, z1: 6.5 },
  floors: [
    { id: 'room', x0: -4, z0: -3, x1: 4, z1: 3, kind: 'flagstone' },
    { id: 'passage', x0: -0.6, z0: 3, x1: 0.6, z1: 6.5, kind: 'flagstone' },
  ],
  solids: [
    { id: 'wall-north', x0: -4.3, z0: -3.3, x1: 4.3, z1: -3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-west', x0: -4.3, z0: -3, x1: -4, z1: 3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-east', x0: 4, z0: -3, x1: 4.3, z1: 3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-south-west', x0: -4.3, z0: 3, x1: -0.6, z1: 3.3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'wall-south-east', x0: 0.6, z0: 3, x1: 4.3, z1: 3.3, y0: 0, y1: 3, kind: 'stone' },
    { id: 'lintel', x0: -0.6, z0: 3, x1: 0.6, z1: 3.3, y0: 2.1, y1: 3, kind: 'stone' },
    { id: 'passage-west', x0: -0.9, z0: 3.3, x1: -0.6, z1: 6.5, y0: 0, y1: 3, kind: 'stone' },
    { id: 'passage-east', x0: 0.6, z0: 3.3, x1: 0.9, z1: 6.5, y0: 0, y1: 3, kind: 'stone' },
    // The lectern is in the middle of the room. Its top is 1.1 m above the floor.
    { id: 'lectern', x0: -0.3, z0: -0.25, x1: 0.3, z1: 0.25, y0: 0, y1: 1.1, kind: 'lectern' },
  ],
  objects: [
    { id: 'journal', kind: 'book', x: 0, y: 1.1, z: 0, range: 2, use: 'read', prompt: 'E: Read', sound: 'paper',
      title: 'The field journal of Orla Venn', text: JOURNAL },
  ],
  zones: [
    { id: 'exit', x0: -0.6, z0: 5.6, x1: 0.6, z1: 6.5, ends: 'exit' },
  ],
  lights: [
    { id: 'torch-west', kind: 'torch', x: -3.9, y: 1.9, z: -1.2, face: 'east' },
    { id: 'torch-east', kind: 'torch', x: 3.9, y: 1.9, z: -1.2, face: 'west' },
    { id: 'daylight', kind: 'daylight', x: 0, y: 1.5, z: 6.5, face: 'north' },
    { id: 'book-glow', kind: 'glow', x: 0, y: 1.5, z: 0 },
  ],
};

// Texts for each way that a run can end. The key is the value of "over".
export const ENDINGS = {
  exit: { title: 'You left the room.', text: 'You went out through the entrance. The run is complete. No player wins, and no player loses.' },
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

// The state of one run. It holds what the adventurer did. It holds no part of the map.
export function create(seed = 1) {
  const s = MAP.spawn;
  return { world: WORLD, seed: seed | 0, rng: seed | 0, t: 0, x: s.x, z: s.z, yaw: s.yaw, pitch: 0, dist: 0, over: null, near: null, reading: null, flags: {} };
}

// True when a circle with the radius r at (x, z) touches a solid or is outside the map.
export function blocked(x, z, r = PLAYER.radius) {
  const b = MAP.bounds;
  if (!(x - r >= b.x0 && x + r <= b.x1 && z - r >= b.z0 && z + r <= b.z1)) return true;
  for (const s of MAP.solids) {
    if (s.y0 >= PLAYER.height) continue;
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

// One step of the simulation. "input" holds:
//   f, s: forward and strafe, each from -1 to 1.   turn: keyboard turn, from -1 (right) to 1 (left).
//   dyaw, dpitch: a look change in radians, from the mouse.   run: true to run.   use: true in the step when the player presses "use".
// The function changes S and returns a list of events:
//   { t: 'near', id } and { t: 'far', id }: the adventurer came into the range of an object, or went out of it.
//   { t: 'open', id } and { t: 'close', id }: a panel opened or closed.   { t: 'over', reason }: the run ended.
// S.near is the id of the object in range, or null. S.reading is the id of the object whose panel is open, or null.
export function step(S, input, dt) {
  const ev = [];
  if (S.over) return ev;
  const i = input || {};
  dt = clamp(dt, 0, 0.1);
  S.yaw = num(S.yaw + clamp(i.turn, -1, 1) * PLAYER.turn * dt + clamp(i.dyaw, -1, 1));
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
    if (!blocked(S.x + dx, S.z)) S.x += dx;
    if (!blocked(S.x, S.z + dz)) S.z += dz;
    S.dist += Math.hypot(S.x - x0, S.z - z0);
  }
  S.t += dt;
  // The object in range. If two objects are in range, the nearest one counts.
  let near = null, best = Infinity;
  for (const o of MAP.objects) {
    const d = Math.hypot(S.x - o.x, S.z - o.z);
    if (d <= o.range && d < best) { near = o.id; best = d; }
  }
  if (near !== S.near) {
    if (S.near) ev.push({ t: 'far', id: S.near });
    if (near) ev.push({ t: 'near', id: near });
    S.near = near;
  }
  // "Use" opens the panel. "Use" again closes it, and a movement closes it. A look change does not close it.
  const moving = f !== 0 || s !== 0, use = i.use === true;
  if (S.reading && (use || moving || S.reading !== S.near)) { ev.push({ t: 'close', id: S.reading }); S.reading = null; }
  else if (!S.reading && use && !moving && S.near) { S.reading = S.near; S.flags.read = true; ev.push({ t: 'open', id: S.near }); }
  for (const q of MAP.zones) {
    if (q.ends && inside(q, S.x, S.z)) { S.over = q.ends; ev.push({ t: 'over', reason: q.ends }); break; }
  }
  return ev;
}

// Finds a fault in the state. Returns a text, or an empty text when the state is sound.
export function audit(S) {
  for (const k of ['t', 'x', 'z', 'yaw', 'pitch', 'dist']) if (!Number.isFinite(S[k])) return `The value "${k}" is not a number.`;
  if (blocked(S.x, S.z)) return `The adventurer is in a solid or outside the map, at x ${S.x.toFixed(2)}, z ${S.z.toFixed(2)}.`;
  const ids = MAP.objects.map(o => o.id);
  for (const k of ['near', 'reading']) if (S[k] !== null && !ids.includes(S[k])) return `The value "${k}" is not an object of the map.`;
  if (S.reading && S.reading !== S.near) return 'A panel is open, but its object is not in range.';
  if (S.over && !ENDINGS[S.over]) return `The ending "${S.over}" has no text in ENDINGS.`;
  return '';
}
