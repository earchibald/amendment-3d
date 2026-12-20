// World 58: the view in the browser. It draws the map of core.js with three.js and reads the keyboard and the mouse.
// The view decides nothing about the world. Each movement and each ending comes from step() in core.js.
import * as THREE from '/vendor/three.module.min.js';
import { makeBloom } from './bloom.js';
import { makeRecorded } from './sounds.js';
import * as C from './core.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- Textures: drawn on a canvas, so the world needs no image files ---------- */
function canvasTexture(size, draw, repeat = true) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  draw(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
// A small random generator for the textures. It is not part of the simulation.
function noise(seed) { let s = seed; return () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296; }; }
function speckle(g, size, r, n, alpha) {
  for (let i = 0; i < n; i++) {
    const v = Math.floor(r() * 255);
    g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    g.fillRect(r() * size, r() * size, 1 + r() * 3, 1 + r() * 3);
  }
}
// Stone blocks in courses. One texture covers 2 m by 2 m.
function stoneWall(g, size) {
  const r = noise(11), rows = 5, h = size / rows;
  g.fillStyle = '#3a3733'; g.fillRect(0, 0, size, size);
  for (let j = 0; j < rows; j++) {
    const cols = 3, w = size / cols, shift = (j % 2) * w / 2;
    for (let i = -1; i <= cols; i++) {
      const tone = 96 + Math.floor(r() * 44), warm = Math.floor(r() * 12);
      g.fillStyle = `rgb(${tone + warm},${tone + 2},${tone - 8})`;
      g.fillRect(i * w + shift + 4, j * h + 4, w - 8, h - 8);
    }
  }
  speckle(g, size, r, 9000, 0.07);
}
// Flagstones. One texture covers 2 m by 2 m.
function flagstone(g, size) {
  const r = noise(23), n = 4, w = size / n;
  g.fillStyle = '#2b2926'; g.fillRect(0, 0, size, size);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const tone = 78 + Math.floor(r() * 36);
    g.fillStyle = `rgb(${tone + 6},${tone + 2},${tone - 4})`;
    g.fillRect(i * w + 3, j * w + 3, w - 6, w - 6);
  }
  speckle(g, size, r, 9000, 0.08);
}
function ceilingStone(g, size) {
  const r = noise(37);
  g.fillStyle = '#4a4640'; g.fillRect(0, 0, size, size);
  speckle(g, size, r, 14000, 0.06);
}
// The stone of the things that a mason cut: the lectern, the plate, the pedestals, the shelf and the Listener. It is lighter than the walls,
// so the adventurer sees these things in front of a wall.
function carvedStone(g, size) {
  const r = noise(53);
  g.fillStyle = '#8f897e'; g.fillRect(0, 0, size, size);
  speckle(g, size, r, 14000, 0.07);
}
function flameSprite(g, size) {
  const c = size / 2, grad = g.createRadialGradient(c, c * 1.15, 2, c, c, c);
  grad.addColorStop(0, 'rgba(255,244,200,1)'); grad.addColorStop(0.25, 'rgba(255,190,80,0.95)');
  grad.addColorStop(0.6, 'rgba(255,110,20,0.35)'); grad.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
}
// A soft round glow for the light over the book.
function glowSprite(g, size) {
  const c = size / 2, grad = g.createRadialGradient(c, c, 1, c, c, c);
  grad.addColorStop(0, 'rgba(255,236,190,0.95)'); grad.addColorStop(0.3, 'rgba(255,200,120,0.45)'); grad.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
}
// The soot pane of the lantern: dark soot on glass. A finger rubbed an open eye into it, so the glass is clear there. It has no words.
// "part" is the width of the eye as a part of the width of the pane.
function sootPane(g, size, part) {
  const r = noise(167);
  g.clearRect(0, 0, size, size);
  g.fillStyle = 'rgba(18,14,10,0.9)'; g.fillRect(0, 0, size, size);
  // The soot is not even: lighter and darker places.
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${10 + r() * 30},${8 + r() * 22},${6 + r() * 16},${0.15 + r() * 0.25})`; g.fillRect(r() * size, r() * size, 3 + r() * 14, 3 + r() * 14); }
  // The finger takes the soot away: the outline of the eye, its iris and its pupil.
  const c = size / 2, w = size * part / 2, h = w * 0.5;
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,0.95)'; g.lineWidth = size * 0.035;
  g.beginPath(); g.moveTo(c - w, c); g.quadraticCurveTo(c, c - h * 2, c + w, c); g.quadraticCurveTo(c, c + h * 2, c - w, c); g.stroke();
  g.beginPath(); g.arc(c, c, h * 0.62, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.95)'; g.beginPath(); g.arc(c, c, h * 0.2, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'source-over';
}
// The two open pages of the book, with lines of writing. The spine is in the middle.
function bookPages(g, size) {
  const r = noise(51);
  g.fillStyle = '#e6d6ad'; g.fillRect(0, 0, size, size);
  speckle(g, size, r, 2500, 0.05);
  g.fillStyle = 'rgba(70,45,20,0.55)'; g.fillRect(size / 2 - 3, 0, 6, size);
  g.fillStyle = 'rgba(40,26,14,0.8)';
  for (const x0 of [size * 0.07, size * 0.56]) for (let j = 0; j < 12; j++) {
    // The last lines of the right page are empty: the writing stops.
    if (x0 > size / 2 && j > 7) break;
    const w = size * (0.28 + r() * 0.09) * (x0 > size / 2 && j === 7 ? 0.5 : 1);
    g.fillRect(x0, size * (0.1 + j * 0.07), w, 3);
  }
}
// A torn page: parchment with a rough top edge and some lines of writing. The area above the tear is transparent.
function tornPage(g, size) {
  const r = noise(67);
  g.clearRect(0, 0, size, size);
  g.beginPath();
  g.moveTo(0, size);
  g.lineTo(0, size * 0.2);
  for (let i = 1; i <= 12; i++) g.lineTo(size * i / 12, size * (0.08 + r() * 0.2));
  g.lineTo(size, size);
  g.closePath();
  g.fillStyle = '#e2d2a8'; g.fill();
  g.fillStyle = 'rgba(40,26,14,0.8)';
  for (let j = 0; j < 4; j++) g.fillRect(size * 0.12, size * (0.42 + j * 0.13), size * (0.5 + r() * 0.25), 5);
}
// The outline of an eye, as a path. The eye is as wide as the canvas and half as high.
function eyePath(g, size) {
  const c = size / 2, w = size * 0.46, h = size * 0.22;
  g.beginPath();
  g.moveTo(c - w, c);
  g.quadraticCurveTo(c, c - h * 2, c + w, c);
  g.quadraticCurveTo(c, c + h * 2, c - w, c);
  g.closePath();
}
// A closed eye, carved in stone: the outline, the line of the lid and short lashes. The dark line has a light edge below it.
function eyeClosed(g, size) {
  const c = size / 2, w = size * 0.46, h = size * 0.22;
  g.clearRect(0, 0, size, size);
  g.lineCap = 'round';
  for (const [dy, style, lw] of [[3, 'rgba(190,180,165,0.55)', 5], [0, 'rgba(18,15,12,0.9)', 7]]) {
    g.save(); g.translate(0, dy);
    g.strokeStyle = style; g.lineWidth = lw;
    eyePath(g, size); g.stroke();
    g.beginPath(); g.moveTo(c - w, c); g.quadraticCurveTo(c, c + h * 1.1, c + w, c); g.stroke();
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(c + i * w * 0.3, c + h * 0.62 - Math.abs(i) * h * 0.14); g.lineTo(c + i * w * 0.34, c + h * 1.0 - Math.abs(i) * h * 0.14); g.stroke(); }
    g.restore();
  }
}
// An open eye: the same outline, with an orange iris that glows and a dark pupil.
function eyeOpen(g, size) {
  const c = size / 2, h = size * 0.22;
  g.clearRect(0, 0, size, size);
  g.save();
  eyePath(g, size); g.clip();
  g.fillStyle = '#1a0d05'; g.fillRect(0, 0, size, size);
  const grad = g.createRadialGradient(c, c, 2, c, c, h * 1.15);
  grad.addColorStop(0, '#fff0b0'); grad.addColorStop(0.35, '#ff9a2a'); grad.addColorStop(1, '#b53c00');
  g.fillStyle = grad; g.beginPath(); g.arc(c, c, h * 1.15, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#120803'; g.beginPath(); g.ellipse(c, c, h * 0.22, h * 0.7, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = '#ff8a2a'; g.lineWidth = 6; eyePath(g, size); g.stroke();
}
// The slit of an eye whose lid lifts: the shape of the eye, full of orange, with no pupil and no outline. The view makes it flat: its height follows the progress of the lid.
// The orange is that of the open eye, and it is less bright in the corners.
function eyeSlit(g, size) {
  const c = size / 2;
  g.clearRect(0, 0, size, size);
  g.save();
  eyePath(g, size); g.clip();
  const grad = g.createRadialGradient(c, c, 2, c, c, size * 0.46);
  grad.addColorStop(0, '#ffb04a'); grad.addColorStop(0.5, '#ff8a22'); grad.addColorStop(1, '#a83800');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  g.restore();
}
// The open eye of the Listener: the same shape, in pale blue.
function eyeBlue(g, size) {
  const c = size / 2, h = size * 0.22;
  g.clearRect(0, 0, size, size);
  g.save();
  eyePath(g, size); g.clip();
  g.fillStyle = '#050a12'; g.fillRect(0, 0, size, size);
  const grad = g.createRadialGradient(c, c, 2, c, c, h * 1.15);
  grad.addColorStop(0, '#f2fbff'); grad.addColorStop(0.35, '#9fd0ff'); grad.addColorStop(1, '#2f6fb0');
  g.fillStyle = grad; g.beginPath(); g.arc(c, c, h * 1.15, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#03060c'; g.beginPath(); g.ellipse(c, c, h * 0.22, h * 0.7, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = '#a9d6ff'; g.lineWidth = 6; eyePath(g, size); g.stroke();
}
function frostSprite(g, size) {
  const c = size / 2, grad = g.createRadialGradient(c, c, 1, c, c, c);
  grad.addColorStop(0, 'rgba(190,225,255,0.75)'); grad.addColorStop(0.4, 'rgba(120,180,255,0.28)'); grad.addColorStop(1, 'rgba(80,140,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
}
// Chalk words on a wall. The canvas is 4 times as wide as it is high. Each line is in the middle, and the strokes are a little rough.
function chalkWords(lines) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 256;
  const g = cv.getContext('2d'), r = noise(83);
  g.clearRect(0, 0, 1024, 256);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const rows = lines.length, px = Math.min(64, Math.floor(230 / rows));
  g.font = `italic ${px}px Georgia, "Times New Roman", serif`;
  lines.forEach((text, j) => {
    const y = 256 * (j + 0.5) / rows;
    for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.fillText(text, 512 + (r() - 0.5) * 2.4, y + (r() - 0.5) * 2.4); }
  });
  // Small gaps, as on chalk on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; g.fillRect(r() * 1024, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Chalk drawings on a wall, with no words. The canvas is 4 times as wide as it is high. The left of the canvas is the west for a wall that faces south.
// "arrow-west" is an arrow that points to the left. "eye" is an open eye whose pupil looks to the left.
// "lamp" is a lantern with a flame, and "arrow-down" is an arrow that points down. These two share the width in equal parts.
// "aspect" is the width of the drawing divided by its height. The canvas has the same shape. A lantern alone needs an aspect of 0.6 or more.
function chalkSigns(signs, aspect = 4) {
  const W = Math.round(256 * aspect);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = 256;
  const g = cv.getContext('2d'), r = noise(97);
  g.clearRect(0, 0, W, 256);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 11;
  // Each stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = draw => { for (let k = 0; k < 3; k++) { g.save(); g.translate((r() - 0.5) * 5, (r() - 0.5) * 5); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  // The signs share the width. With two signs, the arrow has the left 60 % and the eye has the right 40 %.
  const hasArrow = signs.includes('arrow-west'), hasEye = signs.includes('eye');
  const split = hasArrow && hasEye ? 640 : hasArrow ? W : 0;
  if (hasArrow) {
    const x0 = 50, x1 = split - 40;
    rough(() => { g.moveTo(x1, 128); g.lineTo(x0, 128); });
    rough(() => { g.moveTo(x0 + 110, 50); g.lineTo(x0, 128); g.lineTo(x0 + 110, 206); });
  }
  if (hasEye) {
    const c = (split + W) / 2, w = Math.min(150, (W - split) / 2 - 30), h = 78;
    rough(() => { g.moveTo(c - w, 128); g.quadraticCurveTo(c, 128 - h * 2, c + w, 128); g.quadraticCurveTo(c, 128 + h * 2, c - w, 128); });
    // The iris is a circle, and the pupil is a small filled circle. The two are to the left of the middle: the eye looks along the arrow.
    rough(() => { g.arc(c - w * 0.3, 128, 46, 0, Math.PI * 2); });
    g.fillStyle = 'rgba(236,232,220,0.75)'; g.beginPath(); g.arc(c - w * 0.38, 128, 17, 0, Math.PI * 2); g.fill();
  }
  // The other signs, each in its own part of the width, in the order of the list.
  const others = signs.filter(s => s === 'lamp' || s === 'arrow-down' || s === 'sleep');
  others.forEach((sign, n) => {
    const c = W * (n + 0.5) / others.length;
    if (sign === 'sleep') {
      // A closed eye: one arc that hangs down, 240 points wide, and five lashes below it. It has no iris: the eye sleeps.
      const at = u => [c - 120 + 240 * u, 96 + 190 * u * (1 - u)];
      rough(() => { g.moveTo(c - 120, 96); g.quadraticCurveTo(c, 191, c + 120, 96); });
      for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) { const [x, y] = at(u); rough(() => { g.moveTo(x, y); g.lineTo(x + (u - 0.5) * 56, y + 46); }); }
    } else if (sign === 'lamp') {
      // A lantern: a ring, a roof, a box with a bar across it, a foot, and a flame in the box.
      rough(() => { g.arc(c, 30, 14, 0, Math.PI * 2); });
      rough(() => { g.moveTo(c - 62, 84); g.lineTo(c, 46); g.lineTo(c + 62, 84); });
      rough(() => { g.rect(c - 48, 84, 96, 122); });
      rough(() => { g.moveTo(c - 66, 212); g.lineTo(c + 66, 212); });
      rough(() => { g.moveTo(c, 178); g.quadraticCurveTo(c - 26, 150, c, 112); g.quadraticCurveTo(c + 26, 150, c, 178); });
    } else {
      // An arrow that points down.
      rough(() => { g.moveTo(c, 36); g.lineTo(c, 214); });
      rough(() => { g.moveTo(c - 58, 150); g.lineTo(c, 214); g.lineTo(c + 58, 150); });
    }
  });
  // Small gaps, as on chalk on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600 * aspect / 4; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; g.fillRect(r() * W, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// The chalk map of Orla Venn: a plan of the map of the world, with north up. It has no words and no letters. "w" is the writing of MAP.texts.
// One metre of the map is 50 points on the canvas. The left of the canvas is the west, and the top is the north.
function chalkPlan(w, M) {
  const P = w.plan, k = 50, W = Math.round(w.width / P.scale * k), H = Math.round(w.height / P.scale * k);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(131);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const X = x => (x - P.x0) * k, Z = z => (z - P.z0) * k;
  // Each stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = (draw, wide = 5) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 3, (r() - 0.5) * 3); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  // A line of an unsteady hand: it has a point each 0.8 m, and each point is a little off the straight line.
  const line = (ax, az, bx, bz, wide) => rough(() => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 0.8));
    g.moveTo(X(ax), Z(az));
    for (let j = 1; j <= n; j++) g.lineTo(X(ax + (bx - ax) * j / n) + (j < n ? (r() - 0.5) * 4 : 0), Z(az + (bz - az) * j / n) + (j < n ? (r() - 0.5) * 4 : 0));
  }, wide);
  const square = (x0, z0, x1, z1) => { line(x0, z0, x1, z0, 4); line(x1, z0, x1, z1, 4); line(x1, z1, x0, z1, 4); line(x0, z1, x0, z0, 4); };
  // The outlines of the floors, with gaps for the doorways.
  for (const [ax, az, bx, bz] of C.planOf(w)) line(ax, az, bx, bz, 5);
  // A square at the place of each plate, and a square for each pit.
  for (const p of M.plates || []) square(p.x - p.size / 2, p.z - p.size / 2, p.x + p.size / 2, p.z + p.size / 2);
  for (const p of M.pits || []) square(p.x0, p.z0, p.x1, p.z1);
  // An open eye at the first place of each actor: two curves, a ring and a filled pupil. It is 1.1 m of the map wide.
  for (const a of M.actors || []) {
    const cx = X(a.x), cz = Z(a.z), ew = 0.55 * k, eh = 0.3 * k;
    rough(() => { g.moveTo(cx - ew, cz); g.quadraticCurveTo(cx, cz - eh * 2, cx + ew, cz); g.quadraticCurveTo(cx, cz + eh * 2, cx - ew, cz); }, 4);
    rough(() => { g.arc(cx, cz, eh * 0.62, 0, Math.PI * 2); }, 3);
    g.fillStyle = 'rgba(236,232,220,0.75)'; g.beginPath(); g.arc(cx, cz, eh * 0.26, 0, Math.PI * 2); g.fill();
  }
  // Three wavy lines at the plug of the shaft, as on the plug itself. They go from the wall into the room.
  const plug = (M.solids || []).find(s => s.id === P.plug);
  if (plug) {
    const south = plug.face !== 'north', z0 = south ? plug.z1 + 0.15 : plug.z0 - 0.15, way = south ? 1 : -1;
    for (let n = 0; n < 3; n++) {
      const x = plug.x0 + (plug.x1 - plug.x0) * (n + 0.5) / 3;
      rough(() => { g.moveTo(X(x), Z(z0)); for (let j = 1; j <= 12; j++) g.lineTo(X(x + Math.sin(j * Math.PI / 3) * 0.11), Z(z0 + way * j * 0.075)); }, 3);
    }
  }
  // "waves": the same three wavy lines at a place that the plan names, for a way that goes to the shaft. They go on from the end of the way.
  if (P.waves) {
    const V = P.waves, dir = V.to === 'south' ? 1 : -1;
    for (let n = 0; n < 3; n++) {
      const x = V.x0 + (V.x1 - V.x0) * (n + 0.5) / 3;
      rough(() => { g.moveTo(X(x), Z(V.z)); for (let j = 1; j <= 12; j++) g.lineTo(X(x + Math.sin(j * Math.PI / 3) * 0.11), Z(V.z + dir * j * 0.075)); }, 3);
    }
  }
  // "circles": a small circle at the place of a prop, for a dish.
  for (const id of P.circles || []) {
    const p = (M.props || []).find(q => q.id === id);
    if (p) rough(() => { g.arc(X(p.x), Z(p.z), 0.26 * k, 0, Math.PI * 2); }, 3);
  }
  // A short line across the service door: the bar. It is on the side of the passage, and it is longer than the doorway.
  const bar = (M.objects || []).find(o => o.id === P.bar);
  if (bar) line(bar.x + 0.15, bar.z - bar.length / 2 - 0.1, bar.x + 0.15, bar.z + bar.length / 2 + 0.1, 6);
  // The stair behind the archway: lines across the way. Each space is smaller than the last one, so the stair goes down, away from the room.
  const way = Object.keys(P.open || {}).map(id => (M.floors || []).find(f => f.id === id)).find(f => f && P.open[f.id] === 'east');
  if (P.stair && way) {
    let x = P.stair.x;
    for (let n = 0; n < P.stair.steps; n++) { line(x, way.z0, x, way.z1, 4); x += P.stair.first - n * P.stair.less; }
  }
  // Her route: dashes of 0.5 m with spaces of 0.4 m, along the points of the route.
  let left = 0, on = true;
  for (let n = 0; n + 1 < P.route.length; n++) {
    const [ax, az] = P.route[n], [bx, bz] = P.route[n + 1], len = Math.hypot(bx - ax, bz - az);
    let at = 0;
    while (at < len - 1e-6) {
      if (left <= 1e-6) { left = on ? 0.5 : 0.4; }
      const go = Math.min(left, len - at);
      if (on) { const p = at / len, q = (at + go) / len; rough(() => { g.moveTo(X(ax + (bx - ax) * p), Z(az + (bz - az) * p)); g.lineTo(X(ax + (bx - ax) * q), Z(az + (bz - az) * q)); }, 4); }
      at += go; left -= go;
      if (left <= 1e-6) on = !on;
    }
  }
  // Small gaps, as on chalk on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// The tally of Orla Venn: strokes of coal in groups, with no words. "w" is the writing of MAP.texts. The canvas has 1000 points for each metre.
// The strokes are white on the canvas: the material gives them the colour of the coal. The left of the canvas is the left as the adventurer sees the wall.
function coalTally(w) {
  const T = w.tally, k = 1000, W = Math.round(w.width * k), H = Math.round(w.height * k);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(167);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round';
  // Each stroke is drawn 3 times with a small shift, as a hand does with a lump of coal.
  const rough = (ax, ay, bx, by) => { for (let n = 0; n < 3; n++) { g.lineWidth = 9 + r() * 4; g.strokeStyle = `rgba(255,255,255,${0.6 + r() * 0.3})`; g.beginPath(); g.moveTo(ax + (r() - 0.5) * 4, ay + (r() - 0.5) * 4); g.lineTo(bx + (r() - 0.5) * 4, by + (r() - 0.5) * 4); g.stroke(); } };
  const top = H / 2 - T.high * k / 2, foot = H / 2 + T.high * k / 2;
  for (const s of C.tallyOf(w)) {
    if (s.cross) rough(W / 2 + s.x0 * k, foot - 22 + (r() - 0.5) * 14, W / 2 + s.x1 * k, top + 22 + (r() - 0.5) * 14);
    // An unsteady hand: each stroke leans a little, and its ends are not on one line.
    else { const lean = (r() - 0.5) * 12; rough(W / 2 + s.x * k + lean, top + (r() - 0.5) * 10, W / 2 + s.x * k - lean, foot + (r() - 0.5) * 10); }
  }
  // Small gaps, as on coal on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${0.4 + r() * 0.5})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// The chalk drawing of the rope, by Orla Venn. It has no words and no arrow. One point of the canvas is 2 mm on the wall.
// A small circle at the top is the ring. A line straight down from it is the rope. Short strokes beside the circle are the pulls. An open eye is at the foot of the line.
function chalkRope(w) {
  const W = Math.round(w.width * 500), H = Math.round(w.height * 500);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(193), c = W / 2;
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Each stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = (draw, wide = 6) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 3, (r() - 0.5) * 3); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  // The ring, and the rope: a line of an unsteady hand, with a point each 60 points that is a little off the straight line.
  rough(() => { g.arc(c, 50, 26, 0, Math.PI * 2); });
  const foot = H - 120;
  rough(() => { g.moveTo(c, 78); for (let y = 138; y < foot; y += 60) g.lineTo(c + (r() - 0.5) * 6, y); g.lineTo(c, foot); });
  // The short strokes, to the right of the ring.
  for (let n = 0; n < (w.strokes || 2); n++) { const x = c + 58 + n * 24, lean = (r() - 0.5) * 8; rough(() => { g.moveTo(x + lean, 28); g.lineTo(x - lean, 72); }); }
  // The open eye at the foot: the outline, a round iris and a filled round pupil, as each eye from her hand.
  const ey = H - 66, ew = Math.min(84, c - 20), eh = 26;
  rough(() => { g.moveTo(c - ew, ey); g.quadraticCurveTo(c, ey - eh * 2, c + ew, ey); g.quadraticCurveTo(c, ey + eh * 2, c - ew, ey); });
  rough(() => { g.arc(c, ey, 17, 0, Math.PI * 2); }, 5);
  g.fillStyle = 'rgba(236,232,220,0.75)'; g.beginPath(); g.arc(c, ey, 7, 0, Math.PI * 2); g.fill();
  // Small gaps, as on chalk on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// A small coal drawing for the foot of the note of Orla Venn: a stool with three legs and a lump on it. It has no words and no arrow.
// The lines are dark, as coal on parchment. The canvas is transparent between the lines.
function coalStool() {
  const cv = document.createElement('canvas');
  cv.width = 168; cv.height = 140;
  const g = cv.getContext('2d'), r = noise(211);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Each stroke is drawn 3 times with a small shift, as a hand does with a lump of coal.
  const rough = (draw, wide = 5) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 3, (r() - 0.5) * 3); g.strokeStyle = `rgba(40,30,20,${0.5 + r() * 0.25})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  // The seat: a flat ring, as a round seat that the eye sees from a little above.
  rough(() => { g.ellipse(84, 62, 52, 12, 0, 0, Math.PI * 2); });
  // Three legs: two at the sides that lean out, and one in the middle at the front.
  rough(() => { g.moveTo(42, 68); g.lineTo(28, 128); });
  rough(() => { g.moveTo(126, 68); g.lineTo(140, 128); });
  rough(() => { g.moveTo(84, 74); g.lineTo(84, 132); });
  // The lump on the seat: a small rough form with corners.
  rough(() => { g.moveTo(70, 56); g.lineTo(76, 38); g.lineTo(92, 34); g.lineTo(102, 46); g.lineTo(96, 58); g.closePath(); }, 4);
  return cv;
}
// The sheet in chalk that Orla Venn sends up: a plan with no words, with north up. It is white chalk on a dark sheet, so the lines show on the parchment panel.
// "d" gives the numbers: the number of eyes in the ring, the place of the open eye, and the number of strokes of the tally that is not from her hand.
function chalkSheet(d) {
  const W = 480, H = 600, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(223);
  // The sheet: dark, with a little grain.
  g.fillStyle = '#262422'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '0,0,0'},${0.02 + r() * 0.05})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Each chalk stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = (draw, wide = 4) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 3, (r() - 0.5) * 3); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.25})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  const cx = W / 2, cy = 262, R = 190, half = 20, foot = 548, box = 30;
  // At the foot: a small square with three wavy lines in it, the sign of the shaft.
  rough(() => { g.rect(cx - box, foot - box, box * 2, box * 2); });
  for (let n = 0; n < 3; n++) { const x = cx - box + box * 2 * (n + 0.5) / 3; rough(() => { g.moveTo(x, foot - box + 8); for (let j = 1; j <= 8; j++) g.lineTo(x + Math.sin(j * Math.PI / 2) * 4, foot - box + 8 + j * 5.5); }, 2.5); }
  // Two side lines go north from the square and open into the circle: the circle has a gap between them.
  const gap = Math.asin(half / R), join = cy + Math.cos(gap) * R;
  for (const side of [-1, 1]) rough(() => { g.moveTo(cx + side * half, foot - box); g.lineTo(cx + side * half + (r() - 0.5) * 4, (foot - box + join) / 2); g.lineTo(cx + side * half, join); });
  // The round room: a large circle of an unsteady hand, in parts, from one side line around the north to the other.
  rough(() => {
    const a0 = Math.PI / 2 + gap, a1 = Math.PI / 2 - gap + Math.PI * 2;
    for (let j = 0; j <= 48; j++) { const a = a0 + (a1 - a0) * j / 48, k = R + (j % 48 ? (r() - 0.5) * 5 : 0), x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
  }, 5);
  // The eyes stand in a ring, as the hours of a clock. One is open: an outline, a round iris and a filled round pupil. Each other eye is closed: an arc with five lashes.
  const n = d.eyes || 12, ring = R - 46, ew = 24, at = { north: 0, east: n / 4, south: n / 2, west: n * 3 / 4 }[d.open || 'north'] || 0;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / n, x = cx + Math.cos(a) * ring, y = cy + Math.sin(a) * ring;
    if (i === at) {
      rough(() => { g.moveTo(x - ew, y); g.quadraticCurveTo(x, y - ew * 1.1, x + ew, y); g.quadraticCurveTo(x, y + ew * 1.1, x - ew, y); }, 3);
      rough(() => { g.arc(x, y, 8, 0, Math.PI * 2); }, 2.5);
      g.fillStyle = 'rgba(236,232,220,0.85)'; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
    } else {
      rough(() => { g.moveTo(x - ew, y - 5); g.quadraticCurveTo(x, y + 13, x + ew, y - 5); }, 3);
      for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) { const px = x - ew + ew * 2 * u, py = y - 5 + 18 * u * (1 - u) * 2; rough(() => { g.moveTo(px, py); g.lineTo(px + (u - 0.5) * 9, py + 8); }, 2); }
    }
  }
  // In the middle: a small rectangle, her bedroll. Her dashes go from the square into the circle and stop there.
  rough(() => { g.rect(cx - 26, cy - 9, 52, 18); }, 3);
  for (let y = foot - box - 10; y > cy + 22; y -= 26) rough(() => { g.moveTo(cx + (r() - 0.5) * 3, y); g.lineTo(cx + (r() - 0.5) * 3, Math.max(cy + 14, y - 15)); }, 3.5);
  // Beside the open eye, outside the circle: the strokes of a tally that is not from her hand. Each is exactly straight, with the same length and the same space.
  // They are dark with a light edge, as a cut in stone. No stroke is rough.
  const strokes = d.tally || 4, tx = cx + 40, ty = cy - R - 52;
  g.lineCap = 'butt';
  for (let i = 0; i < strokes; i++) {
    const x = tx + i * 14;
    g.strokeStyle = '#0c0b0a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, ty); g.lineTo(x, ty + 34); g.stroke();
    g.strokeStyle = '#b9b2a6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 3.2, ty); g.lineTo(x + 3.2, ty + 34); g.stroke();
  }
  // At the lower right: the letters "O.V." in chalk, in her hand.
  g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.font = 'italic 34px Georgia, "Times New Roman", serif';
  for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.fillText('O.V.', W - 28 + (r() - 0.5) * 2, H - 26 + (r() - 0.5) * 2); }
  return cv;
}
// The last sheet of Orla Venn: the round room by lamp-light. It has no words, with north up. It is white chalk on a dark sheet, as her first sheet.
// "d" gives the numbers: the number of plinths in the ring, the place of the empty plinth, the number of straight strokes, and the number of rays of the lantern.
function chalkRoom(d) {
  const W = 480, H = 600, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(239);
  // The sheet: dark, with a little grain.
  g.fillStyle = '#262422'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '0,0,0'},${0.02 + r() * 0.05})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Each chalk stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = (draw, wide = 4) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 2.4, (r() - 0.5) * 2.4); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.25})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  const cx = W / 2, cy = 280, R = 212, half = 22;
  // The round room: a large circle with a gap at the south. Two short lines go south from the gap: the way from the shaft.
  const gap = Math.asin(half / R), join = cy + Math.cos(gap) * R;
  rough(() => {
    const a0 = Math.PI / 2 + gap, a1 = Math.PI / 2 - gap + Math.PI * 2;
    for (let j = 0; j <= 56; j++) { const a = a0 + (a1 - a0) * j / 56, k = R + (j % 56 ? (r() - 0.5) * 5 : 0), x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
  }, 5);
  for (const side of [-1, 1]) rough(() => { g.moveTo(cx + side * half, join); g.lineTo(cx + side * half, join + 46); });
  // The plinths stand in a ring, as the hours of a clock: a small square each. On each plinth but one stands a small figure, seen from the front:
  // a short body, and a round ball as its head, with one closed eye in the ball. The eye is an arc with lashes: the figure sleeps.
  const n = d.plinths || 12, ring = R - 70, at = { north: 0, east: n / 4, south: n / 2, west: n * 3 / 4 }[d.empty || 'north'] || 0;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / n, x = cx + Math.cos(a) * ring, y = cy + Math.sin(a) * ring + 22;
    rough(() => { g.rect(x - 13, y - 9, 26, 18); }, 3);
    if (i === at) continue;
    rough(() => { g.rect(x - 8, y - 33, 16, 24); }, 2.6);
    rough(() => { g.arc(x, y - 44, 10, 0, Math.PI * 2); }, 2.6);
    rough(() => { g.moveTo(x - 6, y - 46); g.quadraticCurveTo(x, y - 40, x + 6, y - 46); }, 1.8);
    for (const u of [0.2, 0.5, 0.8]) { const px = x - 6 + 12 * u, py = y - 46 + 6 * u * (1 - u) * 2; rough(() => { g.moveTo(px, py); g.lineTo(px + (u - 0.5) * 3, py + 3.5); }, 1.3); }
  }
  // Above the empty plinth: the open eye of the first sheet, with a round iris and a filled round pupil.
  const ea = -Math.PI / 2 + at * Math.PI * 2 / n, ex = cx + Math.cos(ea) * ring, ey = cy + Math.sin(ea) * ring - 40, ew = 24;
  rough(() => { g.moveTo(ex - ew, ey); g.quadraticCurveTo(ex, ey - ew * 1.1, ex + ew, ey); g.quadraticCurveTo(ex, ey + ew * 1.1, ex - ew, ey); }, 3);
  rough(() => { g.arc(ex, ey, 8, 0, Math.PI * 2); }, 2.5);
  g.fillStyle = 'rgba(236,232,220,0.85)'; g.beginPath(); g.arc(ex, ey, 3.2, 0, Math.PI * 2); g.fill();
  // Beside the open eye: the strokes that are not from her hand. Each is exactly straight, with the same length and the same space, dark with a light edge.
  g.lineCap = 'butt';
  for (let i = 0; i < (d.tally || 4); i++) {
    const x = ex + 34 + i * 11, y = ey - 12;
    g.strokeStyle = '#0c0b0a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 30); g.stroke();
    g.strokeStyle = '#b9b2a6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 3.2, y); g.lineTo(x + 3.2, y + 30); g.stroke();
  }
  g.lineCap = 'round';
  // In the middle: her bedroll, a small rectangle. Beside it: a small lantern, as her drawing above the shelf, with short rays around it. It is lit.
  rough(() => { g.rect(cx - 50, cy - 9, 52, 18); }, 3);
  const lx = cx + 46, ly = cy - 2;
  rough(() => { g.arc(lx, ly - 27, 4, 0, Math.PI * 2); }, 2);
  rough(() => { g.moveTo(lx - 14, ly - 14); g.lineTo(lx, ly - 23); g.lineTo(lx + 14, ly - 14); }, 2.6);
  rough(() => { g.rect(lx - 11, ly - 14, 22, 28); }, 2.6);
  rough(() => { g.moveTo(lx - 15, ly + 16); g.lineTo(lx + 15, ly + 16); }, 2.6);
  rough(() => { g.moveTo(lx, ly + 8); g.quadraticCurveTo(lx - 6, ly + 1, lx, ly - 8); g.quadraticCurveTo(lx + 6, ly + 1, lx, ly + 8); }, 2);
  for (let i = 0; i < (d.rays || 8); i++) { const a = i * Math.PI * 2 / (d.rays || 8) + 0.39; rough(() => { g.moveTo(lx + Math.cos(a) * 30, ly + Math.sin(a) * 34); g.lineTo(lx + Math.cos(a) * 42, ly + Math.sin(a) * 46); }, 2.2); }
  // At the lower right: the letters "O.V." in chalk, in her hand.
  g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.font = 'italic 34px Georgia, "Times New Roman", serif';
  for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.fillText('O.V.', W - 28 + (r() - 0.5) * 2, H - 26 + (r() - 0.5) * 2); }
  return cv;
}
// The chalk drawing of the lock, by Orla Venn: how the plate holds the Listener. It has no words, no letters and no arrow. "w" is the writing of MAP.texts.
// One point of the canvas is 1 mm on the wall. It has two parts, side by side. Each part is a small plan with north up.
// The left part: an open eye, a line of short thick marks that goes down (the steps), a square with a closed eye (the plate), and a small lantern with rays.
// The right part: the same marks, the square and the lantern. The open eye is in the square, and a short thick tick is at each corner of the square (the bolts).
function chalkLock(w) {
  const k = 1000, W = Math.round(w.width * k), H = Math.round(w.height * k);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = noise(251);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Each stroke is drawn 3 times with a small shift, as a hand does with chalk.
  const rough = (draw, wide = 8) => { g.lineWidth = wide; for (let n = 0; n < 3; n++) { g.save(); g.translate((r() - 0.5) * 4, (r() - 0.5) * 4); g.strokeStyle = `rgba(236,232,220,${0.5 + r() * 0.2})`; g.beginPath(); draw(); g.stroke(); g.restore(); } };
  const eyeW = w.eye * k / 2, side = w.square * k, mark = w.mark * k, lampW = w.lantern * k;
  // The open eye: the outline, a round iris and a filled round pupil, as each open eye from her hand.
  const openEye = (x, y, half) => {
    rough(() => { g.moveTo(x - half, y); g.quadraticCurveTo(x, y - half * 1.1, x + half, y); g.quadraticCurveTo(x, y + half * 1.1, x - half, y); }, 7);
    rough(() => { g.arc(x, y, half * 0.36, 0, Math.PI * 2); }, 6);
    g.fillStyle = 'rgba(236,232,220,0.8)'; g.beginPath(); g.arc(x, y, half * 0.15, 0, Math.PI * 2); g.fill();
  };
  // The closed eye: an arc that hangs down, with five lashes below it, as on the plate and in the camp.
  const closedEye = (x, y, half) => {
    rough(() => { g.moveTo(x - half, y - half * 0.25); g.quadraticCurveTo(x, y + half * 0.6, x + half, y - half * 0.25); }, 7);
    for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) { const px = x - half + half * 2 * u, py = y - half * 0.25 + half * 0.85 * 2 * u * (1 - u); rough(() => { g.moveTo(px, py); g.lineTo(px + (u - 0.5) * half * 0.4, py + half * 0.36); }, 5); }
  };
  // The small lantern: a ring, a roof, a box, a foot and a flame, with short rays around it.
  const lantern = (x, y) => {
    const h = lampW / 2;
    rough(() => { g.arc(x, y - h * 1.75, h * 0.24, 0, Math.PI * 2); }, 4);
    rough(() => { g.moveTo(x - h, y - h * 0.9); g.lineTo(x, y - h * 1.5); g.lineTo(x + h, y - h * 0.9); }, 5);
    rough(() => { g.rect(x - h * 0.78, y - h * 0.9, h * 1.56, h * 1.9); }, 5);
    rough(() => { g.moveTo(x - h * 1.05, y + h * 1.12); g.lineTo(x + h * 1.05, y + h * 1.12); }, 5);
    rough(() => { g.moveTo(x, y + h * 0.6); g.quadraticCurveTo(x - h * 0.4, y + h * 0.1, x, y - h * 0.5); g.quadraticCurveTo(x + h * 0.4, y + h * 0.1, x, y + h * 0.6); }, 4);
    for (let i = 0; i < (w.rays || 8); i++) { const a = i * Math.PI * 2 / (w.rays || 8) + Math.PI / (w.rays || 8); rough(() => { g.moveTo(x + Math.cos(a) * h * 1.5, y + Math.sin(a) * h * 1.65); g.lineTo(x + Math.cos(a) * h * 1.95, y + Math.sin(a) * h * 2.1); }, 4); }
  };
  const top = 134, pitch = 36, plate = top + (w.steps - 1) * pitch + 28;
  [0, 1].forEach(n => {
    const x = (w.part / 2 + n * (w.part + w.between)) * k;
    // The steps: short thick marks in a line that goes down to the top edge of the square.
    for (let i = 0; i < w.steps; i++) rough(() => { g.moveTo(x - mark / 2, top + i * pitch + (r() - 0.5) * 4); g.lineTo(x + mark / 2, top + i * pitch + (r() - 0.5) * 4); }, 13);
    // The plate: a square.
    rough(() => { g.rect(x - side / 2, plate, side, side); }, 8);
    if (n === 0) {
      // Before: the figure is awake at the top, and the eye of the plate is closed.
      openEye(x, 66, eyeW);
      closedEye(x, plate + side / 2, side * 0.36);
    } else {
      // After: the open eye is in the square, and a tick is at each corner. The plate holds it.
      openEye(x, plate + side / 2, eyeW);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].slice(0, w.bolts || 4)) rough(() => { g.moveTo(x + sx * (side / 2 + 8), plate + side / 2 + sy * (side / 2 + 8)); g.lineTo(x + sx * (side / 2 + 26), plate + side / 2 + sy * (side / 2 + 26)); }, 13);
    }
    lantern(x, plate + side + 66);
  });
  // Small gaps, as on chalk on rough stone.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// The listening bore of the builders: a square of lighter stone with a round black bore in its middle, and short cuts in a ring around the bore,
// as the hours of a clock. Each cut is dark with a light edge and exactly straight, as each carving of the builders. "o" is the object of the bore.
function boreStone(o) {
  const N = 512, cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const g = cv.getContext('2d'), r = noise(271), k = N / o.size, c = N / 2;
  // The stone: lighter than the floor, with small specks and a thin dark joint at its edge.
  g.fillStyle = '#8f8a80'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '0,0,0'},${0.03 + r() * 0.08})`; g.fillRect(r() * N, r() * N, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(12,10,8,0.85)'; g.lineWidth = 6; g.strokeRect(3, 3, N - 6, N - 6);
  // The cuts: each goes along the line from the bore to the edge, with its middle on the ring.
  g.lineCap = 'butt';
  const ring = o.ring / 2 * k, half = o.cut / 2 * k;
  for (let i = 0; i < o.cuts; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / o.cuts, ux = Math.cos(a), uy = Math.sin(a);
    g.strokeStyle = 'rgba(6,5,4,0.95)'; g.lineWidth = 9; g.beginPath(); g.moveTo(c + ux * (ring - half), c + uy * (ring - half)); g.lineTo(c + ux * (ring + half), c + uy * (ring + half)); g.stroke();
    g.strokeStyle = 'rgba(226,220,208,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(c + ux * (ring - half) + 5, c + uy * (ring - half) + 2); g.lineTo(c + ux * (ring + half) + 5, c + uy * (ring + half) + 2); g.stroke();
  }
  // The bore: a round black hole, with a thin light edge at its lower right.
  g.strokeStyle = 'rgba(226,220,208,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(c + 2, c + 2, o.hole / 2 * k, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#000'; g.beginPath(); g.arc(c, c, o.hole / 2 * k, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
// The round picture of the look through the glass of the theodolite, down the bore in the plug. "g" is the context of a square canvas, "o" is the object of the glass,
// "picture" is 1 or 2, and "t" is the time in seconds. The view draws it again in each frame, because the dust drifts and the light flickers.
// Picture 1: black, with a faint grey ring at the edge (the wall of the bore) and pale dust that drifts from the middle to the edge.
// Picture 2: the same, and in the middle a small patch of stone floor in the light of the lantern, with one plinth, one sleeping figure and a tally of the builders.
// Since world 35 the glass turns: "pan" goes from -1 (left) to 1 (right). The things below are on one strip, 3 times as wide as the round picture,
// and the picture shows the part of the strip that the pan selects. At a pan of 0, the picture is that of world 34. The ring and the dust do not move with the pan.
// Since world 45, "shade" is the dark band that passes one time (see shadeOf() in core.js), or null. It lies on the strip, so it moves with the pan.
// Each thing below it has a part of its brightness. The ring and the dust are drawn after it, so the band does not touch them.
function glassPicture(g, o, picture, t, pan = 0, shade = null) {
  const N = o.size || 512, c = N / 2;
  g.save();
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  g.beginPath(); g.arc(c, c, c - 1, 0, Math.PI * 2); g.clip();
  if (picture === 2) {
    // The light of the lantern flickers a little, as its flame does. Two slow waves give a number from -1 to 1.
    const wave = Math.sin(t * 7.3) * 0.6 + Math.sin(t * 13.1 + 1.7) * 0.4, light = 1 - (o.flicker || 0.07) * (0.5 + 0.5 * wave);
    g.globalAlpha = light;
    // The strip moves against the pan: a pan to the right shows the things at the right.
    g.save();
    g.translate(-Math.max(-1, Math.min(1, pan)) * N, 0);
    // One plinth with its patch of floor, its shadow, its sleeper and its tally. "dx" moves it on the strip, "total" is the number of strokes,
    // "bright" is its part of the full brightness, and "far" makes its shadow longer.
    const stand = (dx, total, bright, far) => {
    g.save();
    g.translate(dx, 0);
    g.globalAlpha = light * bright;
    // The patch of floor: the colour of the lantern in its middle, and black at its edge.
    const R = (o.patch || 300) / 2, grad = g.createRadialGradient(c, c + 26, 4, c, c + 26, R);
    grad.addColorStop(0, o.color || '#ffb060'); grad.addColorStop(0.3, '#b5722f'); grad.addColorStop(0.65, '#3d2410'); grad.addColorStop(1, '#000000');
    g.fillStyle = grad; g.beginPath(); g.arc(c, c + 26, R, 0, Math.PI * 2); g.fill();
    // Joints of the stone floor, weak.
    g.strokeStyle = 'rgba(20,12,6,0.45)'; g.lineWidth = 2;
    for (const y of [c + 6, c + 52, c + 98]) { g.beginPath(); g.moveTo(c - R, y); g.lineTo(c + R, y); g.stroke(); }
    const [pw, ph] = o.plinth || [90, 50], [bw, bh] = o.body || [50, 80], hr = (o.head || 44) / 2;
    const px = c - pw / 2, py = c + 34, lid = 12;
    // The long dark shadow, from the plinth and the figure to the lower left. The lamp is at the upper right, out of the picture.
    g.fillStyle = 'rgba(0,0,0,0.78)';
    g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px + pw, py + ph); g.lineTo(px + pw - 150 * far, py + ph + 96 * far); g.lineTo(px - 150 * far, py + ph + 96 * far); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(c - bw / 2, py + ph); g.lineTo(c + bw / 2, py + ph); g.lineTo(c + bw / 2 - 196 * far, py + ph + 124 * far); g.lineTo(c - bw / 2 - 196 * far, py + ph + 124 * far); g.closePath(); g.fill();
    // The figure: a short body and a round ball as its head, of grey stone. It is seen from the front. It stands on the plinth.
    const by = py - lid - bh;
    g.fillStyle = '#8a8378'; g.fillRect(c - bw / 2, by, bw, bh);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(c - bw / 2, by, bw * 0.28, bh);
    g.fillStyle = '#958e82'; g.beginPath(); g.arc(c, by - hr + 5, hr, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.26)'; g.beginPath(); g.arc(c, by - hr + 5, hr, Math.PI * 0.55, Math.PI * 1.45); g.fill();
    // The closed eye: a dark arc that hangs down, with lashes. It does not open.
    g.strokeStyle = '#1a1612'; g.lineWidth = 2.6; g.lineCap = 'round';
    const ex = c, ey = by - hr + 3, half = hr * 0.52;
    g.beginPath(); g.moveTo(ex - half, ey); g.quadraticCurveTo(ex, ey + half * 0.9, ex + half, ey); g.stroke();
    g.lineWidth = 2;
    const lashes = o.lashes || 3;
    for (let i = 0; i < lashes; i++) { const u = (i + 1) / (lashes + 1), lx = ex - half + half * 2 * u, ly = ey + half * 0.9 * 2 * u * (1 - u); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (u - 0.5) * 5, ly + 5); g.stroke(); }
    // The plinth: a block of lighter stone, seen from the front and a little from above. Its top is a narrow band.
    g.fillStyle = '#b3ab9c'; g.beginPath(); g.moveTo(px + 8, py - lid); g.lineTo(px + pw - 8, py - lid); g.lineTo(px + pw, py); g.lineTo(px, py); g.closePath(); g.fill();
    g.fillStyle = '#9c9486'; g.fillRect(px, py, pw, ph);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(px, py, pw * 0.22, ph);
    // The tally on the front of the plinth, in the style of the builders: dark cuts with a light edge, each exactly straight.
    const high = o.stroke || 14, gap = 6, ups = (o.group || 5) - 1, pitch = gap * ups + 12, top = py + (ph - high) / 2;
    const cut = (ax, ay, bx, b2) => {
      g.lineCap = 'butt';
      g.strokeStyle = '#0d0b09'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, b2); g.stroke();
      g.strokeStyle = '#e4dccb'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + 1.8, ay + 0.6); g.lineTo(bx + 1.8, b2 + 0.6); g.stroke();
    };
    const groups = Math.floor(total / (ups + 1)), loose = total - groups * (ups + 1), span = groups * pitch + Math.max(0, loose - 1) * gap, x0 = c - span / 2;
    for (let n = 0; n < groups; n++) {
      for (let j = 0; j < ups; j++) cut(x0 + n * pitch + j * gap, top, x0 + n * pitch + j * gap, top + high);
      cut(x0 + n * pitch - 3.6, top + high - 2, x0 + n * pitch + (ups - 1) * gap + 3.6, top + 2);
    }
    for (let j = 0; j < loose; j++) cut(x0 + groups * pitch + j * gap, top, x0 + groups * pitch + j * gap, top + high);
    g.restore();
    };
    // Left, at a pan of -1: a second plinth of the same size, with less light, a longer shadow and its own tally. Left of it, the strip is black.
    // Between the two plinths, the floor is dim, warm stone with no thing on it. The dim floor ends at the edge of the middle picture.
    if (o.left) {
      g.globalAlpha = light;
      const dim = g.createRadialGradient(-110, c + 30, 2, -110, c + 30, 110);
      dim.addColorStop(0, 'rgba(70,40,18,0.55)'); dim.addColorStop(1, 'rgba(70,40,18,0)');
      g.fillStyle = dim; g.fillRect(-220, c - 40, 220, 140);
      stand(-N, o.left.tally, o.left.bright, o.left.shadow);
    }
    // Middle, at a pan of 0: the plinth of world 34.
    stand(0, o.tally || 7, 1, 1);
    // Right, at a pan of 1: the source of the light. The floor is most bright here.
    if (o.right) {
      const Q = o.right, X = c + N, floor = c + 98;
      g.globalAlpha = light;
      const warm = g.createRadialGradient(X + 10, c + 60, 4, X + 10, c + 60, 248);
      warm.addColorStop(0, '#ffcf8a'); warm.addColorStop(0.14, o.color || '#ffb060'); warm.addColorStop(0.42, '#b5722f'); warm.addColorStop(0.74, '#3d2410'); warm.addColorStop(1, '#000000');
      g.fillStyle = warm; g.beginPath(); g.arc(X + 10, c + 60, 248, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(20,12,6,0.4)'; g.lineWidth = 2;
      for (const y of [c + 6, c + 52, c + 98, c + 144]) { g.beginPath(); g.moveTo(X - 230, y); g.lineTo(X + 250, y); g.stroke(); }
      // The grey bedroll lies behind the lantern, with a rolled end at its left. It is empty: no thing is on it.
      const bx = X - Q.bedroll / 2 - 10, bt = c - 2;
      g.fillStyle = '#7d7a74'; g.fillRect(bx, bt, Q.bedroll, 30);
      g.fillStyle = 'rgba(255,220,170,0.16)'; g.fillRect(bx, bt, Q.bedroll, 7);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(bx, bt + 24, Q.bedroll, 6);
      g.fillStyle = '#8d8a84'; g.beginPath(); g.arc(bx, bt + 13, 19, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(40,36,30,0.7)'; g.lineWidth = 2; g.beginPath(); g.arc(bx, bt + 13, 11, 0.4, Math.PI * 1.9); g.stroke();
      g.beginPath(); g.arc(bx, bt + 13, 5, 1.2, Math.PI * 2.4); g.stroke();
      // Her coal dish (world 54) stays at its place, left of the lantern: dark brass in the warm light, with a dull grey lump and no glow.
      // Coal glows only in the dark.
      if (o.coal) {
        const K = o.coal, dxc = X + 10 - K.shift * N, [dw, dh] = K.dish;
        g.fillStyle = '#6d5626'; g.beginPath(); g.moveTo(dxc - dw / 2, floor - dh); g.lineTo(dxc + dw / 2, floor - dh); g.lineTo(dxc + dw / 2 - 7, floor); g.lineTo(dxc - dw / 2 + 7, floor); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,214,150,0.25)'; g.fillRect(dxc - dw / 2, floor - dh, dw, 2);
        g.fillStyle = '#55524d'; g.beginPath(); g.ellipse(dxc, floor - dh - K.lump * 0.25, K.lump / 2, K.lump * 0.38, 0, 0, Math.PI * 2); g.fill();
      }
      // The brass lantern stands on the floor in front of the bedroll: a base, two posts, a roof and a ring, with a bright flame in the cage.
      const lx = X + 10, lh = Q.lantern, top = floor - lh;
      g.fillStyle = '#b08a3c'; g.fillRect(lx - 16, floor - 5, 32, 5);
      g.fillStyle = 'rgba(255,201,138,0.3)'; g.fillRect(lx - 12, top + 16, 24, lh - 21);
      g.fillStyle = '#8f6e2c'; g.fillRect(lx - 13, top + 16, 3, lh - 21); g.fillRect(lx + 10, top + 16, 3, lh - 21);
      g.fillStyle = '#b08a3c'; g.beginPath(); g.moveTo(lx - 17, top + 16); g.lineTo(lx, top + 5); g.lineTo(lx + 17, top + 16); g.closePath(); g.fill();
      g.strokeStyle = '#b08a3c'; g.lineWidth = 2; g.beginPath(); g.arc(lx, top + 3, 4, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(lx, floor - lh * 0.42, 4, 9, 0, 0, Math.PI * 2); g.fill();
      // The soft warm glow around the flame.
      g.globalCompositeOperation = 'lighter';
      const glow = g.createRadialGradient(lx, floor - lh * 0.42, 2, lx, floor - lh * 0.42, Q.glow / 2);
      glow.addColorStop(0, 'rgba(255,200,120,0.6)'); glow.addColorStop(0.35, 'rgba(255,170,90,0.22)'); glow.addColorStop(1, 'rgba(255,150,60,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(lx, floor - lh * 0.42, Q.glow / 2, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'source-over';
      // On the floor in front of the lantern: chalk from her hand, white, with no words and no arrow. An open eye with a round iris and a round pupil
      // looks up at the glass, and short strokes are to its right. Each line is drawn 2 times with a small shift, as chalk. The shifts are fixed: the chalk does not move.
      const ex = X - 6, ey = c + 150, half = Q.eye / 2;
      g.lineCap = 'round';
      for (const [sx, sy, alpha] of [[0, 0, 0.78], [1.3, -0.9, 0.5]]) {
        g.strokeStyle = `rgba(236,232,220,${alpha})`; g.lineWidth = 3;
        g.beginPath(); g.moveTo(ex - half + sx, ey + sy); g.quadraticCurveTo(ex + sx, ey - half * 0.95 + sy, ex + half + sx, ey + sy); g.quadraticCurveTo(ex + sx, ey + half * 0.95 + sy, ex - half + sx, ey + sy); g.stroke();
        g.beginPath(); g.arc(ex + sx, ey + sy, half * 0.34, 0, Math.PI * 2); g.stroke();
        for (let i = 0; i < (Q.strokes || 2); i++) { const x = ex + half + 16 + i * 13; g.beginPath(); g.moveTo(x + 2 + sx, ey - 13 + sy); g.lineTo(x - 2 + sx, ey + 13 + sy); g.stroke(); }
      }
      g.fillStyle = 'rgba(236,232,220,0.85)'; g.beginPath(); g.arc(ex, ey, half * 0.14, 0, Math.PI * 2); g.fill();
    }
    // The shadow of a person who walks past the lamp: a dark band with soft edges, from the top of the strip to its foot. It is a little wider at the foot.
    // It is black with a part of full cover, so each thing below it keeps the part "dim" of its brightness. No figure shows.
    if (shade) {
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const mid = c + shade.x * N, cover = 1 - shade.dim, rows = 16, rh = N / rows;
      for (let r = 0; r < rows; r++) {
        const w = shade.wide * N * (shade.top + (1 - shade.top) * (r + 0.5) / rows), band = g.createLinearGradient(mid - w / 2, 0, mid + w / 2, 0);
        band.addColorStop(0, 'rgba(0,0,0,0)'); band.addColorStop(0.32, `rgba(0,0,0,${cover})`); band.addColorStop(0.68, `rgba(0,0,0,${cover})`); band.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = band; g.fillRect(mid - w / 2, r * rh, w, rh + 0.5);
      }
    }
    g.restore();
    g.globalAlpha = 1;
  }
  // Before the lantern is below (world 54): the strip is black, apart from her coal. Coal glows in the dark, and its light is steady: nothing flickers here.
  // The places are those of the later picture: the floor line, the bedroll, the place of the lantern and the place of her chalk sign. No plinth and no sleeper show.
  if (picture !== 2 && o.coal && o.right) {
    const K = o.coal, Q = o.right, X = c + N, floor = c + 98, [dw, dh] = K.dish, [pw, ph] = K.patch;
    const rgb = [parseInt(K.color.slice(1, 3), 16), parseInt(K.color.slice(3, 5), 16), parseInt(K.color.slice(5, 7), 16)].join(','), dxc = X + 10 - K.shift * N, ly = floor - dh - K.lump * 0.25;
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.translate(-Math.max(-1, Math.min(1, pan)) * N, 0);
    // The haze on the floor line, in the last quarter of the middle picture: it grows toward the right edge, and it goes on to the patch of floor.
    const hx = N * (1 - K.quarter), haze = g.createLinearGradient(hx, 0, N, 0);
    haze.addColorStop(0, `rgba(${rgb},0)`); haze.addColorStop(1, `rgba(${rgb},${K.haze})`);
    g.fillStyle = haze; g.fillRect(hx, floor - 14, N - hx, 28);
    const on = g.createLinearGradient(N, 0, dxc - pw / 2 + 30, 0);
    on.addColorStop(0, `rgba(${rgb},${K.haze})`); on.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = on; g.fillRect(N, floor - 14, dxc - pw / 2 + 30 - N, 28);
    // The patch of floor below the dish: a flat, dim shape in blue-green, dark at its edge.
    g.save();
    g.translate(dxc, floor + 8); g.scale(1, ph / pw);
    const patch = g.createRadialGradient(0, 0, 4, 0, 0, pw / 2);
    patch.addColorStop(0, `rgba(${rgb},0.3)`); patch.addColorStop(0.55, `rgba(${rgb},0.12)`); patch.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = patch; g.beginPath(); g.arc(0, 0, pw / 2, 0, Math.PI * 2); g.fill();
    g.restore();
    // The rolled end of the grey bedroll, at a part of its later brightness. The rest of the bedroll is black. It is empty.
    const bx = X - Q.bedroll / 2 - 10, bt = c - 2;
    g.globalAlpha = K.roll;
    g.fillStyle = '#8d8a84'; g.beginPath(); g.arc(bx, bt + 13, 19, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(40,36,30,0.7)'; g.lineWidth = 2; g.beginPath(); g.arc(bx, bt + 13, 11, 0.4, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(bx, bt + 13, 5, 1.2, Math.PI * 2.4); g.stroke();
    g.globalAlpha = 1;
    // The dish: dark brass, with a thin line of the glow at its rim. The lump in it glows blue-green.
    g.fillStyle = '#3a2f18'; g.beginPath(); g.moveTo(dxc - dw / 2, floor - dh); g.lineTo(dxc + dw / 2, floor - dh); g.lineTo(dxc + dw / 2 - 7, floor); g.lineTo(dxc - dw / 2 + 7, floor); g.closePath(); g.fill();
    g.fillStyle = `rgba(${rgb},0.45)`; g.fillRect(dxc - dw / 2, floor - dh, dw, 2);
    g.fillStyle = K.color; g.beginPath(); g.ellipse(dxc, ly, K.lump / 2, K.lump * 0.38, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(210,255,240,0.55)'; g.beginPath(); g.ellipse(dxc - 2, ly - 1, K.lump * 0.2, K.lump * 0.13, 0, 0, Math.PI * 2); g.fill();
    // The round glow around the lump, at a part of the brightness of the coal on the survey table.
    g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(dxc, ly, 2, dxc, ly, K.glow / 2);
    glow.addColorStop(0, `rgba(${rgb},${K.part})`); glow.addColorStop(0.35, `rgba(${rgb},${K.part * 0.35})`); glow.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = glow; g.beginPath(); g.arc(dxc, ly, K.glow / 2, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    // Her sign in coal, at the place of the later chalk sign: an open eye with a round iris and a round pupil, which looks up at the glass, and short strokes
    // to its right. Each line is drawn 2 times with a small shift: an unsteady hand. The shifts are fixed. No words and no arrow.
    const ex = X - 6, ey = c + 150, half = K.eye / 2;
    g.lineCap = 'round';
    for (const [sx, sy, part] of [[0, 0, 1], [1.4, -1, 0.55]]) {
      g.strokeStyle = `rgba(${rgb},${K.sign * part})`; g.lineWidth = 3;
      g.beginPath(); g.moveTo(ex - half + sx, ey + sy); g.quadraticCurveTo(ex + sx, ey - half * 0.95 + sy, ex + half + sx, ey + sy); g.quadraticCurveTo(ex + sx, ey + half * 0.95 + sy, ex - half + sx, ey + sy); g.stroke();
      g.beginPath(); g.arc(ex + sx, ey + sy, half * 0.34, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < K.strokes; i++) { const x = ex + half + 16 + i * K.apart; g.beginPath(); g.moveTo(x + 2 + sx, ey - K.long / 2 + sy); g.lineTo(x - 2 + sx, ey + K.long / 2 + sy); g.stroke(); }
    }
    g.fillStyle = `rgba(${rgb},${K.sign})`; g.beginPath(); g.arc(ex, ey, half * 0.14, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // The dust in the bore: pale points that drift slowly from the middle to the edge. Each has its own direction and its own time.
  const n = o.dust || 12;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963 + 0.7, u = (t * (0.035 + 0.012 * (i % 5)) + i * 0.6180339) % 1, r = u * (c - 14);
    g.fillStyle = `rgba(214,210,200,${(0.16 + 0.3 * u) * (1 - u ** 6)})`;
    g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 1.2 + 1.6 * u, 0, Math.PI * 2); g.fill();
  }
  // The wall of the bore: a faint grey ring at the edge of the picture.
  g.strokeStyle = 'rgba(120,118,112,0.32)'; g.lineWidth = 12; g.beginPath(); g.arc(c, c, c - 8, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(60,58,54,0.5)'; g.lineWidth = 4; g.beginPath(); g.arc(c, c, c - 18, 0, Math.PI * 2); g.stroke();
  g.restore();
}
// The mark on the back of an actor: a tally in the style of the builders, as the tally of the shaft. Dark cuts with a light edge, each exactly straight.
// "a" is the actor of MAP.actors. The canvas has 2000 points for each metre. It is transparent between the cuts.
// The left of the canvas is the left as the adventurer sees the back of the figure.
function backMark(a) {
  const K = a.mark, k = 2000, W = Math.round(K.wide * k), H = Math.round(K.tall * k);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, W, H);
  g.lineCap = 'butt';
  // One cut: a dark line, and a thin light line at its right side and below it, as an edge that takes the light.
  const cut = (ax, ay, bx, by) => {
    g.strokeStyle = 'rgba(4,4,4,0.95)'; g.lineWidth = 9; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = 'rgba(214,208,196,0.95)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(ax + 5.6, ay + 2); g.lineTo(bx + 5.6, by + 2); g.stroke();
  };
  const top = H / 2 - K.high * k / 2, foot = H / 2 + K.high * k / 2;
  for (const s of C.markOf(a)) {
    // A stroke across a group goes from the lower left to the upper right.
    if (s.cross) cut(W / 2 + s.x0 * k, foot - 10, W / 2 + s.x1 * k, top + 10);
    else cut(W / 2 + s.x * k, top, W / 2 + s.x * k, foot);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
// The tally that is cut into a face of a shaft, in the style of the builders: dark cuts with a light edge, each exactly straight. No stroke is rough.
// "p" is the shaft of MAP.shafts. The canvas has 400 points for each metre: its width is the width of the face, and its height is the depth of the shaft below the floor.
// The canvas is transparent between the cuts. The left of the canvas is the left as the adventurer sees the face.
function shaftCuts(p, wide) {
  const K = p.cuts, k = 400, W = Math.round(wide * k), H = Math.round(p.down * k);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, W, H);
  g.lineCap = 'butt';
  // One cut: a dark line, and a thin light line at its right side and below it, as an edge that takes the light.
  const cut = (ax, ay, bx, by) => {
    g.strokeStyle = 'rgba(4,4,4,0.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = 'rgba(214,208,196,0.95)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ax + 2.6, ay + 1); g.lineTo(bx + 2.6, by + 1); g.stroke();
  };
  const ups = K.group - 1, span = (K.groups - 1) * K.pitch + (ups - 1) * K.gap, left = (wide - span) / 2;
  for (const row of C.cutRows(p)) {
    const top = row.depth * k, foot = (row.depth + K.high) * k;
    for (let n = 0; n < row.full + (row.loose ? 1 : 0); n++) {
      const x0 = (left + n * K.pitch) * k, count = n < row.full ? ups : row.loose;
      for (let j = 0; j < count; j++) cut(x0 + j * K.gap * k, top, x0 + j * K.gap * k, foot);
      // The last stroke of a full group goes across the others, from the lower left to the upper right.
      if (n < row.full) cut(x0 - K.gap * k * 0.6, foot - 5, x0 + (ups - 1) * K.gap * k + K.gap * k * 0.6, top + 5);
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
// A pale smear of chalk dust on the floor: soft in the middle, with no edge.
function chalkDust(g, size) {
  const c = size / 2, grad = g.createRadialGradient(c, c, 1, c, c, c), r = noise(149);
  grad.addColorStop(0, 'rgba(236,232,220,0.55)'); grad.addColorStop(0.55, 'rgba(236,232,220,0.3)'); grad.addColorStop(1, 'rgba(236,232,220,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; g.fillRect(r() * size, r() * size, 1 + r() * 3, 1 + r() * 3); }
}
// An orange glow for an open eye.
function emberSprite(g, size) {
  const c = size / 2, grad = g.createRadialGradient(c, c, 1, c, c, c);
  grad.addColorStop(0, 'rgba(255,170,70,0.7)'); grad.addColorStop(0.4, 'rgba(255,110,20,0.28)'); grad.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
}

// Wooden planks, for the floor and the steps of a pit.
function woodPlanks(g, size) {
  const r = noise(113), n = 5, w = size / n;
  g.fillStyle = '#2a1c10'; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    const tone = 70 + Math.floor(r() * 30);
    g.fillStyle = `rgb(${tone + 28},${tone + 4},${tone - 26})`;
    g.fillRect(i * w + 2, 0, w - 4, size);
    g.fillStyle = 'rgba(30,18,8,0.35)';
    for (let k = 0; k < 6; k++) g.fillRect(i * w + 4 + r() * (w - 10), r() * size, 2, 20 + r() * 60);
  }
  speckle(g, size, r, 3000, 0.05);
}
// A stone door with three iron bands and rivets. One texture covers the door.
function ironDoor(g, size) {
  const r = noise(127);
  g.fillStyle = '#5d5a55'; g.fillRect(0, 0, size, size);
  speckle(g, size, r, 9000, 0.07);
  for (const y of [0.14, 0.5, 0.86]) {
    g.fillStyle = '#1b1713'; g.fillRect(0, size * y - size * 0.045, size, size * 0.09);
    g.fillStyle = '#3a342c';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(size * (0.08 + i * 0.168), size * y, size * 0.016, 0, Math.PI * 2); g.fill(); }
  }
}
// A wooden door with two iron bands and rivets. One texture covers the door. The planks go from the top to the foot.
// The bands and the rivets have the colours of the iron on the stone door of the Draught Room.
function woodDoor(g, size) {
  woodPlanks(g, size);
  for (const y of [0.25, 0.75]) {
    g.fillStyle = '#1b1713'; g.fillRect(0, size * y - size * 0.04, size, size * 0.08);
    g.fillStyle = '#3a342c';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(size * (0.08 + i * 0.168), size * y, size * 0.016, 0, Math.PI * 2); g.fill(); }
  }
}
// Veins of coal that glow blue-green: thin lines that branch. The area between the lines is transparent.
function coalVeins(g, size) {
  const r = noise(139);
  g.clearRect(0, 0, size, size);
  g.lineCap = 'round';
  for (let v = 0; v < 5; v++) {
    let x = size * (0.15 + r() * 0.7), y = size * 0.02;
    while (y < size * 0.98) {
      const nx = x + (r() - 0.5) * size * 0.16, ny = y + size * (0.05 + r() * 0.08);
      // The lines are thick, so that the adventurer sees them from the other side of the room.
      for (const [lw, style] of [[26, 'rgba(60,230,190,0.22)'], [9, 'rgba(150,255,225,0.95)']]) { g.lineWidth = lw; g.strokeStyle = style; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); }
      if (r() < 0.3) { g.lineWidth = 5; g.strokeStyle = 'rgba(120,250,215,0.85)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * size * 0.3, y + size * 0.07); g.stroke(); }
      x = Math.max(size * 0.05, Math.min(size * 0.95, nx)); y = ny;
    }
  }
}

// The carving on the stone plug of the shaft: the edge of an arch, and three wavy lines from the top to the foot, for a draught.
// Each dark line has a light edge beside it, as a cut in stone has. The area between the lines is transparent.
function draughtLines(g, size) {
  g.clearRect(0, 0, size, size);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [shift, style, lw] of [[3, 'rgba(190,180,165,0.5)', 5], [0, 'rgba(14,12,10,0.92)', 7]]) {
    g.save(); g.translate(shift, shift);
    g.strokeStyle = style; g.lineWidth = lw;
    // The edge of the arch: two sides and a round top.
    g.beginPath(); g.moveTo(10, size); g.lineTo(10, size * 0.28); g.quadraticCurveTo(size / 2, -size * 0.12, size - 10, size * 0.28); g.lineTo(size - 10, size); g.stroke();
    for (const x of [0.3, 0.5, 0.7]) {
      g.beginPath();
      for (let k = 0; k <= 40; k++) { const y = size * (0.24 + 0.68 * k / 40), px = size * x + Math.sin(k / 40 * Math.PI * 5) * size * 0.035; if (k) g.lineTo(px, y); else g.moveTo(px, y); }
      g.stroke();
    }
    g.restore();
  }
}
// Daylight in a door frame: warm white-gold light, brighter in the middle and softer at the edges. It has no sky and no other detail.
function daylight(g, size) {
  g.fillStyle = '#f3d9a0'; g.fillRect(0, 0, size, size);
  const c = size / 2, grad = g.createRadialGradient(c, c * 0.95, size * 0.05, c, c, size * 0.75);
  grad.addColorStop(0, 'rgba(255,253,240,1)'); grad.addColorStop(0.45, 'rgba(255,241,205,0.95)'); grad.addColorStop(1, 'rgba(240,205,140,0)');
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
}

// A box whose texture has the same scale on each face: "tile" metres for one texture.
function boxGeometry(w, h, d, tile) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  return geo;
}
function planeGeometry(w, d, tile) {
  const geo = new THREE.PlaneGeometry(w, d);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
  return geo;
}


/* ---------- The numbers of the light ---------- */
// One table holds each number that sets how bright the world is. "power" is how bright a lamp is, and "fall" is how fast its light gets weak with the distance: 2 is the law of nature.
// The rooms are small, so a smaller number is in use. With 2, the wall near a lamp gets all its light, and the rest of the room stays black.
const LIGHT = {
  tone: THREE.ACESFilmicToneMapping,
  // The exposure: "base" is its value where the light is "level". "power" says how much the eye adapts: 0 is not at all, and 1 is fully.
  exposure: { base: 1.5, level: 3, power: 0.35, min: 0.7, max: 2.4, fill: 4, toLight: 2.2, toDark: 0.55 },
  // The fill light: the colour and the part of its own colour that a material gives back, in a place with lamps and in a dark place.
  // "less" is the part that goes away in the dark of MAP.dark.
  fill: { warm: 0xffe2c4, cool: 0x9db4dc, lit: 0.2, dark: 0.11, less: 0.3 },
  hemi: 0.08,
  darkStone: 0xc8c8c8,
  // "ember": the colour of the red ember of a dead torch. It has its own light, with a weak bloom in a dark view, and it puts no light on the room.
  torch: { color: 0xffa85c, power: 12, fall: 1.4, reach: 18, flicker: 0.14, ember: 0xe23a12 },
  // The lantern. Its colour and its flicker come from the map (the "model" of the lantern).
  // "bar" is the width of the thing in each post of the lantern that makes a shadow. "soft" is how wide the edge of a shadow of the lantern is, and "map" is the size of its shadow picture.
  lamp: { carried: 9, standing: 4.5, fall: 1.2, reach: 1.6, weight: 0.6, bar: 0.002, soft: 4, map: 256 },
  day: { power: 2.2, fall: 1.5, reach: 1.4, weight: 4 },
  glow: { power: 1.2 },
  veins: 2,
  // The lump of coal on a table: a lamp of its own. It is weak, but it is the only lamp in its room.
  lump: { power: 2.4, fall: 1.3, reach: 2 },
  // The coal: its colour, and how much of it shows. The exposure is high in the dark, so the coal has less than its full colour.
  coal: { color: 0x2fae90, seam: 0.8, vein: 0.8 },
  // The bloom. A thing blooms when its light after the exposure is more than "limit". "strength" is the part of the bloom in the picture.
  // "cap" is the most light that one point gives to the bloom: the brass of the lantern is 9 cm from its flame, and it must not fill the view with glare.
  bloom: { strength: 0.3, limit: 1.1, knee: 0.3, cap: 3, spread: 1, levels: 5 },
  shadow: { soft: 1.5, bias: -0.003, normalBias: 0.03 },
  // The lamp of the eye of the Listener: pale blue while it is awake, and dim amber while the plate holds it. Its strength and its reach come from the map.
  // "shadow": with false, the lamp makes no shadow, for a slow graphics card. Then it is on only while no wall is between it and the adventurer.
  eye: { awake: 0x9fd0ff, held: 0xc98a3a, shadow: true },
};

export function mount(root, api) {
  const stage = el('div', 'stage');
  const hint = el('p', 'hud hint');
  const line = el('p', 'hud version');
  // The shell gives the style of "hud hint". The view sets the other styles through the style object, which the content security policy permits.
  // Since world 58 the start line has a second line below it: the key of the field sheet.
  const intro = el('p', 'hud hint', [C.MAP.intro, C.MAP.sheet && C.MAP.sheet.hint].filter(Boolean).join('\n'));
  Object.assign(intro.style, { bottom: 'auto', top: '64px', whiteSpace: 'pre-line' });
  // The compass: a strip at the top of the view. The marks move across it when the adventurer turns. The pointer in the middle is the direction of the look.
  const compassDef = (C.MAP.hud || []).find(h => h.kind === 'compass');
  const COMPASS_W = 260, POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const compass = el('div', 'hud');
  Object.assign(compass.style, {
    left: '50%', top: '12px', transform: 'translateX(-50%)', width: COMPASS_W + 'px', maxWidth: 'calc(100% - 24px)', height: '38px', overflow: 'hidden',
    background: 'rgba(10,8,6,.55)', border: '1px solid rgba(214,190,140,.45)', borderRadius: '6px', fontSize: '14px', color: '#e9dfc8',
  });
  compass.setAttribute('aria-hidden', 'true');
  compass.hidden = true;
  const compassMarks = [];
  if (compassDef) {
    const stepDeg = Math.max(5, compassDef.step || 15);
    for (let a = 0; a < 360; a += stepDeg) {
      const name = a % 45 === 0 ? POINTS[a / 45] : '', main = a % 90 === 0;
      const mark = el('span');
      Object.assign(mark.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '100%' });
      const tick = el('span');
      Object.assign(tick.style, { position: 'absolute', left: '-1px', bottom: '0', width: '2px', height: main ? '11px' : name ? '8px' : '5px', background: 'rgba(233,223,200,.75)' });
      mark.append(tick);
      let label = null;
      if (name) {
        label = el('span', '', name);
        Object.assign(label.style, { position: 'absolute', left: '-20px', top: '3px', width: '40px', textAlign: 'center', fontWeight: main ? '700' : '400', fontSize: main ? '15px' : '11px', lineHeight: '18px', color: main ? '#f3ead6' : 'rgba(233,223,200,.75)' });
        mark.append(label);
      }
      compass.append(mark);
      compassMarks.push({ a, mark, tick, label, lit: null });
    }
    const pointer = el('span');
    Object.assign(pointer.style, { position: 'absolute', left: '50%', top: '0', width: '2px', height: '6px', marginLeft: '-1px', background: '#ffffff' });
    compass.append(pointer);
  }
  function showCompass() {
    compass.hidden = !(compassDef && running);
    if (compass.hidden) return;
    const w = compass.clientWidth || COMPASS_W, perDeg = w / (compassDef.span || 120), h = C.heading(S.yaw);
    // The mark of an open eye is orange. The mark for north is white, and the other marks are pale.
    const open = (C.MAP.puzzle ? C.MAP.puzzle.order.slice(0, S.puzzle ? S.puzzle.n : 0) : []).map(d => (C.MAP.eyes.find(e => e.dir === d) || {}).heading);
    for (const k of compassMarks) {
      const lit = open.includes(k.a);
      if (k.label && k.a % 90 === 0 && lit !== k.lit) {
        k.lit = lit;
        k.label.style.color = lit ? '#ff8a2a' : k.a === 0 ? '#ffffff' : '#f3ead6';
        k.label.style.textShadow = lit ? '0 0 8px #ff6a00, 0 1px 3px #000' : '';
        k.tick.style.background = lit ? '#ff8a2a' : k.a === 0 ? '#ffffff' : 'rgba(233,223,200,.75)';
      }
      // The angle from the look direction to the mark, from -180 to 180. A positive angle is to the right.
      const d = ((k.a - h + 540) % 360) - 180, x = w / 2 + d * perDeg;
      const on = x > -20 && x < w + 20;
      k.mark.style.display = on ? '' : 'none';
      if (on) k.mark.style.transform = `translateX(${x.toFixed(1)}px)`;
    }
  }
  const prompt = el('p', 'hud hint');
  Object.assign(prompt.style, { bottom: '96px', fontWeight: '600' });
  const panel = el('div', 'hud');
  Object.assign(panel.style, {
    left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 'min(560px, 82%)', maxHeight: '82%', overflow: 'hidden', boxSizing: 'border-box',
    padding: '26px 34px 20px', background: 'linear-gradient(160deg, #ecdcb2, #d9c391 70%, #c9b07c)', color: '#2e2013',
    border: '1px solid #7a6238', borderRadius: '4px', boxShadow: '0 12px 48px rgba(0,0,0,.75), inset 0 0 46px rgba(110,78,30,.38)',
    textShadow: 'none', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '18px', lineHeight: '1.5',
  });
  // The look through a glass: a black screen with one round picture in its middle, and "F: Close" below it. The compass stays above it.
  // The picture is a canvas that the view draws again in each frame while the look is open. Its width is a part of the height of the view.
  const scope = el('div', 'hud');
  Object.assign(scope.style, { left: '0', top: '0', width: '100%', height: '100%', background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' });
  const scopeCanvas = document.createElement('canvas');
  scopeCanvas.width = scopeCanvas.height = 512;
  scopeCanvas.setAttribute('role', 'img');
  scopeCanvas.style.borderRadius = '50%';
  const scopeFoot = el('p', '', 'F: Close');
  Object.assign(scopeFoot.style, { margin: '0', fontSize: '13px', opacity: '0.7', fontFamily: 'system-ui, sans-serif', color: '#ece7dc', textShadow: 'none' });
  scope.append(scopeCanvas, scopeFoot);
  // The field sheet in a run (world 58): a parchment panel in the middle of the view, with the title, the drawing and "M: Close". The compass stays above it.
  const sheetBox = el('div', 'hud');
  Object.assign(sheetBox.style, {
    left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 'min(680px, 88%)', maxHeight: '86%', overflow: 'hidden', boxSizing: 'border-box',
    padding: '18px 20px 12px', background: 'linear-gradient(160deg, #ecdcb2, #d9c391 70%, #c9b07c)', color: '#2e2013',
    border: '1px solid #7a6238', borderRadius: '4px', boxShadow: '0 12px 48px rgba(0,0,0,.75), inset 0 0 46px rgba(110,78,30,.38)',
    textShadow: 'none', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '18px', lineHeight: '1.5',
  });
  const sheetTitle = el('p', '', (C.MAP.sheet && C.MAP.sheet.title) || '');
  Object.assign(sheetTitle.style, { margin: '0 0 8px', fontWeight: '600' });
  const sheetHold = el('div');
  const sheetFoot = el('p', '', (C.MAP.sheet && C.MAP.sheet.close) || '');
  Object.assign(sheetFoot.style, { margin: '10px 0 0', fontSize: '13px', opacity: '0.7', fontFamily: 'system-ui, sans-serif', textAlign: 'center' });
  sheetBox.append(sheetTitle, sheetHold, sheetFoot);
  intro.hidden = prompt.hidden = panel.hidden = sheetBox.hidden = true;
  scope.style.display = 'none';
  root.replaceChildren(stage);
  stage.append(hint, line, scope, compass, intro, prompt, panel, sheetBox);
  // Fills the panel with the title and the text of an object.
  // The page of an object comes from C.pageOf(): the tube has a second page after it came up a second time.
  // A page can have a small drawing below its text ("sketch"), or it can be one large drawing with no text ("sheet"). Each is a canvas that the view draws.
  let panelFor = null;
  function fillPanel(o) {
    const page = C.pageOf(S, o);
    if (panelFor === page.key) return;
    panelFor = page.key;
    const title = el('p', '', page.title || '');
    Object.assign(title.style, { margin: '0 0 12px', fontSize: '15px', fontStyle: 'italic', textAlign: 'center', borderBottom: '1px solid rgba(90,64,28,.5)', paddingBottom: '8px' });
    const parts = (page.text || []).map(t => { const p = el('p', '', t); p.style.margin = '0 0 8px'; return p; });
    if (page.sketch === 'stool') {
      const cv = coalStool();
      Object.assign(cv.style, { display: 'block', margin: '2px 0 0', width: '84px', height: '70px' });
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A small coal drawing: a stool with three legs, and a lump on it.');
      parts.push(cv);
    }
    if (page.sheet === 'below') {
      const cv = chalkSheet(o.second || {});
      Object.assign(cv.style, { display: 'block', margin: '0 auto', width: 'min(100%, 42vh)', height: 'auto', borderRadius: '2px', boxShadow: '0 1px 6px rgba(0,0,0,.45)' });
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', 'A plan in chalk with no words. At the foot, a square with three wavy lines. Two lines go north from it into a large circle. In the circle, twelve eyes stand in a ring: eleven are closed, and the eye at the north is open. A line of dashes goes from the square to a small rectangle in the middle of the circle. Beside the open eye, outside the circle, are four straight strokes, cut as in stone. At the lower right are the letters O.V.');
      parts.push(cv);
    }
    if (page.sheet === 'room') {
      const cv = chalkRoom(o);
      Object.assign(cv.style, { display: 'block', margin: '0 auto', width: 'min(100%, 42vh)', height: 'auto', borderRadius: '2px', boxShadow: '0 1px 6px rgba(0,0,0,.45)' });
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', 'A plan in chalk with no words: a round room, with a gap at the south. Twelve small squares stand in a ring inside it. On eleven of them stands a small figure, with a short body, a round head and one closed eye. The square at the north is empty. Above it is an open eye, and beside the eye are four straight strokes, cut as in stone. In the middle of the room are a small rectangle and a lantern with eight rays around it. At the lower right are the letters O.V.');
      parts.push(cv);
    }
    const foot = el('p', '', 'F: Close');
    Object.assign(foot.style, { margin: '14px 0 0', fontSize: '13px', textAlign: 'center', opacity: '0.7', fontFamily: 'system-ui, sans-serif' });
    panel.replaceChildren(title, ...parts, foot);
  }
  line.textContent = `World ${C.WORLD} · version ${C.VERSION}${api.build ? ' · build ' + api.build : ''}`;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch { stage.append(el('p', 'hud fault', 'This browser cannot start WebGL. The world needs WebGL to draw.')); return { start() {}, stop() {}, prefs() {}, snapshot: () => null }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = LIGHT.tone;
  renderer.toneMappingExposure = LIGHT.exposure.base;
  // The lamps make shadows. Thus a wall stops the light, and each thing in the light of a lamp has a shadow.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // The bloom: a soft light around each bright thing. A graphics card that cannot make it gives the view with no bloom.
  const bloom = LIGHT.bloom.strength > 0 ? makeBloom(renderer, LIGHT.bloom) : null;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'The view of the adventurer. Click to look around with the mouse.');
  stage.prepend(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.Fog(0x07080a, 9, 30);
  // The camera has the field of view of the map. The simulation uses the same numbers to know what the adventurer sees.
  const camera = new THREE.PerspectiveCamera(C.MAP.view.fov, C.MAP.view.aspect, 0.05, 60);
  camera.rotation.order = 'YXZ';

  /* ---------- The light ---------- */
  // A slow random number from 0 to 1 that changes with no jump. A flame uses it: a sine wave gives a pulse that the eye reads as a machine.
  const grain = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const drift = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return grain(i) * (1 - u) + grain(i + 1) * u; };
  const flicker = (t, phase, part) => 1 + part * ((drift(t * 5.3 + phase * 11) - 0.5) * 1.3 + (drift(t * 13.7 + phase * 29) - 0.5) * 0.7);
  // The exposure for the place of the adventurer. It adds the light of each lamp that the adventurer can see, and the fill of the floor below.
  // Each lamp counts as 2 m away or more, because the adventurer looks at the things around and not at the lamp.
  function exposureFor(S) {
    const X = LIGHT.exposure, ground = M.floors.find(f => S.x >= f.x0 && S.x <= f.x1 && S.z >= f.z0 && S.z <= f.z1);
    // A place with dead torches is a dark place for the measure: its own light goes to the dark level. A dead torch has no light, so it is not in the sum below.
    let sum = (ground && ground.kind.endsWith('-dark') ? LIGHT.fill.dark : LIGHT.fill.lit + (LIGHT.fill.dark - LIGHT.fill.lit) * torchDark) * X.fill;
    const p = new THREE.Vector3();
    for (const k of meters) {
      if (!(k.light.intensity > 0)) continue;
      k.light.getWorldPosition(p);
      const d = Math.max(2, Math.hypot(p.x - S.x, p.z - S.z)), reach = k.light.distance || Infinity;
      if (d >= reach) continue;
      // The lamp in the hand always counts. For each other lamp, a wall between it and the adventurer hides it.
      if (d > 2 && !C.lineOfSight(S, { x: p.x, y: p.y, z: p.z })) continue;
      sum += k.weight * k.light.intensity * (1 - (d / reach) ** 4) ** 2 / d ** k.light.decay;
    }
    return Math.max(X.min, Math.min(X.max, X.base * (X.level / Math.max(sum, 1e-3)) ** X.power));
  }

  /* ---------- The map ---------- */
  const M = C.MAP;
  const mats = {
    stone: new THREE.MeshStandardMaterial({ map: canvasTexture(512, stoneWall), roughness: 0.95, metalness: 0 }),
    flagstone: new THREE.MeshStandardMaterial({ map: canvasTexture(512, flagstone), roughness: 0.9, metalness: 0 }),
    ceiling: new THREE.MeshStandardMaterial({ map: canvasTexture(256, ceilingStone), roughness: 1, metalness: 0 }),
    lectern: new THREE.MeshStandardMaterial({ map: canvasTexture(256, carvedStone), color: 0xb9b2a6, roughness: 0.85, metalness: 0 }),
  };
  // The dark kinds have the same texture and almost the same colour. They are dark because no lamp is there: see fill().
  for (const k of ['stone', 'flagstone', 'ceiling']) { mats[k + '-dark'] = mats[k].clone(); mats[k + '-dark'].color.set(LIGHT.darkStone); }
  // The pedestals and the shelf are plain grey stone. The door of the Draught Room is stone with iron bands. The pits have wood.
  mats.pedestal = mats.lectern.clone(); mats.pedestal.color.set(0x9a968f);
  mats.shelf = mats.pedestal;
  mats['iron-door'] = new THREE.MeshStandardMaterial({ map: canvasTexture(256, ironDoor, false), roughness: 0.85, metalness: 0.1 });
  mats.wood = new THREE.MeshStandardMaterial({ map: canvasTexture(256, woodPlanks), color: 0x9a9a9a, roughness: 0.9, metalness: 0 });
  // The service door is wood with two iron bands.
  mats['wood-door'] = new THREE.MeshStandardMaterial({ map: canvasTexture(256, woodDoor, false), color: 0x9a9a9a, roughness: 0.9, metalness: 0 });
  // The stool of Orla Venn is pale wood: the planks, with a light colour. The lump of chalk on it is white.
  mats['pale-wood'] = new THREE.MeshStandardMaterial({ map: canvasTexture(256, woodPlanks), color: 0xe6dcc4, roughness: 0.9, metalness: 0 });
  mats.chalk = new THREE.MeshStandardMaterial({ color: 0xece8dc, roughness: 1, metalness: 0 });
  // The things of the camp: grey cloth for the bedroll, and brown leather for the satchel.
  mats.cloth = new THREE.MeshStandardMaterial({ color: 0x8b8882, roughness: 1, metalness: 0 });
  mats.leather = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.75, metalness: 0 });
  // The plug of the shaft is a stone of a different grey than the dark wall around it. Brass is for the instruments of the mapmaker.
  mats.plug = mats.stone.clone(); mats.plug.color.set(0x6f6c68);
  mats.brass = new THREE.MeshStandardMaterial({ color: 0xb08a3c, roughness: 0.4, metalness: 0.8 });
  mats.iron = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.7, metalness: 0.4 });
  // The fill light: the light that comes from no lamp. Each material gives back a small part of its own colour, so no place is fully black.
  // A place with lamps has a warm fill. A dark place has a weaker, cool fill: the eye then reads the forms, and the place still looks dark.
  // The fill is a property of the material and not a light of the scene, so one room can be dark while the next room is not.
  const fills = { lit: [], dark: [] }, fillTint = new THREE.Color(LIGHT.fill.warm), fillCool = new THREE.Color(LIGHT.fill.cool);
  function fill(mat, dark) {
    mat.emissive.copy(mat.color).multiply(new THREE.Color(dark ? LIGHT.fill.cool : LIGHT.fill.warm));
    mat.emissiveMap = mat.map || null;
    mat.dithering = true;
    fills[dark ? 'dark' : 'lit'].push(mat);
    return mat;
  }
  for (const k of Object.keys(mats)) if (k !== 'shelf') fill(mats[k], k.endsWith('-dark') || ['pedestal', 'iron-door', 'wood', 'plug', 'brass', 'iron', 'pale-wood', 'chalk', 'cloth', 'leather'].includes(k));
  // The meshes of the solids, by id. A door mesh moves, and an eye can be a part of a mesh.
  // A gate mesh moves too: "up" into the roof, or "north" into the wall beside it.
  const solidMesh = {}, doors = [], gateMeshes = [], bars = [];
  for (const s of M.solids) {
    const w = s.x1 - s.x0, h = s.y1 - s.y0, d = s.z1 - s.z0;
    // The body of an actor moves. The view draws it from MAP.actors.
    if (s.actor) continue;
    if (s.kind === 'table') {
      // A wooden table: a top of 6 cm and four legs of 8 cm, 8 cm from the edges.
      const top = new THREE.Mesh(boxGeometry(w, 0.06, d, 1), mats.wood);
      top.position.set((s.x0 + s.x1) / 2, s.y1 - 0.03, (s.z0 + s.z1) / 2);
      scene.add(top);
      for (const [lx, lz] of [[s.x0 + 0.12, s.z0 + 0.12], [s.x1 - 0.12, s.z0 + 0.12], [s.x0 + 0.12, s.z1 - 0.12], [s.x1 - 0.12, s.z1 - 0.12]]) {
        const leg = new THREE.Mesh(boxGeometry(0.08, h - 0.06, 0.08, 1), mats.wood);
        leg.position.set(lx, s.y0 + (h - 0.06) / 2, lz);
        scene.add(leg);
      }
      continue;
    }
    // A solid of the kind "none" has no picture: a prop of the map shows the thing.
    if (s.kind === 'none') continue;
    if (s.kind === 'bedroll') {
      // A bedroll of grey cloth: a flat box, and a roll at one end. The roll lies across the bed, on the floor.
      const roll = s.roll || 0, west = s.end !== 'east';
      const bed = new THREE.Mesh(boxGeometry(w - roll, h, d, 1), mats.cloth);
      bed.position.set((s.x0 + s.x1) / 2 + (west ? roll / 2 : -roll / 2), s.y0 + h / 2, (s.z0 + s.z1) / 2);
      scene.add(bed);
      if (roll) {
        const end = new THREE.Mesh(new THREE.CylinderGeometry(roll / 2, roll / 2, d, 14), mats.cloth);
        end.rotation.x = Math.PI / 2;
        end.position.set(west ? s.x0 + roll / 2 : s.x1 - roll / 2, s.y0 + roll / 2, (s.z0 + s.z1) / 2);
        scene.add(end);
      }
      continue;
    }
    if (s.kind === 'satchel') {
      // A satchel of brown leather: a box, and an open flap that lies flat on the floor in front of it. The flap is 12 mm thick.
      const bag = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.leather);
      bag.position.set((s.x0 + s.x1) / 2, s.y0 + h / 2, (s.z0 + s.z1) / 2);
      const long = s.flap || h * 0.7, north = s.side === 'north';
      const flap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, long), mats.leather);
      flap.position.set((s.x0 + s.x1) / 2, s.y0 + 0.006, north ? s.z0 - long / 2 : s.z1 + long / 2);
      const dark = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, d - 0.04), new THREE.MeshBasicMaterial({ color: 0x0b0a09 }));
      dark.rotation.x = -Math.PI / 2;
      dark.position.set((s.x0 + s.x1) / 2, s.y1 + 0.002, (s.z0 + s.z1) / 2);
      scene.add(bag, flap, dark);
      continue;
    }
    if (s.kind === 'stool') {
      // A stool of pale wood: a seat of 4 cm and four legs of 4 cm, at the corners.
      const seat = new THREE.Mesh(boxGeometry(w, 0.04, d, 1), mats['pale-wood']);
      seat.position.set((s.x0 + s.x1) / 2, s.y1 - 0.02, (s.z0 + s.z1) / 2);
      scene.add(seat);
      for (const [lx, lz] of [[s.x0 + 0.03, s.z0 + 0.03], [s.x1 - 0.03, s.z0 + 0.03], [s.x0 + 0.03, s.z1 - 0.03], [s.x1 - 0.03, s.z1 - 0.03]]) {
        const leg = new THREE.Mesh(boxGeometry(0.04, h - 0.04, 0.04, 1), mats['pale-wood']);
        leg.position.set(lx, s.y0 + (h - 0.04) / 2, lz);
        scene.add(leg);
      }
      continue;
    }
    if (s.kind === 'daylight') {
      // The daylight is a flat plane of light in the opening of its frame, at the face of the solid. It has no box: no thing is behind it.
      const o = s.opening || { x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1 };
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(o.x1 - o.x0, o.y1 - o.y0), new THREE.MeshBasicMaterial({ map: canvasTexture(256, daylight, false), fog: false }));
      const [fx, fz] = s.face === 'south' ? [0, 1] : [0, -1];
      glow.position.set((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, (fz < 0 ? s.z0 : s.z1) + fz * 0.003);
      glow.rotation.y = Math.atan2(fx, fz);
      scene.add(glow);
      continue;
    }
    if (s.kind === 'lectern') {
      // A lectern has a foot, a column and a top slab. The three parts fill the height of the solid, and the foot fills its area.
      const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, foot = 0.12, slab = 0.1;
      for (const [pw, ph, pd, py] of [[w, foot, d, s.y0 + foot / 2], [w * 0.55, h - foot - slab, d * 0.55, s.y0 + foot + (h - foot - slab) / 2], [w, slab, d, s.y1 - slab / 2]]) {
        const part = new THREE.Mesh(boxGeometry(pw, ph, pd, 1), mats.lectern);
        part.position.set(cx, py, cz);
        scene.add(part);
      }
      continue;
    }
    // The iron door has one texture for each face. Each other solid has a texture of 2 m, or 1 m for a small thing.
    const geo = s.kind === 'iron-door' || s.kind === 'wood-door' ? new THREE.BoxGeometry(w, h, d) : boxGeometry(w, h, d, s.kind === 'pedestal' || s.kind === 'shelf' ? 1 : 2);
    const mesh = new THREE.Mesh(geo, mats[s.kind] || mats.stone);
    mesh.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2);
    // The shelf makes no shadow: the lantern stands on it, and its shadow would be a black cone on the floor around it.
    if (s.kind === 'shelf') mesh.userData.noCast = true;
    scene.add(mesh);
    solidMesh[s.id] = mesh;
    if (s.gate) {
      const g = (M.gates || []).find(q => q.id === s.gate);
      // The mesh is a little thinner than its wall, so that it goes into the wall with no flicker.
      if (w < d) mesh.scale.x = 0.9; else mesh.scale.z = 0.9;
      if (g) gateMeshes.push({ id: g.id, mesh, x: mesh.position.x, y: mesh.position.y, z: mesh.position.z, move: g.move, h, d, hinge: g.hinge, turn: g.turn });
    }
    // A door sinks by its height, and 3 cm more, so that its top is below the floor.
    if (s.door) doors.push({ mesh, y: mesh.position.y, drop: h + 0.03 });
  }
  // The holes in the floors: one for each pit, and one for each plate. A hole is a rectangle with a depth.
  const holes = [
    ...(M.pits || []).map(p => ({ x0: p.x0, z0: p.z0, x1: p.x1, z1: p.z1, depth: p.drop, pit: p })),
    ...(M.plates || []).map(p => ({ x0: p.x - p.size / 2, z0: p.z - p.size / 2, x1: p.x + p.size / 2, z1: p.z + p.size / 2, depth: p.drop + 0.02, plate: p })),
    // A shaft is a hole in the floor and also in the roof.
    ...(M.shafts || []).map(p => ({ x0: p.x0, z0: p.z0, x1: p.x1, z1: p.z1, depth: p.down, shaft: p })),
  ];
  // A flat shape with holes, in the plane (x, -z). The texture has a scale of 2 m.
  const holed = (f, list) => {
    const shape = new THREE.Shape();
    shape.moveTo(f.x0, -f.z0); shape.lineTo(f.x1, -f.z0); shape.lineTo(f.x1, -f.z1); shape.lineTo(f.x0, -f.z1); shape.closePath();
    for (const h of list) {
      const path = new THREE.Path();
      path.moveTo(h.x0, -h.z0); path.lineTo(h.x0, -h.z1); path.lineTo(h.x1, -h.z1); path.lineTo(h.x1, -h.z0); path.closePath();
      shape.holes.push(path);
    }
    const geo = new THREE.ShapeGeometry(shape), pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2, pos.getY(i) / 2);
    return geo;
  };
  for (const f of M.floors) {
    const w = f.x1 - f.x0, d = f.z1 - f.z0, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    const mine = holes.filter(h => (h.x0 + h.x1) / 2 > f.x0 && (h.x0 + h.x1) / 2 < f.x1 && (h.z0 + h.z1) / 2 > f.z0 && (h.z0 + h.z1) / 2 < f.z1);
    let floor;
    if (mine.length) {
      // A floor with holes is a shape in the plane (x, -z). The turn of -90 degrees about x puts it on the ground, at the level of the floor.
      floor = new THREE.Mesh(holed(f, mine), mats[f.kind] || mats.flagstone);
      floor.rotation.x = -Math.PI / 2; floor.position.y = f.level || 0;
    } else {
      floor = new THREE.Mesh(planeGeometry(w, d, 2), mats[f.kind] || mats.flagstone);
      floor.rotation.x = -Math.PI / 2; floor.position.set(cx, f.level || 0, cz);
    }
    // A floor with its own "height" has a lower roof: a service passage, for example.
    // A roof below a shaft has the hole of the shaft. The shape looks up after its turn, so the mesh shows its two sides.
    const above = mine.filter(h => h.shaft);
    let roof;
    if (above.length) {
      const mat = (mats[f.roof] || mats.ceiling).clone(); mat.side = THREE.DoubleSide;
      fill(mat, true);
      roof = new THREE.Mesh(holed(f, above), mat);
      roof.rotation.x = -Math.PI / 2; roof.position.y = f.height || M.height;
    } else {
      roof = new THREE.Mesh(planeGeometry(w, d, 2), mats[f.roof] || mats.ceiling);
      roof.rotation.x = Math.PI / 2; roof.position.set(cx, f.height || M.height, cz);
    }
    floor.userData.noCast = roof.userData.noCast = true;
    scene.add(floor, roof);
  }
  // The tallies of the builders on a wall: one small flat plane for each stroke, 4 mm in front of the wall. The material has no light of its own: it takes light from lamps only.
  // A stroke makes no shadow. The stroke of the count is not in the picture until the state says that it is cut. Then it appears from top to foot.
  const wallTallies = [];
  for (const k of M.tallies || []) {
    const [fx, fz] = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[k.face] || [1, 0];
    const [sx, sz] = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[k.count ? k.count.side : 'north'] || [0, -1];
    const pad = 0.012, cw = pad * 2, ch = k.high + pad * 2, s = 800;
    const one = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.round(cw * s); cv.height = Math.round(ch * s);
      const g = cv.getContext('2d');
      g.lineCap = 'butt';
      const mid = cv.width / 2;
      g.strokeStyle = 'rgba(4,4,4,0.95)'; g.lineWidth = 8; g.beginPath(); g.moveTo(mid - 2, pad * s); g.lineTo(mid - 2, cv.height - pad * s); g.stroke();
      g.strokeStyle = 'rgba(214,208,196,0.95)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(mid + 3.2, pad * s + 2); g.lineTo(mid + 3.2, cv.height - pad * s + 2); g.stroke();
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }));
      mesh.rotation.y = Math.atan2(fx, fz);
      mesh.userData.noCast = true;
      scene.add(mesh);
      return { mesh, tex };
    };
    // The strokes of the start go from the first stroke to the side of the count. Each stroke that a run can add is the next one in that direction: it is hidden
    // until the state has it. Since world 48, a stroke of the adventurer can get a strike: a short level cut across its middle, on its own small plane.
    for (let n = 0; n < k.strokes; n++) one().mesh.position.set(k.x + fx * 0.004 + sx * k.gap * n, k.y, k.z + fz * 0.004 + sz * k.gap * n);
    if (k.count) {
      const most = k.again ? k.again.most : k.strokes + 1, added = [];
      // The level cut: a dark line with a light line below it, as each cut of the builders. Its plane is as long as the cut and its edges.
      const long = k.out ? k.out.long : 0.02, lw = long + pad * 2, lh = pad * 2, turn = Math.atan2(fx, fz);
      // The direction of the local x axis of a plane on this wall, in the world. "along" is 1 when it is the direction of the count (to the north here).
      const ux = Math.cos(turn), uz = -Math.sin(turn), along = ux * sx + uz * sz >= 0 ? 1 : -1;
      const level = () => {
        const cv = document.createElement('canvas');
        cv.width = Math.round(lw * s); cv.height = Math.round(lh * s);
        const g = cv.getContext('2d'), mid = cv.height / 2;
        g.lineCap = 'butt';
        g.strokeStyle = 'rgba(4,4,4,0.95)'; g.lineWidth = 7; g.beginPath(); g.moveTo(pad * s, mid - 1); g.lineTo(cv.width - pad * s, mid - 1); g.stroke();
        g.strokeStyle = 'rgba(214,208,196,0.95)'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(pad * s + 2, mid + 4); g.lineTo(cv.width - pad * s + 2, mid + 4); g.stroke();
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }));
        mesh.rotation.y = turn; mesh.userData.noCast = true; mesh.visible = false;
        scene.add(mesh);
        return { mesh, tex };
      };
      for (let n = k.strokes; n < most; n++) {
        const { mesh, tex } = one(), x = k.x + fx * 0.005 + sx * k.gap * n, z = k.z + fz * 0.005 + sz * k.gap * n;
        mesh.position.set(x, k.y, z); mesh.visible = false;
        const cross = k.out ? level() : null;
        if (cross) cross.mesh.position.set(k.x + fx * 0.006 + sx * k.gap * n, k.y, k.z + fz * 0.006 + sz * k.gap * n);
        added[n] = { mesh, tex, x: x + fx * 0.03, z: z + fz * 0.03, at: -Infinity, cross, cx: k.x + fx * 0.006 + sx * k.gap * n, cz: k.z + fz * 0.006 + sz * k.gap * n, crossAt: -Infinity };
      }
      const n = k.count.chips || 6, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const chips = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b2a6, size: 0.02, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      chips.frustumCulled = false; chips.visible = false;
      scene.add(chips);
      // Each chip: its place along the cut, the part of the drop that it falls, and a small place to the side, along the wall.
      // "fall" tells which cut the chips come from: the stroke with that number, as an upright stroke or as a level strike, and the time of the cut.
      wallTallies.push({ def: k, added, top: k.y + ch / 2, ch, ax: sx, az: sz, ux, uz, along, lw, long, chips, pos, fall: { n: k.strokes, level: false, at: -Infinity },
        spread: Array.from({ length: n }, (_, i) => [(i + 0.5) / n, 0.6 + 0.4 * ((i * 7) % n) / n, 0.012 * (((i * 5) % n) / (n - 1 || 1) - 0.5)]) });
    }
  }
  // The shafts. The sides are dark stone: one box below the floor and one box above the roof, each with its inner faces. The far end of each box is black.
  // Pale dust points rise in the shaft, from its foot to its top, and start again.
  const shaftDust = [], counts = [];
  for (const p of M.shafts || []) {
    const f = M.floors.find(q => q.id === p.floor), w = p.x1 - p.x0, d = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
    const low = f ? f.level || 0 : 0, high = f ? f.height || M.height : M.height;
    const side = fill(mats['stone-dark'].clone(), true); side.side = THREE.BackSide;
    const black = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, fog: false }), open = new THREE.MeshBasicMaterial({ visible: false });
    const below = new THREE.Mesh(boxGeometry(w, p.down, d, 2), [side, side, open, black, side, side]);
    below.position.set(cx, low - p.down / 2, cz);
    const over = new THREE.Mesh(boxGeometry(w, p.up, d, 2), [side, side, black, open, side, side]);
    over.position.set(cx, high + p.up / 2, cz);
    below.userData.noCast = over.userData.noCast = true;
    scene.add(below, over);
    // The tally that is cut into one face of the shaft, below the floor: a flat texture, 4 mm in front of the face. It takes light from lamps only:
    // the material has no light of its own, so with no lamp the face is as black as before.
    if (p.cuts) {
      const [fx, fz] = { north: [0, 1], south: [0, -1], east: [-1, 0], west: [1, 0] }[p.cuts.face] || [0, 1], ns = fx === 0;
      const cuts = new THREE.Mesh(new THREE.PlaneGeometry(ns ? w : d, p.down), new THREE.MeshStandardMaterial({ map: shaftCuts(p, ns ? w : d), transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }));
      cuts.position.set(ns ? cx : (fx > 0 ? p.x0 : p.x1) + fx * 0.004, low - p.down / 2, ns ? (fz > 0 ? p.z0 : p.z1) + fz * 0.004 : cz);
      cuts.rotation.y = Math.atan2(fx, fz);
      cuts.userData.noCast = true;
      scene.add(cuts);
      // The stroke that is cut while the lantern goes down: its own small plane, 2 mm in front of the tally, with the same dark cut and light edge.
      // It is not in the picture until the event "cut". Then it appears from left to right. Six pale chips of stone drop from it.
      if (p.cuts.count && ns) {
        const c = C.countOf(p), pad = 0.012, cw = c.x1 - c.x0 + pad * 2, ch = c.foot - c.top + pad * 2, s = 800, dir = fz > 0 ? 1 : -1;
        const cv = document.createElement('canvas');
        cv.width = Math.round(cw * s); cv.height = Math.round(ch * s);
        const g = cv.getContext('2d');
        g.lineCap = 'butt';
        g.strokeStyle = 'rgba(4,4,4,0.95)'; g.lineWidth = 8; g.beginPath(); g.moveTo(pad * s, cv.height - pad * s); g.lineTo(cv.width - pad * s, pad * s); g.stroke();
        g.strokeStyle = 'rgba(214,208,196,0.95)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(pad * s + 5.2, cv.height - pad * s + 2); g.lineTo(cv.width - pad * s + 5.2, pad * s + 2); g.stroke();
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
        const stroke = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }));
        const from = (fz > 0 ? p.x0 + c.x0 - pad : p.x1 - c.x0 + pad), y = low - (c.top + c.foot) / 2, z = (fz > 0 ? p.z0 : p.z1) + fz * 0.006;
        stroke.position.set(from + dir * cw / 2, y, z);
        stroke.rotation.y = Math.atan2(fx, fz);
        stroke.userData.noCast = true; stroke.visible = false;
        const n = p.cuts.count.chips || 6, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const chips = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b2a6, size: 0.02, transparent: true, opacity: 0, depthWrite: false, fog: false }));
        chips.frustumCulled = false; chips.visible = false;
        scene.add(stroke, chips);
        counts.push({ def: p, stroke, tex, from, dir, cw, y, z: z + fz * 0.03, chips, pos, at: -Infinity, spread: Array.from({ length: n }, (_, i) => [(i + 0.5) / n, 0.6 + 0.4 * ((i * 7) % n) / n]) });
      }
    }
    const n = p.dust || 0, pos = new Float32Array(n * 3), speed = new Float32Array(n), r = noise(181), y0 = low - p.down, y1 = high + p.up;
    for (let i = 0; i < n; i++) { pos[i * 3] = p.x0 + 0.1 + r() * (w - 0.2); pos[i * 3 + 1] = y0 + r() * (y1 - y0); pos[i * 3 + 2] = p.z0 + 0.1 + r() * (d - 0.2); speed[i] = 0.35 + r() * 0.5; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b9b1, size: 0.035, transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
    points.frustumCulled = false;
    scene.add(points);
    shaftDust.push({ geo, pos, speed, n, y0, y1 });
  }
  // The risers. Where two floors with different levels meet, a face of dark stone goes from the lower floor up to the higher one.
  // It looks to the lower floor. Thus each step of a stair has a front.
  for (const f of M.floors) for (const g of M.floors) {
    const a = f.level || 0, b = g.level || 0;
    if (!(a > b + 1e-6)) continue;
    // "g" is lower. Find the edge of "f" that "g" touches: [x, z, length, the direction to the lower floor].
    let edge = null;
    const zs = [Math.max(f.z0, g.z0), Math.min(f.z1, g.z1)], xs = [Math.max(f.x0, g.x0), Math.min(f.x1, g.x1)];
    if (Math.abs(f.x1 - g.x0) < 1e-6 && zs[1] - zs[0] > 1e-6) edge = [f.x1, (zs[0] + zs[1]) / 2, zs[1] - zs[0], 'east'];
    else if (Math.abs(f.x0 - g.x1) < 1e-6 && zs[1] - zs[0] > 1e-6) edge = [f.x0, (zs[0] + zs[1]) / 2, zs[1] - zs[0], 'west'];
    else if (Math.abs(f.z1 - g.z0) < 1e-6 && xs[1] - xs[0] > 1e-6) edge = [(xs[0] + xs[1]) / 2, f.z1, xs[1] - xs[0], 'south'];
    else if (Math.abs(f.z0 - g.z1) < 1e-6 && xs[1] - xs[0] > 1e-6) edge = [(xs[0] + xs[1]) / 2, f.z0, xs[1] - xs[0], 'north'];
    if (!edge) continue;
    const [ex, ez, len, to] = edge, [dx, dz] = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] }[to];
    const riser = new THREE.Mesh(planeGeometry(len, a - b, 2), mats['stone-dark']);
    riser.position.set(ex, (a + b) / 2, ez);
    riser.rotation.y = Math.atan2(dx, dz);
    riser.userData.noCast = true;
    scene.add(riser);
  }
  // The inside of each hole: a box that shows its inner faces. The sides are dark stone. The bottom of a pit is wood, at the depth where the adventurer stands.
  const inner = fill(mats['stone-dark'].clone(), true); inner.side = THREE.BackSide;
  const innerWood = fill(mats.wood.clone(), true); innerWood.side = THREE.BackSide;
  for (const h of holes) {
    // A shaft has its own boxes: see above.
    if (h.shaft) continue;
    const w = h.x1 - h.x0, d = h.z1 - h.z0, cx = (h.x0 + h.x1) / 2, cz = (h.z0 + h.z1) / 2;
    const box = new THREE.Mesh(boxGeometry(w, h.depth, d, 2), [inner, inner, inner, h.pit ? innerWood : inner, inner, inner]);
    box.position.set(cx, -h.depth / 2, cz);
    // The box makes no shadow: its top would close the hole for the light.
    box.userData.noCast = true;
    scene.add(box);
    if (!h.pit) continue;
    // Wooden steps at the edge where the adventurer climbs out: three steps of 0.3 m, 0.8 m wide.
    const n = 3, rise = h.depth / (n + 1);
    for (let k = 1; k <= n; k++) {
      const top = -rise * k, sh = h.depth + top;
      const stepMesh = new THREE.Mesh(boxGeometry(0.3, sh, 0.8, 1), mats.wood);
      stepMesh.position.set(h.x0 + 0.3 * (k - 0.5), -h.depth + sh / 2, cz);
      scene.add(stepMesh);
    }
  }
  // The plates: a square stone in its hole. The top has a carved closed eye. Four iron bolts show when the plate is locked.
  const plates = [];
  for (const p of M.plates || []) {
    const hgt = p.rise + p.drop + 0.02;
    const mesh = new THREE.Mesh(boxGeometry(p.size - 0.02, hgt, p.size - 0.02, 1), mats.lectern);
    mesh.position.set(p.x, p.rise - hgt / 2, p.z);
    const iron = fill(new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.6, metalness: 0.5 }), false);
    const bolts = new THREE.Group();
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), iron);
      bolt.position.set(sx * (p.size / 2 - 0.1), hgt / 2 + 0.02, sz * (p.size / 2 - 0.1));
      bolts.add(bolt);
    }
    bolts.visible = false;
    mesh.add(bolts);
    scene.add(mesh);
    plates.push({ def: p, mesh, bolts, hgt, top: p.rise });
  }
  // A weak light from above and below in each place. It gives a form to a thing that no lamp lights.
  const hemi = new THREE.HemisphereLight(0x93a0b8, 0x2a2622, LIGHT.hemi);
  scene.add(hemi);
  const torches = [], glows = [];
  // The lamps for the exposure: each entry has a light and a weight. See exposureFor().
  const meters = [];
  // The lamps that do not move. Their shadows get a new picture only when a door, a gate or a plate moves.
  const fixed = [];
  function shadow(light, far, size, still) {
    light.castShadow = true;
    light.shadow.mapSize.set(size, size);
    light.shadow.camera.near = 0.05; light.shadow.camera.far = far;
    light.shadow.bias = LIGHT.shadow.bias; light.shadow.normalBias = LIGHT.shadow.normalBias;
    light.shadow.radius = still ? LIGHT.shadow.soft : LIGHT.lamp.soft;
    if (still) { light.shadow.autoUpdate = false; light.shadow.needsUpdate = true; fixed.push(light); }
  }
  const flameTex = canvasTexture(128, flameSprite, false);
  const glowTex = canvasTexture(128, glowSprite, false);
  const pageTex = canvasTexture(256, bookPages, false);
  const DIR = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] };
  for (const l of M.lights) {
    const [fx, fz] = DIR[l.face] || [0, 0];
    if (l.kind === 'torch') {
      const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.5, 8), fill(new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 0.8 }), false));
      bracket.position.set(l.x + fx * 0.08, l.y - 0.25, l.z + fz * 0.08);
      bracket.rotation.z = -fx * 0.35; bracket.rotation.x = fz * 0.35;
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      // The flame is 0.2 m from the wall and at most 0.38 m wide, so the wall does not cut its picture.
      flame.position.set(l.x + fx * 0.2, l.y + 0.13, l.z + fz * 0.2);
      flame.scale.set(0.34, 0.6, 1);
      const light = new THREE.PointLight(LIGHT.torch.color, LIGHT.torch.power, LIGHT.torch.reach, LIGHT.torch.fall);
      light.position.set(l.x + fx * 0.35, l.y + 0.2, l.z + fz * 0.35);
      shadow(light, LIGHT.torch.reach, 1024, true);
      bracket.userData.noCast = true;
      scene.add(bracket, flame, light);
      // A torch that dies (world 42): a red ember stays at the place of the flame, with its own light and no light on the room. Grey points of smoke rise and fade.
      const dying = M.dying || null, es = dying ? dying.ember : 0.03, sn = dying ? dying.smoke.points : 8;
      const ember = new THREE.Mesh(new THREE.SphereGeometry(es / 2, 10, 8), new THREE.MeshBasicMaterial({ color: LIGHT.torch.ember, fog: false }));
      ember.position.set(l.x + fx * 0.2, l.y + 0.03, l.z + fz * 0.2); ember.visible = false;
      const puffs = new Float32Array(sn * 3), drift = [], pr = noise(211 + torches.length * 7);
      for (let i = 0; i < sn; i++) drift.push([(pr() - 0.5) * 0.1, 0.6 + pr() * 0.4, (pr() - 0.5) * 0.1, pr() * 0.3]);
      const smokeGeo = new THREE.BufferGeometry();
      smokeGeo.setAttribute('position', new THREE.BufferAttribute(puffs, 3));
      const smoke = new THREE.Points(smokeGeo, new THREE.PointsMaterial({ color: 0x9a9a96, size: 0.022, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      smoke.frustumCulled = false; smoke.visible = false;
      scene.add(ember, smoke);
      torches.push({ id: l.id, light, flame, ember, smoke, puffs, drift, at: [l.x + fx * 0.2, l.y + 0.06, l.z + fz * 0.2], life: 1, outAt: -Infinity, phase: torches.length * 2.3 });
      meters.push({ light, weight: 1 });
    } else if (l.kind === 'daylight') {
      // The light of the daylight: soft and warm white, at its place in the map. It lights the end of the passage.
      // The range is a little more than the distance that the map gives, because the light is weak at its edge.
      const sun = new THREE.PointLight(0xfff1d6, LIGHT.day.power, (l.reach || 2.5) * LIGHT.day.reach, LIGHT.day.fall);
      sun.position.set(l.x, l.y, l.z);
      shadow(sun, (l.reach || 2.5) * LIGHT.day.reach, 512, true);
      scene.add(sun);
      // The plane of daylight is bright in the view, so it has more weight for the exposure than its lamp alone.
      meters.push({ light: sun, weight: LIGHT.day.weight });
    } else if (l.kind === 'coal') {
      // The light of a lump of coal: blue-green and dim. The lump itself is a prop of the map.
      const light = new THREE.PointLight(0x58e8c4, LIGHT.lump.power, (l.reach || 2.5) * LIGHT.lump.reach, LIGHT.lump.fall);
      light.position.set(l.x, l.y + 0.15, l.z);
      scene.add(light);
      meters.push({ light, weight: 1 });
    } else if (l.kind === 'glow') {
      // A small warm light with no source that the adventurer can touch.
      const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      orb.position.set(l.x, l.y, l.z);
      orb.scale.set(0.3, 0.3, 1);
      const light = new THREE.PointLight(0xffd29a, LIGHT.glow.power, 4.5, 2);
      light.position.set(l.x, l.y, l.z);
      scene.add(orb, light);
      glows.push({ light, orb, phase: glows.length * 1.9 });
    }
  }
  // The lantern of Orla Venn: a brass cage with four glass panes, a flame in its middle, a pyramid roof and a wire ring. The numbers are in the map.
  // "group" is the place of the lantern, and "body" holds its parts, with the foot at the origin of "body".
  // A lantern that hangs from the hand turns about its ring, so "group" is then at the ring, and "body" is lower by the height of the lantern.
  // The soot pane is on the side to +z.
  function makeLantern(o) {
    const m = o.model, group = new THREE.Group(), body = new THREE.Group();
    const [side, baseH] = m.base, [postW, postH] = m.post, roofH = m.roof, [ringD, ringH] = m.ring, [flameW, flameH] = m.flame;
    const height = baseH + postH + roofH + ringH, mid = baseH + postH / 2, off = side / 2 - postW / 2, paneW = side - 2 * postW;
    const brass = fill(new THREE.MeshStandardMaterial({ color: 0xb08a3c, roughness: 0.45, metalness: 0.6 }), true);
    const base = new THREE.Mesh(new THREE.BoxGeometry(side, baseH, side), brass);
    base.position.y = baseH / 2;
    // The base makes no shadow: its shadow made the floor below the adventurer black.
    base.userData.noCast = true;
    body.add(base);
    for (const [px, pz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(postW, postH, postW), brass);
      post.position.set(px * off, mid, pz * off);
      // The post itself makes no shadow: 2 cm of brass at 9 cm from the flame gives a black band on each wall.
      // A thin bar in the post makes the shadow. With the soft edge of the lamp, the shadow is a faint line that still sways.
      post.userData.noCast = true;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(LIGHT.lamp.bar, postH, LIGHT.lamp.bar), brass);
      bar.position.copy(post.position);
      body.add(post, bar);
    }
    // The roof and the ring make no shadow, so the roof of the room above the lantern has light.
    const roof = new THREE.Mesh(new THREE.ConeGeometry(side / Math.SQRT2, roofH, 4), brass);
    roof.rotation.y = Math.PI / 4; roof.position.y = baseH + postH + roofH / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry((ringD - ringH) / 2, ringH / 2, 6, 16), brass);
    ring.rotation.x = Math.PI / 2; ring.position.y = height - ringH / 2;
    roof.userData.noCast = ring.userData.noCast = true;
    body.add(roof, ring);
    // The panes: glass with a warm tint. A transparent thing makes no shadow. The pane to +z has the soot and the rubbed eye.
    const glass = new THREE.MeshStandardMaterial({ color: 0xffc98a, transparent: true, opacity: m.pane, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const soot = new THREE.MeshStandardMaterial({ map: canvasTexture(256, (g, size) => sootPane(g, size, m.eye / paneW), false), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1 });
    for (const [px, pz, ry] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(paneW, postH), glass);
      pane.position.set(px * off, mid, pz * off); pane.rotation.y = ry;
      body.add(pane);
      if (pz !== 1) continue;
      const smut = new THREE.Mesh(new THREE.PlaneGeometry(paneW, postH), soot);
      smut.position.set(0, mid, off + 0.001);
      body.add(smut);
    }
    // The flame: a small bright cone that no lamp lights, and a round glow that always looks at the camera.
    const flame = new THREE.Mesh(new THREE.ConeGeometry(flameW / 2, flameH, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }));
    flame.position.y = mid;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    // The halo is not larger than twice its height above the foot of the lantern. A larger one goes into the floor, and the floor cuts it.
    const wide = Math.min(m.halo, 2 * mid);
    halo.position.y = mid; halo.scale.set(wide, wide, 1);
    // The wick after the flame: a red point that fades. The smoke: grey points that rise from the roof and fade.
    const ember = new THREE.Mesh(new THREE.SphereGeometry(o.out.ember / 2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b1c, transparent: true, fog: false }));
    ember.position.y = mid - flameH / 2; ember.visible = false;
    const puffs = new Float32Array(o.out.smoke * 3), drift = [], r = noise(173);
    for (let i = 0; i < o.out.smoke; i++) drift.push([(r() - 0.5) * 0.08, 0.55 + r() * 0.45, (r() - 0.5) * 0.08, r() * 0.35]);
    const smokeGeo = new THREE.BufferGeometry();
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(puffs, 3));
    const smoke = new THREE.Points(smokeGeo, new THREE.PointsMaterial({ color: 0x9a9a96, size: 0.022, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    smoke.frustumCulled = false; smoke.visible = false;
    body.add(flame, halo, ember, smoke);
    group.add(body);
    return { group, body, flame, halo, wide, glass, ember, smoke, puffs, drift, height, mid, flameH, roofTop: baseH + postH + roofH };
  }
  let lantern = null;
  for (const o of M.objects || []) {
    if (o.kind === 'page') {
      // One page that lies flat on the floor, at a small angle to the walls.
      const page = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), fill(new THREE.MeshStandardMaterial({ map: canvasTexture(128, tornPage, false), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), false));
      page.rotation.order = 'YXZ';
      page.rotation.set(-Math.PI / 2, 0.5, 0);
      page.position.set(o.x, o.y + 0.012, o.z);
      scene.add(page);
      continue;
    }
    if (o.kind === 'lantern') { lantern = makeLantern(o); lantern.def = o; lantern.group.position.set(o.x, o.y, o.z); scene.add(lantern.group); continue; }
    if (o.kind !== 'book') continue;
    // An open book that lies flat. The adventurer comes from the south, so the bottom of the pages is to the south.
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), fill(new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.8 }), false));
    cover.position.set(o.x, o.y + 0.01, o.z);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.29), [0, 1, 2, 3, 4, 5].map(f => fill(new THREE.MeshStandardMaterial(f === 2 ? { map: pageTex, roughness: 0.9 } : { color: 0xd8c79c, roughness: 0.9 }), false)));
    pages.position.set(o.x, o.y + 0.035, o.z);
    scene.add(cover, pages);
  }
  // The eyes. Each eye is a flat carving, 0.5 m wide, 6 mm in front of its wall. It has a closed face and an open face.
  const eyes = [];
  const closedMat = fill(new THREE.MeshStandardMaterial({ map: canvasTexture(256, eyeClosed, false), transparent: true, depthWrite: false, roughness: 1 }), false);
  const openMat = new THREE.MeshBasicMaterial({ map: canvasTexture(256, eyeOpen, false), transparent: true, depthWrite: false, fog: false });
  const emberTex = canvasTexture(128, emberSprite, false), slitTex = canvasTexture(256, eyeSlit, false);
  for (const e of M.eyes || []) {
    const [fx, fz] = DIR[e.face] || [0, 1];
    const group = new THREE.Group();
    group.position.set(e.x + fx * 0.006, e.y, e.z + fz * 0.006);
    group.rotation.y = Math.atan2(fx, fz);
    const closed = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), closedMat);
    const open = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), openMat);
    // The glow of an open eye is flat on the wall. A picture that always looks at the camera goes into the wall, and the wall cuts a part of it.
    const ember = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: emberTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    ember.position.set(0, 0, 0.004); ember.scale.set(0.9, 0.9, 1);
    const light = new THREE.PointLight(0xff7a20, 0, 4, 1.6);
    light.position.set(0, 0, 0.3);
    // The slit of a lid that lifts: the orange shape of the eye, 2 mm behind the closed carving, so the lines of the lids are in front of it.
    // It has its own light, and not the light of the room: below a torch it is still orange and brighter than the stone. Its height follows the progress of the lid.
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: slitTex, transparent: true, depthWrite: false, fog: false }));
    // Its colour has 65 % of its light, so it stays below the limit of the bloom (1.1) in the usual exposure of the room.
    slit.material.color.setScalar(0.65);
    slit.position.set(0, 0, -0.002); slit.renderOrder = -1;
    open.visible = ember.visible = slit.visible = false;
    group.add(slit, closed, open, ember, light);
    // An eye on a door is a part of the door mesh, so that it sinks with the door.
    const host = doors.find(d => d.mesh === solidMesh[e.on]);
    if (host) { group.position.sub(host.mesh.position); host.mesh.add(group); } else scene.add(group);
    eyes.push({ dir: e.dir, closed, open, ember, light, slit, level: 0, lid: 0 });
  }

  // The writings on the walls: a flat texture, 6 mm in front of the wall. The light of the lantern shows it.
  // A writing with "lamp" shows only in the light of the carried lantern: see C.chalkShown(). It starts hidden, and the frame fades it.
  const hidden = [], coalMarks = [], addedMarks = [];
  for (const w of M.texts || []) {
    const [fx, fz] = DIR[w.face] || [0, 1];
    if (w.tally) {
      // A tally in coal: it glows with the colour of the coal, with no lamp. The frame sets how much of it shows.
      const mat = new THREE.MeshBasicMaterial({ map: coalTally(w), color: LIGHT.coal.color, transparent: true, opacity: LIGHT.coal.seam, depthWrite: false, fog: false });
      const marks = new THREE.Mesh(new THREE.PlaneGeometry(w.width, w.height), mat);
      marks.position.set(w.x + fx * 0.006, w.y, w.z + fz * 0.006);
      marks.rotation.y = Math.atan2(fx, fz);
      scene.add(marks);
      coalMarks.push(mat);
      // The stroke that the adventurer can add: one more upright stroke on its own small plane, with the same coal and the same rough hand.
      // It is not in the picture before the act. Then it fades in. The first strokes do not move.
      if (w.tally.more) {
        const T = w.tally, k = 1000, cw = 0.06, ch = T.high + 0.04, cv = document.createElement('canvas');
        cv.width = Math.round(cw * k); cv.height = Math.round(ch * k);
        const g = cv.getContext('2d'), r = noise(263), mid = cv.width / 2, top = cv.height / 2 - T.high * k / 2, foot = cv.height / 2 + T.high * k / 2, lean = (r() - 0.5) * 10;
        g.lineCap = 'round';
        for (let n = 0; n < 3; n++) { g.lineWidth = 9 + r() * 4; g.strokeStyle = `rgba(255,255,255,${0.6 + r() * 0.3})`; g.beginPath(); g.moveTo(mid + lean + (r() - 0.5) * 4, top + (r() - 0.5) * 8); g.lineTo(mid - lean + (r() - 0.5) * 4, foot + (r() - 0.5) * 8); g.stroke(); }
        g.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(0,0,0,${0.4 + r() * 0.5})`; g.fillRect(r() * cv.width, r() * cv.height, 1 + r() * 2, 1 + r() * 2); }
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const own = new THREE.MeshBasicMaterial({ map: tex, color: LIGHT.coal.color, transparent: true, opacity: 0, depthWrite: false, fog: false });
        const stroke = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), own), a = Math.atan2(fx, fz), x = C.addedStroke(w).x;
        // The right of the wall, as the adventurer sees it, is the direction (cos a, -sin a) on the floor plan.
        stroke.position.set(w.x + Math.cos(a) * x + fx * 0.007, w.y, w.z - Math.sin(a) * x + fz * 0.007);
        stroke.rotation.y = a;
        stroke.visible = false;
        scene.add(stroke);
        addedMarks.push({ def: w, mesh: stroke, mat: own, level: 0 });
      }
      continue;
    }
    const map = w.plan ? chalkPlan(w, M) : w.draw === 'rope' ? chalkRope(w) : w.draw === 'lock' ? chalkLock(w) : Array.isArray(w.signs) ? chalkSigns(w.signs, w.height ? w.width / w.height : 4) : chalkWords(w.lines || []);
    const words = new THREE.Mesh(new THREE.PlaneGeometry(w.width, w.height || w.width / 4), fill(new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1 }), true));
    words.position.set(w.x + fx * 0.006, w.y, w.z + fz * 0.006);
    words.rotation.y = Math.atan2(fx, fz);
    scene.add(words);
    if (w.lamp) { words.visible = false; words.material.opacity = 0; hidden.push({ def: w, mesh: words, level: 0 }); }
  }
  // The closed eye on each plate: the same carving as on the walls, flat on the top of the plate.
  // Since world 44 this eye begins to open as the Listener comes near, as a wall eye does for a look: a slit of orange below the lines of the closed carving,
  // a flat glow on the plate and a small lamp. While the plate holds the Listener, the open eye of the walls is in its place. Each part is flat on the plate and moves with it.
  for (const k of plates) {
    const w = k.def.size * 0.6, flat = (mesh, up) => { mesh.rotation.x = -Math.PI / 2; mesh.position.y = k.hgt / 2 + up; k.mesh.add(mesh); return mesh; };
    const eye = flat(new THREE.Mesh(new THREE.PlaneGeometry(w, w), closedMat), 0.003);
    if (!k.def.eye) continue;
    const slit = flat(new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: slitTex, transparent: true, depthWrite: false, fog: false })), 0.002);
    slit.material.color.setScalar(0.65); slit.renderOrder = -1;
    const open = flat(new THREE.Mesh(new THREE.PlaneGeometry(w, w), openMat), 0.003);
    const ember = flat(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: emberTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), 0.005);
    const light = new THREE.PointLight(0xff7a20, 0, 4, 1.6);
    light.position.set(0, k.hgt / 2 + 0.3, 0);
    k.mesh.add(light);
    slit.visible = open.visible = ember.visible = false;
    Object.assign(k, { eye, slit, open, ember, light, wide: w, lid: 0, level: 0, full: 0, walkAt: -Infinity, lx: NaN, lz: NaN });
  }
  // The things to knock at (world 57): the object has no mesh of its own. Its dust is a set of pale points that come out of the bore of its solid,
  // away from the face of the solid, and fade. The points have no light of their own.
  const knocks = [];
  for (const o of M.objects || []) {
    if (o.use !== 'knock') continue;
    const s = M.solids.find(q => q.id === o.solid);
    if (!s || !s.bore) continue;
    const [fx, fz] = DIR[s.face] || [0, 1], n = o.dust.points, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b2a6, size: 0.018, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    dust.frustumCulled = false; dust.visible = false;
    scene.add(dust);
    knocks.push({ def: o, dust, pos, fx, fz, x: (s.x0 + s.x1) / 2 + (fx > 0 ? (s.x1 - s.x0) / 2 : fx < 0 ? -(s.x1 - s.x0) / 2 : 0), y: s.y0 + s.bore.y, z: fz > 0 ? s.z1 : fz < 0 ? s.z0 : (s.z0 + s.z1) / 2, wide: s.bore.wide, at: -Infinity,
      spread: Array.from({ length: n }, (_, i) => [Math.cos(i * 2.399963), Math.sin(i * 2.399963), 0.55 + 0.45 * ((i * 5) % n) / n]) });
  }
  // The doors to try (world 47): the object has no mesh of its own. Its dust is a set of pale points at the top edge of the door, on the side of its room.
  // "into" is the direction of the push on the x axis: the door is in a wall that goes from north to south, and the room "within" is at one side of it.
  const tries = [];
  for (const o of M.objects || []) {
    if (o.use !== 'try') continue;
    const s = M.solids.find(q => q.id === o.shut), room = M.floors.find(q => q.id === o.within);
    if (!s || !room) continue;
    const into = (room.x0 + room.x1) / 2 < o.x ? 1 : -1, n = o.dust.points, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b2a6, size: 0.018, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    dust.frustumCulled = false; dust.visible = false;
    scene.add(dust);
    tries.push({ def: o, dust, pos, into, x: into > 0 ? s.x0 : s.x1, top: s.y1, z0: s.z0 + 0.08, z1: s.z1 - 0.08, at: -Infinity,
      spread: Array.from({ length: n }, (_, i) => [(i + 0.5) / n, 0.55 + 0.45 * ((i * 5) % n) / n, ((i * 3) % n) / n]) });
  }
  // The rest plates (world 46): a small plate of the builders under a thing. A thin block of the lighter stone, with its top level with the floor, in a dark groove.
  // On its top is the carved eye of the walls: closed, with the slit below it, and the open eye for the time after the waking. It is not solid and makes no shadow.
  const rests = [];
  for (const r of M.rests || []) {
    const hgt = 0.06, group = new THREE.Group();
    group.position.set(r.x, 0, r.z);
    const groove = new THREE.Mesh(new THREE.PlaneGeometry(r.size + r.groove * 2, r.size + r.groove * 2), new THREE.MeshBasicMaterial({ color: 0x050505, fog: false }));
    groove.rotation.x = -Math.PI / 2; groove.position.y = 0.0012;
    const block = new THREE.Mesh(boxGeometry(r.size, hgt, r.size, 1), fill(mats.lectern.clone(), true));
    block.position.y = -hgt / 2 + 0.002;
    block.userData.noCast = groove.userData.noCast = true;
    const flat = (mesh, up) => { mesh.rotation.x = -Math.PI / 2; mesh.position.y = hgt / 2 + up; block.add(mesh); return mesh; };
    const eye = flat(new THREE.Mesh(new THREE.PlaneGeometry(r.eye, r.eye), closedMat), 0.003);
    const slit = flat(new THREE.Mesh(new THREE.PlaneGeometry(r.eye, r.eye), new THREE.MeshBasicMaterial({ map: slitTex, transparent: true, depthWrite: false, fog: false })), 0.002);
    slit.material.color.setScalar(0.65); slit.renderOrder = -1;
    const open = flat(new THREE.Mesh(new THREE.PlaneGeometry(r.eye, r.eye), openMat), 0.003);
    const ember = flat(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: emberTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), 0.005);
    const light = new THREE.PointLight(0xff7a20, 0, 4, 1.6);
    light.position.set(0, hgt / 2 + 0.3, 0);
    block.add(light);
    slit.visible = open.visible = ember.visible = false;
    group.add(groove, block);
    scene.add(group);
    rests.push({ def: r, block, base: -hgt / 2 + 0.002, eye, slit, open, ember, light, level: 0, full: 0 });
  }
  // The veins of coal on a pedestal: a texture that glows on its four sides and on its top, and a weak blue-green light. They show only in the dark.
  const veins = [];
  for (const o of M.objects || []) {
    const s = o.veins ? M.solids.find(q => q.id === o.id) : null;
    if (!s) continue;
    const mat = new THREE.MeshBasicMaterial({ map: canvasTexture(256, coalVeins, false), transparent: true, opacity: 0, depthWrite: false, fog: false });
    const w = s.x1 - s.x0, d = s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, top = s.y1, hgt = s.y1 - Math.max(0, s.y0);
    const group = new THREE.Group();
    for (const [fx, fz, wide] of [[1, 0, d], [-1, 0, d], [0, 1, w], [0, -1, w]]) {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(wide, hgt), mat);
      side.position.set(cx + fx * (w / 2 + 0.004), top - hgt / 2, cz + fz * (d / 2 + 0.004));
      side.rotation.y = Math.atan2(fx, fz);
      group.add(side);
    }
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    cap.rotation.x = -Math.PI / 2; cap.position.set(cx, top + 0.004, cz);
    // The light of the veins reaches 4.5 m, so it also shows the floor and the rim of a pit near the pedestal.
    const light = new THREE.PointLight(0x58e8c4, 0, 4.5, 1.5);
    light.position.set(cx, top + 0.35, cz);
    // A soft halo over the pedestal. The adventurer sees it from each place in the room.
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x58e8c4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
    halo.position.set(cx, top + 0.15, cz); halo.scale.set(1.5, 1.5, 1);
    group.add(cap, light, halo);
    group.visible = false;
    scene.add(group);
    veins.push({ group, mat, light, halo, level: 0 });
  }
  // The seams of coal on the rims of the pits: a thin line on the floor along each edge. As the veins, they glow only in the dark.
  const seamMat = new THREE.MeshBasicMaterial({ color: LIGHT.coal.color, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const seams = new THREE.Group();
  for (const p of M.pits || []) {
    if (!p.coal) continue;
    const w = p.x1 - p.x0, d = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, wide = 0.045;
    // Each line is on the floor, directly outside the edge of the hole. The lines of the north and south edges also cover the corners.
    for (const [x, z, lw, ld] of [[cx, p.z0 - wide / 2, w + 2 * wide, wide], [cx, p.z1 + wide / 2, w + 2 * wide, wide], [p.x0 - wide / 2, cz, wide, d], [p.x1 + wide / 2, cz, wide, d]]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), seamMat);
      line.rotation.x = -Math.PI / 2; line.position.set(x, 0.007, z);
      seams.add(line);
    }
    // A second line is on each inner wall of the pit, 0.1 m below the rim. The adventurer in the pit sees it.
    for (const [x, z, lw, ry] of [[cx, p.z0 + 0.004, w, 0], [cx, p.z1 - 0.004, w, Math.PI], [p.x0 + 0.004, cz, d, Math.PI / 2], [p.x1 - 0.004, cz, d, -Math.PI / 2]]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(lw, 0.05), seamMat);
      line.rotation.y = ry; line.position.set(x, -0.1, z);
      seams.add(line);
    }
  }
  // A floor with coal has a seam along each of its edges, 5 cm wide and 4 cm from the wall. In the Survey Gallery, it shows where the walls are.
  for (const f of M.floors) {
    if (!f.coal) continue;
    const w = f.x1 - f.x0, d = f.z1 - f.z0, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, wide = 0.05, gap = 0.04 + wide / 2;
    for (const [x, z, lw, ld] of [[cx, f.z0 + gap, w, wide], [cx, f.z1 - gap, w, wide], [f.x0 + gap, cz, wide, d], [f.x1 - gap, cz, wide, d]]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), seamMat);
      line.rotation.x = -Math.PI / 2; line.position.set(x, 0.007, z);
      seams.add(line);
    }
  }
  seams.visible = false;
  scene.add(seams);
  // The carving on a stone plug: a flat texture on the face of the plug.
  for (const s of M.solids) {
    if (s.kind !== 'plug') continue;
    const [fx, fz] = DIR[s.face] || [0, 1];
    const carving = new THREE.Mesh(new THREE.PlaneGeometry(s.x1 - s.x0, s.y1 - s.y0), fill(new THREE.MeshStandardMaterial({ map: canvasTexture(256, draughtLines, false), transparent: true, depthWrite: false, roughness: 1 }), true));
    carving.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (fz > 0 ? s.z1 : s.z0) + fz * 0.006);
    carving.rotation.y = Math.atan2(fx, fz);
    scene.add(carving);
    // The bore: a round black hole in the face of the plug, in its middle, a little above the floor. It is flat, 2 mm in front of the carving.
    if (s.bore) {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(s.bore.wide / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
      hole.position.set((s.x0 + s.x1) / 2, s.y0 + s.bore.y, (fz > 0 ? s.z1 : s.z0) + fz * 0.008);
      hole.rotation.y = Math.atan2(fx, fz);
      scene.add(hole);
    }
  }
  // The iron vents: a dark plate on the wall with three bars.
  for (const v of M.vents || []) {
    const [fx] = DIR[v.face] || [-1, 0];
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.03, v.h, v.w), mats.iron);
    plate.position.set(v.x + fx * 0.015, v.y, v.z);
    scene.add(plate);
    for (const dy of [-0.06, 0, 0.06]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, v.w + 0.04), fill(new THREE.MeshStandardMaterial({ color: 0x4a4138, roughness: 0.6, metalness: 0.5 }), true));
      bar.position.set(v.x + fx * 0.04, v.y + dy, v.z);
      scene.add(bar);
    }
  }
  // The dust of the draught: pale grey points that come out of the vents and go across the room of the draught, away from the vents.
  let dust = null;
  const windFloor = M.draught ? M.floors.find(f => f.id === M.draught.floor) : null;
  if (windFloor && (M.vents || []).length) {
    const n = 180, pos = new Float32Array(n * 3), speed = new Float32Array(n), r = noise(151);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = windFloor.x0 + r() * (windFloor.x1 - windFloor.x0);
      pos[i * 3 + 1] = 0.3 + r() * 2.4;
      pos[i * 3 + 2] = windFloor.z0 + r() * (windFloor.z1 - windFloor.z0);
      speed[i] = 0.9 + r() * 1.1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b9b1, size: 0.035, transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
    points.frustumCulled = false;
    scene.add(points);
    dust = { geo, pos, speed, n, r, mat: points.material };
  }
  // The things on the survey table.
  for (const p of M.props || []) {
    if (p.kind === 'coal-dish') {
      // A brass dish with a lump of coal that glows blue-green, and a soft halo.
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(p.size * 0.95, p.size * 0.6, 0.035, 16), mats.brass);
      dish.position.set(p.x, p.y + 0.018, p.z);
      const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(p.size / 2, 0), new THREE.MeshBasicMaterial({ color: 0x58e8c4, fog: false }));
      lump.position.set(p.x, p.y + 0.035 + p.size * 0.4, p.z);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x58e8c4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.6 }));
      halo.position.copy(lump.position); halo.scale.set(0.7, 0.7, 1);
      scene.add(dish, lump, halo);
    } else if (p.kind === 'theodolite') {
      // A brass tube on a tripod. The tube is level, and it points to the wall that "face" names.
      const top = new THREE.Vector3(p.x, p.y + p.tripod, p.z), up = new THREE.Vector3(0, 1, 0);
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3 + 0.5, foot = new THREE.Vector3(p.x + Math.cos(a) * 0.13, p.y, p.z + Math.sin(a) * 0.13);
        const dir = new THREE.Vector3().subVectors(top, foot), leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, dir.length(), 6), mats.brass);
        leg.position.copy(foot).addScaledVector(dir, 0.5);
        leg.quaternion.setFromUnitVectors(up, dir.clone().normalize());
        scene.add(leg);
      }
      const [fx, fz] = DIR[p.face] || [0, -1];
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, p.tube, 12), mats.brass);
      tube.position.set(p.x, p.y + p.tripod + 0.04, p.z);
      // With "aim", the tube points at that place: it is turned and tilted. With no "aim", it is level and points to the wall of "face".
      const way = p.aim ? new THREE.Vector3(p.aim.x - tube.position.x, p.aim.y - tube.position.y, p.aim.z - tube.position.z).normalize() : new THREE.Vector3(fx, 0, fz).normalize();
      tube.quaternion.setFromUnitVectors(up, way);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), mats.brass);
      lens.position.copy(tube.position).addScaledVector(way, p.tube / 2);
      lens.quaternion.copy(tube.quaternion);
      scene.add(tube, lens);
    } else if (p.kind === 'dust-ring') {
      // A ring of pale dust on the floor, 4 mm above it: the dust of a drill. The fill of a dark place shows it.
      const ring = new THREE.Mesh(new THREE.RingGeometry(p.size * 0.22, p.size / 2, 24), fill(new THREE.MeshStandardMaterial({ color: 0xcfc8bb, transparent: true, opacity: 0.55, depthWrite: false, roughness: 1 }), true));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(p.x, p.y + 0.004, p.z);
      scene.add(ring);
    } else if (p.kind === 'coal-bit') {
      // A small lump of coal on the floor. It glows as the lump in the dish, with no halo and no light of its own.
      const bit = new THREE.Mesh(new THREE.IcosahedronGeometry(p.size / 2, 0), new THREE.MeshBasicMaterial({ color: 0x58e8c4, fog: false }));
      bit.scale.set(1, 0.7, 0.8);
      bit.position.set(p.x, p.y + p.size * 0.35, p.z);
      scene.add(bit);
    } else if (p.kind === 'chalk-lump') {
      // A white lump of chalk: a small rough body that lies on its place.
      const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(p.size / 2, 0), mats.chalk);
      lump.scale.set(1, 0.6, 0.7);
      lump.position.set(p.x, p.y + p.size * 0.3, p.z);
      scene.add(lump);
    } else if (p.kind === 'chalk-dust') {
      // A pale smear on the floor, 4 mm above it. The fill of a dark place shows it, so the adventurer sees it with no lantern.
      const smear = new THREE.Mesh(new THREE.PlaneGeometry(p.size, p.size), fill(new THREE.MeshStandardMaterial({ map: canvasTexture(128, chalkDust, false), color: 0xece8dc, transparent: true, depthWrite: false, roughness: 1 }), true));
      smear.rotation.x = -Math.PI / 2;
      smear.position.set(p.x, p.y + 0.004, p.z);
      scene.add(smear);
    }
  }
  // A sheet of parchment that lies on a table, at a small angle.
  // The flint and steel: two small boxes, six spark points, and a warm light for the flash. "at" is the time of the last strike, in seconds of the clock of the view.
  const flints = [], ropes = [], tubes = [], lumps = [], rolls = [], bits = [], bores = [];
  for (const o of M.objects || []) {
    if (o.kind === 'bore') {
      // A listening bore: a flat square of lighter stone, 3 mm above the floor, with its drawn cuts and its black bore. It is not solid, and it makes no shadow.
      // The fill of a dark place shows it, as the floor around it. Pale dust points rise from the bore and fade, without end.
      const stone = new THREE.Mesh(new THREE.PlaneGeometry(o.size, o.size), fill(new THREE.MeshStandardMaterial({ map: boreStone(o), roughness: 0.95, metalness: 0 }), true));
      stone.rotation.x = -Math.PI / 2;
      stone.position.set(o.x, o.y + 0.003, o.z);
      stone.userData.noCast = true;
      const n = o.dust || 6, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const motes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb9b9b1, size: 0.022, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
      motes.frustumCulled = false;
      scene.add(stone, motes);
      bores.push({ def: o, motes, pos, n, at: -Infinity, was: -Infinity, on: false });
      continue;
    }
    if (o.kind === 'flint') {
      const striker = new THREE.Mesh(new THREE.BoxGeometry(o.striker, 0.012, 0.022), mats.iron);
      striker.position.set(o.x - 0.07, o.y + 0.006, o.z + 0.01); striker.rotation.y = 0.35;
      const stone = new THREE.Mesh(new THREE.BoxGeometry(o.stone, 0.022, 0.03), fill(new THREE.MeshStandardMaterial({ color: 0xcfc8b8, roughness: 0.6, metalness: 0 }), true));
      stone.position.set(o.x + 0.07, o.y + 0.011, o.z - 0.01); stone.rotation.y = -0.5;
      const n = o.sparks || 6, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffa040, size: 0.025, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      sparks.frustumCulled = false; sparks.visible = false;
      const flash = new THREE.PointLight(0xffc27a, 0, (o.reach || 3) * 1.3, 1.5);
      flash.position.set(o.x, o.y + 0.25, o.z + 0.1);
      scene.add(striker, stone, sparks, flash);
      flints.push({ def: o, sparks, pos, flash, at: -Infinity, flashAt: -Infinity, way: Array.from({ length: n }, () => [0, 0, 0]) });
      continue;
    }
    if (o.kind === 'rope') {
      // An iron ring that stands in the top of the curb, and a pale rope: a short part from the ring over the curb, and a long part straight down into the shaft.
      // The rope has a weak light of its own, so the adventurer sees it with no lantern. The long part moves with a pull and with an answer.
      const P = (M.shafts || []).find(q => q.id === o.shaft), edge = P ? P.z1 - o.thick : o.z - 0.2;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(o.ring / 2, 0.012, 8, 18), mats.iron);
      ring.position.set(o.x, o.y + o.ring / 2, o.z); ring.rotation.y = Math.PI / 2;
      const pale = fill(new THREE.MeshStandardMaterial({ color: 0xd8cfb4, roughness: 1, metalness: 0 }), true);
      pale.emissive.set(0x2a2822);
      const over = new THREE.Mesh(new THREE.BoxGeometry(o.thick, o.thick, Math.abs(o.z - edge) + o.thick), pale);
      over.position.set(o.x, o.y + o.thick / 2, (o.z + edge) / 2);
      const down = new THREE.Mesh(new THREE.CylinderGeometry(o.thick / 2, o.thick / 2, o.down, 8), pale);
      down.position.set(o.x, o.y + o.thick / 2 - o.down / 2, edge);
      over.userData.noCast = down.userData.noCast = true;
      scene.add(ring, over, down);
      // The light that stays in the shaft after a lantern went down on this rope. It makes no shadow, and it is off until then.
      let glow = null;
      if (o.glow && P) {
        const ground = M.floors.find(q => q.id === P.floor), level = ground ? ground.level || 0 : 0;
        glow = new THREE.PointLight(0xffb060, 0, o.glow.reach, LIGHT.lamp.fall);
        glow.position.set(o.x, level - o.glow.depth + 0.1, P.z1 - (o.off || 0.15));
        scene.add(glow);
      }
      ropes.push({ def: o, down, y: down.position.y, pullAt: -Infinity, jerkAt: -Infinity, hold: 0, glow, creakAt: -Infinity });
      continue;
    }
    if (o.kind === 'tube') {
      // A brass map tube that lies along the curb: a cylinder, a cap at each end, and a loop of the pale rope around its middle. Cylinders only.
      // The brass has a weak light of its own: a glint that the adventurer sees with no lantern. The tube is not in the picture before the rope brings it up.
      const brass = fill(mats.brass.clone(), true); brass.emissive.set(0x3a2a0c);
      const pale = fill(new THREE.MeshStandardMaterial({ color: 0xd8cfb4, roughness: 1, metalness: 0 }), true); pale.emissive.set(0x2a2822);
      const group = new THREE.Group(), r = o.thick / 2;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, o.long, 14), brass);
      const loop = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.008, r + 0.008, 0.03, 14), pale);
      group.add(body, loop);
      for (const side of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.005, r + 0.005, 0.03, 14), brass); cap.position.y = side * (o.long / 2 - 0.015); group.add(cap); }
      // The axis of a cylinder is up. The turn puts it along the curb, from west to east.
      group.rotation.z = Math.PI / 2;
      group.position.set(o.x, o.y + r + 0.005, o.z);
      group.visible = false;
      scene.add(group);
      tubes.push({ def: o, group, x: group.position.x, y: group.position.y, z: group.position.z, sendAt: -Infinity });
      continue;
    }
    if (o.kind === 'roll') {
      // A rolled sheet that lies along the curb: a dark grey cylinder, and a loop of the pale rope around its middle. Cylinders only.
      // It has a weak light of its own, so the adventurer sees it with no lantern. It is not in the picture before the rope brings it up.
      const grey = fill(new THREE.MeshStandardMaterial({ color: 0x4a4744, roughness: 1, metalness: 0 }), true); grey.emissive.set(0x1c1b1a);
      const pale = fill(new THREE.MeshStandardMaterial({ color: 0xd8cfb4, roughness: 1, metalness: 0 }), true); pale.emissive.set(0x2a2822);
      const group = new THREE.Group(), r = o.thick / 2;
      group.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, o.long, 14), grey), new THREE.Mesh(new THREE.CylinderGeometry(r + 0.007, r + 0.007, 0.03, 14), pale));
      group.rotation.z = Math.PI / 2;
      group.position.set(o.x, o.y + r + 0.005, o.z);
      group.visible = false;
      scene.add(group);
      rolls.push({ def: o, group });
      continue;
    }
    if (o.kind === 'coal-bit') {
      // A small lump of coal on the floor. It glows as the lump in the dish, with no halo and no light of its own. It is gone after the adventurer made a mark with it.
      const bit = new THREE.Mesh(new THREE.IcosahedronGeometry(o.size / 2, 0), new THREE.MeshBasicMaterial({ color: 0x58e8c4, fog: false }));
      bit.scale.set(1, 0.7, 0.8);
      bit.position.set(o.x, o.y + o.size * 0.35, o.z);
      scene.add(bit);
      bits.push({ def: o, mesh: bit });
      continue;
    }
    if (o.kind === 'chalk-lump') {
      // A white lump of chalk: a small rough body that lies on its place. It is in the picture until the adventurer takes it.
      const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(o.size / 2, 0), mats.chalk);
      lump.scale.set(1, 0.6, 0.7);
      lump.position.set(o.x, o.y + o.size * 0.3, o.z);
      scene.add(lump);
      lumps.push({ def: o, mesh: lump });
      continue;
    }
    if (o.kind === 'bar') {
      // A wooden bar across a door, in two iron brackets on the wall beside the door. The bar is along the door, from north to south.
      const bar = new THREE.Mesh(boxGeometry(0.08, 0.1, o.length, 1), mats.wood);
      bar.position.set(o.x + 0.04, o.y, o.z);
      scene.add(bar);
      for (const side of [-1, 1]) {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.06), mats.iron);
        bracket.position.set(o.x + 0.04, o.y - 0.02, o.z + side * (o.length / 2 - 0.12));
        scene.add(bracket);
      }
      bars.push({ def: o, mesh: bar });
      continue;
    }
    if (o.kind !== 'sheet') continue;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), fill(new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9 }), true));
    sheet.rotation.order = 'YXZ';
    sheet.rotation.set(-Math.PI / 2, 0.12, 0);
    sheet.position.set(o.x, o.y + 0.004, o.z);
    scene.add(sheet);
  }
  // The chalk marks on the floor: short lines along each trail, 0.4 m apart. Each mark has its own material, because the light of the lantern shows each mark alone.
  const marks = [];
  for (const tr of M.trails || []) {
    for (let n = 0; n + 1 < tr.points.length; n++) {
      const [ax, az] = tr.points[n], [bx, bz] = tr.points[n + 1], len = Math.hypot(bx - ax, bz - az);
      for (let at = 0.2; at < len; at += 0.4) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xece8dc, transparent: true, opacity: 0, depthWrite: false });
        const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.05), mat);
        mark.rotation.order = 'YXZ';
        mark.rotation.set(-Math.PI / 2, Math.atan2(-(bz - az), bx - ax), 0);
        mark.position.set(ax + (bx - ax) * at / len, 0.006, az + (bz - az) * at / len);
        mark.visible = false;
        scene.add(mark);
        marks.push({ mark, mat, x: mark.position.x, z: mark.position.z });
      }
    }
  }
  // The actors. The Listener is a stone box with a stone ball as its head. One eye is carved on the front of the head.
  // The front of the group is to -z, as for the camera, so the yaw of the state turns it.
  const actors = [], eyeHeld = new THREE.Color(LIGHT.eye.held);
  for (const a of M.actors || []) {
    const group = new THREE.Group(), b = a.body, hr = a.head / 2;
    const stone = fill(new THREE.MeshStandardMaterial({ map: mats.lectern.map, color: 0x9d9a96, roughness: 0.95, metalness: 0 }), true);
    const body = new THREE.Mesh(boxGeometry(b.w, b.h, b.d, 1), stone);
    body.position.y = b.h / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(hr, 20, 14), stone);
    head.position.y = b.h + hr;
    const face = new THREE.Group();
    face.position.set(0, b.h + hr, -(hr + 0.004));
    face.rotation.y = Math.PI;
    const closed = new THREE.Mesh(new THREE.PlaneGeometry(hr * 1.5, hr * 1.5), closedMat);
    const open = new THREE.Mesh(new THREE.PlaneGeometry(hr * 1.5, hr * 1.5), new THREE.MeshBasicMaterial({ map: canvasTexture(256, eyeBlue, false), transparent: true, depthWrite: false, fog: false }));
    const frost = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(128, frostSprite, false), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    frost.position.set(0, 0, 0.03);
    // The lamp of the eye (world 40): a point light in front of the surface of the head, with the numbers of "lamp" in the map. It moves and turns with the figure.
    // Its range is a little more than the distance of the map, as for the lantern, because the light is weak at its edge. It has the fall of the lantern.
    // It makes shadows, so a wall stops it. The shadow picture gets a new picture only when the figure moved or a door moved: see the frame.
    const K = a.lamp || null, eyeShadow = !!K && LIGHT.eye.shadow;
    const light = new THREE.PointLight(LIGHT.eye.awake, 0, K ? K.reach * LIGHT.lamp.reach : 5, K ? LIGHT.lamp.fall : 1.6);
    light.position.set(0, 0, K ? K.front - 0.004 : 0.35);
    if (eyeShadow) {
      shadow(light, 12, K.map, false);
      light.shadow.autoUpdate = false; light.shadow.needsUpdate = true; light.shadow.radius = LIGHT.shadow.soft;
      // The body and the head of the Listener make no shadow from this lamp. They make their shadows from each other lamp as before.
      // While the shadow picture of this lamp is drawn, each of the two draws no triangle.
      for (const m of [body, head]) {
        m.onBeforeShadow = (r, o, cam, shadowCam, geo) => { if (shadowCam === light.shadow.camera) geo.setDrawRange(0, 0); };
        m.onAfterShadow = (r, o, cam, shadowCam, geo) => { if (shadowCam === light.shadow.camera) geo.setDrawRange(0, Infinity); };
      }
    }
    // The eye of a locked Listener: the open eye of the walls, in a dim amber.
    const amber = new THREE.Mesh(new THREE.PlaneGeometry(hr * 1.5, hr * 1.5), new THREE.MeshBasicMaterial({ map: openMat.map, color: 0x8f6a35, transparent: true, depthWrite: false, fog: false }));
    open.visible = frost.visible = amber.visible = false;
    face.add(closed, open, amber, frost, light);
    // The head and the face are in one group that turns about the upright axis of the figure (world 55): the head of the sleeping Listener follows the steps
    // of the adventurer. The body and the mark on its back do not turn with it.
    // Since world 56 the group is at the centre of the head ball, and the head can also bow about that centre: the awake Listener looks down at the adventurer.
    // The order of the two turns is: first the turn about the upright axis, then the bow. The eye, its glow and its lamp are parts of the face and bow with it.
    const neck = new THREE.Group();
    neck.position.set(0, b.h + hr, 0);
    neck.rotation.order = 'YXZ';
    head.position.y = 0;
    face.position.set(0, 0, -(hr + 0.004));
    neck.add(head, face);
    group.add(body, neck);
    // The dust of the neck: pale points that fall from the foot of the head ball when a turn of the head stops because of a look. They have no light of their own.
    const heed = a.heed || null, dn = heed ? heed.dust.points : 0, dpos = new Float32Array(dn * 3), dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const neckDust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xb9b2a6, size: 0.02, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    neckDust.frustumCulled = false; neckDust.visible = false;
    scene.add(neckDust);
    // The mark on the back of the body: a tally of the builders, on a flat plane a little behind the surface. The front of the figure is to -z, so the back is to +z.
    // The plane is a child of the figure and turns with it. Its material has no light of its own: the mark takes light from lamps only. It makes no shadow.
    if (a.mark) {
      const mark = new THREE.Mesh(new THREE.PlaneGeometry(a.mark.wide, a.mark.tall), new THREE.MeshStandardMaterial({ map: backMark(a), transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }));
      mark.position.set(0, a.mark.y, b.d / 2 + a.mark.off);
      mark.userData.noCast = true;
      group.add(mark);
    }
    group.position.set(a.x, 0, a.z);
    group.rotation.y = a.yaw;
    scene.add(group);
    actors.push({ def: a, group, neck, neckDust, dpos, dustAt: -Infinity, dustFrom: [0, 0], gritPan: 0, closed, open, amber, frost, light, level: 0, tint: 0, clear: 1, sig: NaN, eyeShadow,
      ring: Array.from({ length: dn }, (_, i) => [Math.cos(i * 2.399963 + 0.4), Math.sin(i * 2.399963 + 0.4), 0.6 + 0.4 * ((i * 5) % Math.max(1, dn)) / Math.max(1, dn)]) });
  }
  // The light of the lantern. It is at the lantern on the floor, and at the adventurer after the take.
  // The range of the light is a little more than the distance that the map gives, because the light is weak at its edge.
  // The light is at the flame of the lantern, in the cage. Thus the posts and the base of the lantern make shadows in the room.
  const lampLight = new THREE.PointLight(lantern ? lantern.def.model.color : 0xffb060, 0, 4, LIGHT.lamp.fall);
  if (lantern) { shadow(lampLight, 12, LIGHT.lamp.map, false); meters.push({ light: lampLight, weight: LIGHT.lamp.weight }); }
  scene.add(lampLight);
  // The carried lantern is the same model, in the world, at the hand of the adventurer. The view has no flat lantern on the screen.
  // "yaw" follows the turn of the adventurer a little late. "sway" is 1 while the adventurer walks and goes to 0 at rest.
  // "near" is the part of the full distance from the adventurer: less than 1 when a wall is in the way.
  // "outAt" and "onAt" are the times of the last end and the last start of the flame, in seconds of the clock of the view.
  const hand = { yaw: 0, sway: 0, near: 1, dist: 0, outAt: -Infinity, onAt: -Infinity };
  // The draught at the flame of the carried lantern, as the view shows it: the value and the direction of the wind, a short time behind the simulation.
  const gust = { d: 0, x: 0, z: 0 }, leanAxis = new THREE.Vector3(1, 0, 0);
  const flameAt = new THREE.Vector3();

  /* ---------- State ---------- */
  let S = C.create(1), running = false, prefs = { sound: true, invertY: false, ...api.prefs };
  const keys = new Set();
  let sheetPressed = false;
  let dyaw = 0, dpitch = 0, usePressed = false, quarterLeft = false, quarterRight = false, moved = false, bob = 0, lastStep = 0, pitDrop = 0, darkLevel = 0, torchDark = 0, shadowSign = NaN, exposure = LIGHT.exposure.base;
  const locked = () => document.pointerLockElement === canvas;
  const showHint = () => {
    if (!running) hint.textContent = '';
    else if (!locked()) hint.textContent = 'Click the view to look around with the mouse.';
    else if (!moved) hint.textContent = 'W A S D: move. Mouse: look. Q, E: quarter turn. F: use. Shift: run. The entrance is behind you.';
    else hint.textContent = '';
    hint.hidden = !hint.textContent;
  };
  // The start line shows for the first seconds of a run. The prompt and the panel follow the state.
  const INTRO_SECONDS = 8;
  let sheetDrawn = -Infinity;
  // An object in range wins over an exit zone, as in step().
  const showObject = () => {
    const o = running && S.near ? (M.objects || []).find(q => q.id === S.near) : null;
    const zone = running && !o && S.leaving ? (M.zones || []).find(q => q.id === S.leaving) : null;
    const sheet = running && S.sheet === true;
    intro.hidden = !(running && intro.textContent && S.t < INTRO_SECONDS && !S.reading && !sheet);
    prompt.hidden = !((o || zone) && !S.reading) || sheet;
    // The field sheet (world 58). The view draws it when it opens, and then again two times in each second: the world does not stop behind it.
    sheetBox.hidden = !sheet;
    if (!sheet) sheetDrawn = -Infinity;
    else if (performance.now() - sheetDrawn > 500) {
      sheetDrawn = performance.now();
      const P = C.sheetOf(S);
      sheetHold.replaceChildren(sheetCanvas(P, true));
    }
    if (o && !S.reading) prompt.textContent = C.promptOf(S, o);
    else if (zone && !S.reading) prompt.textContent = C.zonePrompt(zone);
    // A thing with the use "look" has no parchment panel: it has the look through its glass.
    const looks = !!(o && S.reading === o.id && o.use === 'look');
    panel.hidden = !(o && S.reading === o.id) || looks;
    if (o && S.reading === o.id && !looks) fillPanel(o);
    scope.style.display = looks ? 'flex' : 'none';
    if (looks) {
      const side = Math.round(stage.clientHeight * (o.part || 0.6)), picture = C.glassOf(S);
      scopeCanvas.style.width = scopeCanvas.style.height = side + 'px';
      scopeCanvas.setAttribute('aria-label', picture === 2
        ? 'The look through the glass: a small patch of stone floor in warm light. One square plinth stands on it, with a small stone figure on it: a short body, a round head and one closed eye. A long shadow goes to the lower left. On the front of the plinth are seven straight strokes: a group of five, and two.'
        : o.coal
          ? 'The look through the glass: black, with a weak blue-green haze at the right edge. A faint grey ring is at the edge, and pale dust drifts from the middle to the edge. To the right, a lump of coal glows blue-green in a brass dish, beside the rolled end of a bedroll. On the floor is a sign in coal: an open eye that looks up, and two short strokes.'
          : 'The look through the glass: black. A faint grey ring is at the edge, and pale dust drifts from the middle to the edge.');
      scopeFoot.textContent = o.foot || 'F: Close';
      glassPicture(scopeCanvas.getContext('2d'), o, picture, performance.now() / 1000, C.panOf(S), C.shadeOf ? C.shadeOf(S, o) : null);
    }
  };

  showHint();

  /* ---------- Sound: footsteps. A browser keeps sound off until the first click or key. ---------- */
  let audio = null;
  // Each sound of the world goes through one gain, so that the listening at a bore can make them all quiet. The sounds from below have a gain of their own,
  // behind a low filter. The two gains go to the output of the device.
  let master = null, under = null;
  const out = a => { if (!master || master.context !== a) { master = a.createGain(); master.gain.value = 1; master.connect(a['destination']); } return master; };
  const below = a => {
    if (!under || under.context !== a) {
      under = a.createGain(); under.gain.value = 1;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
      under.connect(lp).connect(a['destination']);
    }
    return under;
  };
  // The recorded sounds (world 59): see sounds.js. "shot" plays one by its name and returns true. With "false", the caller makes the sound as before world 59.
  // "to" in the options is out (the default) or below.
  const rec = makeRecorded(import.meta.url);
  const shot = (name, o = {}) => { const a = ctx(); return !!(a && rec.play(a, name, (o.to || out)(a), o)); };
  // One footstep (world 41): a soft tap of leather on stone, and the echoes of the kind of the place. The numbers are in MAP.footsteps.
  // The tap is noise of a short time through a band filter. Each echo is a copy of the tap, later and more quiet. "low" makes the pitch lower: each second step.
  // "to" is the node that gets the sound: the gain of the world, or the gain of the sounds from below. "level" is the level of the tap. The step has no direction.
  function footTap(kind, low, to, level) {
    if (!prefs.sound) return;
    const F = M.footsteps; if (!F) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const K = F.kinds[kind] || F.kinds.room, seconds = K.seconds || F.tap.seconds, band = (K.band || F.tap.band) * (low ? 1 - F.lower : 1);
      const n = Math.floor(audio.sampleRate * seconds), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const t = audio.currentTime, node = to(audio);
      // The recorded step: the tap is one take, and each echo is the same take again, later, more quiet and more dull. The level 0.225 is the usual level of a tap.
      const take = rec.pick(audio, 'foot');
      if (take) {
        const rate = (low ? 1 - F.lower / 2 : 1) * (0.96 + Math.random() * 0.08);
        for (const [after, part] of [[0, 1], ...K.echoes]) rec.play(audio, 'foot', node, { take, exact: true, rate, after, level: level / 0.225 * part, lowpass: after ? 1600 : 0 });
        return;
      }
      for (const [after, part] of [[0, 1], ...K.echoes]) {
        const src = audio.createBufferSource(), bp = audio.createBiquadFilter(), g = audio.createGain();
        src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = band; bp.Q.value = 0.9; g.gain.value = level * part;
        src.connect(bp).connect(g).connect(node); src.start(t + after);
      }
    } catch { /* no sound on this device */ }
  }
  // The level of a footstep: a part of the level of a step of the Listener at 1 m (see stoneStep).
  const footLevel = () => (M.footsteps ? M.footsteps.level : 0.25) * Math.max(0.12, Math.min(0.9, 2.2 / 1));
  const footstep = (kind, low) => footTap(kind, !!low, out, footLevel());
  // A soft paper sound: two short swishes of filtered noise, as when a page moves.
  function paper() {
    if (!prefs.sound) return;
    if (shot('paper')) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const len = 0.55, n = Math.floor(audio.sampleRate * len), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        // The envelope has two bumps, at 25 % and at 70 % of the sound.
        const env = Math.exp(-(((t - 0.25) / 0.12) ** 2)) + 0.7 * Math.exp(-(((t - 0.7) / 0.1) ** 2));
        d[i] = (Math.random() * 2 - 1) * env * (0.6 + 0.4 * Math.random());
      }
      const src = audio.createBufferSource(), bp = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 3400; bp.Q.value = 0.7; g.gain.value = 0.11;
      src.connect(bp).connect(g).connect(out(audio)); src.start();
    } catch { /* no sound on this device */ }
  }
  // The sound context, or null when the sound is off or the device has none.
  function ctx() {
    if (!prefs.sound) return null;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      rec.ready(audio);
      return audio;
    } catch { return null; }
  }
  // A low stone tone for an eye that opens. The tone number n is 1, 2 or 3. Each tone is higher than the one before.
  function stoneTone(n) {
    const a = ctx(); if (!a) return;
    // The recorded tone at three speeds: each tone is higher than the one before, as the made tones are.
    if (shot('stone_tone', { rate: [0.75, 1, 1.335][Math.max(0, Math.min(2, n - 1))], exact: true })) return;
    try {
      const f = [65.4, 87.3, 116.5][Math.max(0, Math.min(2, n - 1))], t = a.currentTime;
      const g = a.createGain(), lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 420;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      for (const [mult, type, vol] of [[1, 'sine', 1], [2, 'triangle', 0.35], [3.01, 'sine', 0.12]]) {
        const o = a.createOscillator(), og = a.createGain();
        o.type = type; o.frequency.value = f * mult; og.gain.value = vol;
        o.connect(og).connect(lp); o.start(t); o.stop(t + 1.9);
      }
      lp.connect(g).connect(out(a));
    } catch { /* no sound on this device */ }
  }
  // The stone rasp of a lid that lifts: noise in a loop behind a band filter. "p" is the progress of the lid, from 0 to 1: the filter goes up with it, between the two frequencies of the map.
  // The level is a part of the level of the stone tone (0.42). With p = 0, the rasp stops in a short time. The view calls this function in each frame, from the state.
  let raspNode = null;
  function raspTo(p, lift) {
    const stop = () => { if (raspNode) { try { raspNode.g.gain.setTargetAtTime(0, raspNode.a.currentTime, 0.02); } catch { /* no sound on this device */ } } };
    if (!(p > 0)) { stop(); return; }
    const a = ctx(); if (!a) { stop(); return; }
    try {
      if (!raspNode || raspNode.a !== a) {
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * (0.75 + 0.25 * Math.sin(i / a.sampleRate * 2 * Math.PI * 23)); }
        const step = d[n - 1] - d[0];
        for (let i = 0; i < n; i++) d[i] -= step * i / n;
        const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
        // The recorded rasp plays in a loop behind a low-pass filter, and its speed goes up with the lid. The made rasp has a band filter that goes up.
        const L = rec.buffer(a, 'rasp_loop');
        if (L) { src.buffer = L.buf; src.loop = true; src.loopStart = L.loopStart; src.loopEnd = L.loopEnd; bp.type = 'lowpass'; bp.Q.value = 0.7; }
        else { src.buffer = buf; src.loop = true; bp.type = 'bandpass'; bp.Q.value = 1.2; }
        g.gain.value = 0;
        src.connect(bp).connect(g).connect(out(a)); src.start();
        raspNode = { a, bp, g, src, k: L ? L.level : 0 };
      }
      const R = lift.rasp;
      if (raspNode.k) { raspNode.bp.frequency.setTargetAtTime(1200 + 2400 * p, a.currentTime, 0.03); raspNode.src.playbackRate.setTargetAtTime(0.85 + 0.3 * p, a.currentTime, 0.05); }
      else raspNode.bp.frequency.setTargetAtTime(R.from + (R.to - R.from) * p, a.currentTime, 0.03);
      raspNode.g.gain.setTargetAtTime(raspNode.k ? raspNode.k * R.level : 0.42 * R.level, a.currentTime, 0.04);
    } catch { /* no sound on this device */ }
  }
  // The quiet grit of the head of the sleeping Listener that turns (world 55): the rasp of the wall eyes with its filter at one frequency, in a loop,
  // with the pan of a step of the Listener from the start of the turn. The level is a part of the level of the stone tone (0.42).
  // The view calls it in each frame, from the state: it plays while the head turns, and it stops in a short time when the head stops.
  let gritNode = null;
  function gritTo(on, G, pan) {
    const stop = () => { if (gritNode) { try { gritNode.g.gain.setTargetAtTime(0, gritNode.a.currentTime, 0.03); } catch { /* no sound on this device */ } } };
    if (!on || !G) { stop(); return; }
    const a = ctx(); if (!a) { stop(); return; }
    try {
      if (!gritNode || gritNode.a !== a) {
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * (0.7 + 0.3 * Math.sin(i / a.sampleRate * 2 * Math.PI * 17)); }
        const step = d[n - 1] - d[0];
        for (let i = 0; i < n; i++) d[i] -= step * i / n;
        const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), p = typeof a.createStereoPanner === 'function' ? a.createStereoPanner() : null;
        // The recorded grit plays in a loop behind a low-pass filter. The made grit has a band filter.
        const L = rec.buffer(a, 'grit_loop');
        if (L) { src.buffer = L.buf; src.loop = true; src.loopStart = L.loopStart; src.loopEnd = L.loopEnd; bp.type = 'lowpass'; bp.frequency.value = 2400; bp.Q.value = 0.7; }
        else { src.buffer = buf; src.loop = true; bp.type = 'bandpass'; bp.frequency.value = G.band; bp.Q.value = 1.2; }
        g.gain.value = 0;
        if (p) src.connect(bp).connect(g).connect(p).connect(out(a)); else src.connect(bp).connect(g).connect(out(a));
        src.start();
        gritNode = { a, g, p, k: L ? L.level : 0 };
      }
      if (gritNode.p) gritNode.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan || 0)), a.currentTime, 0.02);
      gritNode.g.gain.setTargetAtTime(gritNode.k ? gritNode.k * G.level : 0.42 * G.level, a.currentTime, 0.04);
    } catch { /* no sound on this device */ }
  }
  // The soft stone tick of a lid that falls shut: one short knock of low noise. "lower" makes it lower by that part: the refusal of a wrong look.
  const lidTick = (lower = 0) => shot('lid_tick', { rate: 1 - lower }) || noiseSound(0.07, 900 * (1 - lower), 0.16, t => (1 - t) ** 4);
  // Filtered noise with an envelope. "shape(t)" gives the level for t from 0 to 1.
  function noiseSound(seconds, cutoff, gain, shape) {
    const a = ctx(); if (!a) return;
    try {
      const n = Math.floor(a.sampleRate * seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * shape(i / n); }
      const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = cutoff; g.gain.value = gain;
      src.connect(lp).connect(g).connect(out(a)); src.start();
    } catch { /* no sound on this device */ }
  }
  // A dull sound for the eyes that close.
  const dullSound = () => shot('dull') || noiseSound(0.35, 150, 0.6, t => (1 - t) ** 3);
  // Stone that grinds on stone, for the slab that sinks. The level goes up and down a little, many times each second. It stays below the stone tones.
  const grindSound = seconds => shot('grind', { seconds }) || noiseSound(seconds, 340, 0.1, t => Math.min(1, t * 12, (1 - t) * 6) * (0.6 + 0.12 * Math.sin(t * seconds * 57) + 0.06 * Math.sin(t * seconds * 131)));

  // A short metal sound for the take of the lantern: two high tones that go away fast.
  function clink() {
    const a = ctx(); if (!a) return;
    if (shot('clink')) return;
    try {
      const t = a.currentTime;
      for (const [f, at, vol] of [[1480, 0, 0.16], [2210, 0.05, 0.1]]) {
        const o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.4);
        o.connect(g).connect(out(a)); o.start(t + at); o.stop(t + at + 0.45);
      }
    } catch { /* no sound on this device */ }
  }
  // The low tone when the Listener wakes: a deep tone for 2.5 seconds, with a slow beat.
  // "level" is a part of the usual level, and "lower" makes each tone lower by that part: the Listener that sleeps again has the tone lower and more quiet.
  function wakeTone(level = 1, lower = 0) {
    const a = ctx(); if (!a) return;
    if (shot('wake', { level, rate: 1 - lower, exact: true })) return;
    try {
      const t = a.currentTime, g = a.createGain(), lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 300;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * level, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      for (const [f0, type, vol] of [[46.2, 'sine', 1], [47.4, 'sine', 0.8], [92.4, 'triangle', 0.3]]) {
        const o = a.createOscillator(), og = a.createGain(), f = f0 * (1 - lower);
        o.type = type; o.frequency.value = f; og.gain.value = vol;
        o.connect(og).connect(lp); o.start(t); o.stop(t + 2.7);
      }
      lp.connect(g).connect(out(a));
    } catch { /* no sound on this device */ }
  }
  // One step of the Listener: a short, heavy stone sound. It is louder when the Listener is nearer.
  // Since world 38 it has a direction. "e" is the event of the step, with the values of stepSound() in core.js: "pan" for a stereo panner, "filter" for a low-pass filter
  // and "level" as a factor for the level. The heavy body of the step is the noise below 240 Hz, as before. A quiet rough part above 600 Hz is with it, so that
  // the filter has a thing to remove: in front, at 3500 Hz, the step has its grit. Behind, at 700 Hz, it is dull and low. Between two steps, no value glides.
  // If the browser has no stereo panner, the step plays as before world 38.
  function stoneStep(e) {
    const level = Math.max(0.12, Math.min(0.9, 2.2 / Math.max(1, e.d))), shape = t => (1 - t) ** 2.5;
    const a = ctx(); if (!a) return;
    // The recorded step: the level of the made step, the pan and the filter of the direction.
    if (shot('stone_step', { level: level * (Number.isFinite(e.level) ? e.level : 1), pan: e.pan, lowpass: e.filter })) return;
    if (typeof a.createStereoPanner !== 'function' || !Number.isFinite(e.pan) || !Number.isFinite(e.filter)) { noiseSound(0.16, 240, level, shape); return; }
    try {
      const n = Math.floor(a.sampleRate * 0.16), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * shape(i / n); }
      const src = a.createBufferSource(), body = a.createBiquadFilter(), rough = a.createBiquadFilter(), part = a.createGain(), dir = a.createBiquadFilter(), g = a.createGain(), pan = a.createStereoPanner();
      src.buffer = buf;
      body.type = 'lowpass'; body.frequency.value = 240;
      rough.type = 'highpass'; rough.frequency.value = 600; part.gain.value = 0.35;
      dir.type = 'lowpass'; dir.frequency.value = e.filter;
      g.gain.value = level * (Number.isFinite(e.level) ? e.level : 1);
      pan.pan.value = Math.max(-1, Math.min(1, e.pan));
      src.connect(body).connect(dir);
      src.connect(rough).connect(part).connect(dir);
      dir.connect(g).connect(pan).connect(out(a));
      src.start();
    } catch { /* no sound on this device */ }
  }
  // The sound when the Listener reaches the adventurer.
  const caughtSound = () => shot('caught') || noiseSound(0.9, 120, 1, t => (1 - t) ** 2);
  // The sounds of world 12. Each one is filtered noise.
  // A brief stone scrape, for the plate below the adventurer.
  const scrapeSound = () => shot('scrape') || noiseSound(0.22, 1100, 0.1, t => Math.sin(Math.PI * t));
  // A heavy stone clunk for the plate that locks, and then the iron bolts.
  const clunkSound = () => { if (shot('clunk')) return; noiseSound(0.55, 110, 1, t => (1 - t) ** 3); setTimeout(() => noiseSound(0.09, 2600, 0.22, t => (1 - t) ** 2), 160); setTimeout(() => noiseSound(0.09, 2400, 0.2, t => (1 - t) ** 2), 290); };
  // A stone grind that is far away: low and quiet.
  const farGrind = seconds => shot('grind', { seconds, level: 0.5, lowpass: 500 }) || noiseSound(seconds, 170, 0.07, t => Math.min(1, t * 8, (1 - t) * 5) * (0.7 + 0.1 * Math.sin(t * seconds * 43)));
  // The far grind with a direction (world 51). The simulation gives the pan, the filter and the level for the place and the look: see grindSound() in core.js.
  // The heavy body of the grind is the noise below 170 Hz, as before. A quiet rough part above 400 Hz is with it, so that the filter has a thing to remove:
  // in front, at 1800 Hz, the grind is clear. Behind, at 500 Hz, it is dull and low. The frame calls grindFollow() while the grind plays, and each value glides.
  // If the browser has no stereo panner, the grind plays as before world 51.
  let grindNode = null;
  function dirGrind(g, v) {
    const a = ctx(); if (!a) return;
    if (typeof a.createStereoPanner !== 'function' || !v) { farGrind(g.time); return; }
    // The recorded grind, far: half of its level. The frame moves its filter, its level and its pan, as for the made grind.
    const R = rec.play(a, 'grind', out(a), { seconds: g.time, level: 0.5 * v.level, lowpass: v.filter, pan: v.pan });
    if (R && R.lp && R.pan) { grindNode = { a, dir: R.lp, level: R.g, pan: R.pan, until: a.currentTime + g.time, glide: g.sound.glide, base: 0.5 * R.level }; return; }
    if (R) return;
    try {
      const seconds = g.time, n = Math.floor(a.sampleRate * seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0), shape = t => Math.min(1, t * 8, (1 - t) * 5) * (0.7 + 0.1 * Math.sin(t * seconds * 43));
      let brown = 0;
      for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * shape(i / n); }
      const src = a.createBufferSource(), body = a.createBiquadFilter(), rough = a.createBiquadFilter(), part = a.createGain(), dir = a.createBiquadFilter(), level = a.createGain(), pan = a.createStereoPanner();
      src.buffer = buf;
      body.type = 'lowpass'; body.frequency.value = 170;
      rough.type = 'highpass'; rough.frequency.value = 400; part.gain.value = 0.35;
      dir.type = 'lowpass'; dir.frequency.value = v.filter;
      level.gain.value = 0.07 * v.level;
      pan.pan.value = Math.max(-1, Math.min(1, v.pan));
      src.connect(body).connect(dir);
      src.connect(rough).connect(part).connect(dir);
      dir.connect(level).connect(pan).connect(out(a));
      src.start();
      grindNode = { a, dir, level, pan, until: a.currentTime + seconds, glide: g.sound.glide };
    } catch { /* no sound on this device */ }
  }
  // While the grind plays, its direction follows the look and the place of the adventurer. Each value goes to its new value in the glide time.
  function grindFollow(v) {
    const G = grindNode;
    if (!G || !v) return;
    try {
      if (G.a.currentTime >= G.until) { grindNode = null; return; }
      const now = G.a.currentTime, tc = G.glide / 3;
      G.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, v.pan)), now, tc);
      G.dir.frequency.setTargetAtTime(v.filter, now, tc);
      G.level.gain.setTargetAtTime((G.base || 0.07) * v.level, now, tc);
    } catch { /* no sound on this device */ }
  }
  // The click of a latch, and the hollow clack of a pedestal with no latch.
  // A wooden bar that slides out of its brackets: a short scrape of wood, and then a heavy clack. After it, the door swings with a low creak.
  const barSound = () => {
    if (shot('bar')) { shot('door_creak', { after: 0.6 }); return; }
    noiseSound(0.3, 800, 0.18, t => Math.sin(Math.PI * t));
    setTimeout(() => noiseSound(0.2, 300, 0.8, t => (1 - t) ** 2.5), 320);
    setTimeout(() => noiseSound(0.9, 220, 0.14, t => Math.sin(Math.PI * t) * (0.7 + 0.3 * Math.sin(t * 40))), 450);
  };
  // Chalk on stone, quiet: three short strokes of dry, high noise in the given time.
  const chalkSound = seconds => shot('chalk', { seconds }) || noiseSound(seconds, 3200, 0.07, t => Math.sin(Math.PI * t) ** 0.5 * Math.abs(Math.sin(t * Math.PI * 3)) * (0.75 + 0.25 * Math.sin(t * seconds * 210)));
  // The rope. A creak of fibre: a short noise in the middle range whose level shakes fast. A low thud from far below. A quiet clink of the iron ring.
  // "level" is a part of the usual level, and "lower" makes the creak lower in pitch by that part: the answers to a wrong number of pulls use them.
  const creakSound = (level = 1, lower = 0) => shot('rope_creak', { level, rate: 1 - lower }) || noiseSound(0.38, 900 * (1 - lower), 0.22 * level, t => Math.sin(Math.PI * t) * (0.55 + 0.45 * Math.sin(t * 95 * (1 - lower))) ** 2);
  const thudSound = () => shot('far_thud') || noiseSound(0.7, 80, 0.75, t => Math.min(1, t * 14) * (1 - t) ** 3);
  // "level" is a part of the usual level: the answers to a wrong number of pulls have a more quiet clink.
  function ringClink(level = 1) {
    const a = ctx(); if (!a) return;
    // The ring has no recording of its own yet: it is the clink of the lantern, higher and more quiet.
    if (shot('clink', { level: 0.45 * level, rate: 1.45 })) return;
    try {
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.value = 1960;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * level, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(out(a)); o.start(t); o.stop(t + 0.32);
    } catch { /* no sound on this device */ }
  }
  // A knock of brass on stone: two short tones that are not in tune, behind a low-pass filter, so the knock is far. "level" is its loudness.
  function brassKnock(level) {
    const a = ctx(); if (!a) return;
    // The levels of the map go from 0.19 to 0.6. The usual level of the recorded knock is at 0.4.
    if (shot('brass_knock', { level: Math.max(0.03, Math.min(1.5, level / 0.4)) })) return;
    try {
      const t = a.currentTime, lp = a.createBiquadFilter(), g = a.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 1400;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.01, Math.min(0.6, level)), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      for (const [f, vol] of [[540, 1], [812, 0.6], [1290, 0.3]]) {
        const o = a.createOscillator(), og = a.createGain();
        o.type = 'triangle'; o.frequency.value = f; og.gain.value = vol;
        o.connect(og).connect(lp); o.start(t); o.stop(t + 0.5);
      }
      lp.connect(g).connect(out(a));
    } catch { /* no sound on this device */ }
  }
  // The bolts of the plate draw back, quiet and far: two short iron sounds behind a low filter, and then a short stone scrape.
  const releaseSound = () => {
    if (shot('release')) return;
    noiseSound(0.1, 900, 0.09, t => (1 - t) ** 2);
    setTimeout(() => noiseSound(0.1, 820, 0.08, t => (1 - t) ** 2), 260);
    setTimeout(() => noiseSound(0.3, 420, 0.07, t => Math.sin(Math.PI * t)), 620);
  };
  // Coal on stone, quiet: one rough stroke of dry noise in the given time.
  const coalScratch = seconds => shot('coal_scratch', { seconds }) || noiseSound(seconds, 2000, 0.09, t => Math.sin(Math.PI * t) ** 0.7 * (0.7 + 0.3 * Math.sin(t * seconds * 190)));
  // The listening at a bore. The gain of the world goes to the level "duck" in the time "fade", and back to 1 at the end.
  // The breath of air from below is low noise in a loop, without end, behind the low filter of the sounds from below. It plays only while the adventurer listens.
  let breath = null;
  function listenTo(o, on) {
    const a = on ? ctx() : audio; if (!a) return;
    try {
      out(a).gain.setTargetAtTime(on ? o.duck : 1, a.currentTime, o.fade / 3);
      if (!breath) {
        if (!on) return;
        const n = a.sampleRate * 4, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * (0.7 + 0.3 * Math.sin(i / n * Math.PI * 4)); }
        const step = d[n - 1] - d[0];
        for (let i = 0; i < n; i++) d[i] -= step * i / n;
        const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
        // The recorded breath of air, in a loop. It is behind the low filter of the sounds from below, as the made one.
        const L = rec.buffer(a, 'breath_loop');
        if (L) { src.buffer = L.buf; src.loop = true; src.loopStart = L.loopStart; src.loopEnd = L.loopEnd; lp.type = 'lowpass'; lp.frequency.value = 1200; }
        else { src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 240; }
        g.gain.value = 0;
        src.connect(lp).connect(g).connect(below(a)); src.start();
        breath = { a, g, k: L ? L.level : 0.2 };
      }
      breath.g.gain.setTargetAtTime(on ? breath.k : 0, breath.a.currentTime, 0.3);
    } catch { /* no sound on this device */ }
  }
  // A sound from below: filtered noise with an envelope, as noiseSound, but behind the low filter of the sounds from below, and not through the gain of the world.
  function farNoise(seconds, cutoff, gain, shape) {
    const a = ctx(); if (!a) return;
    try {
      const n = Math.floor(a.sampleRate * seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * shape(i / n); }
      const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = cutoff; g.gain.value = gain;
      src.connect(lp).connect(g).connect(below(a)); src.start();
    } catch { /* no sound on this device */ }
  }
  // A soft step of a person, from below: a short, dull pat. It is not the heavy stone step of the Listener.
  // Since world 41 it is the tap of a footstep with the echo of a room, behind the low filter of the sounds from below, with the level of the old sound.
  const softStep = () => footTap('room', false, below, 0.5);
  // A scratch of coal on stone, from below: the sound of the added stroke, far and dull.
  const farScratch = seconds => shot('coal_scratch', { to: below, seconds, level: 1.6 }) || farNoise(seconds, 1500, 0.32, t => Math.sin(Math.PI * t) ** 0.7 * (0.7 + 0.3 * Math.sin(t * seconds * 190)));
  // One small clink of brass, from below: the lantern.
  function farClink() {
    const a = ctx(); if (!a) return;
    if (shot('clink', { to: below })) return;
    try {
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.value = 1480;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(below(a)); o.start(t); o.stop(t + 0.37);
    } catch { /* no sound on this device */ }
  }
  // A quiet creak of brass, for the glass that turns: a short noise in the middle range whose level shakes.
  const brassCreak = () => shot('brass_creak') || noiseSound(0.16, 1700, 0.05, t => Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(t * 60)) ** 2);
  // A short click of brass, for the eye at the glass: two high tones that go away fast.
  function brassClick() {
    const a = ctx(); if (!a) return;
    if (shot('brass_click')) return;
    try {
      const t = a.currentTime;
      for (const [f, vol] of [[2350, 0.09], [3520, 0.05]]) {
        const o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        o.connect(g).connect(out(a)); o.start(t); o.stop(t + 0.1);
      }
    } catch { /* no sound on this device */ }
  }
  // A chisel on stone: one short, sharp tap, and a small scrape in the time of the cut. The two are quiet.
  // "level" is a part of the usual level: the tally of the threshold is cut at 60 %.
  const chiselSound = (level = 1) => { if (shot('chisel', { level })) return; noiseSound(0.045, 3600, 0.2 * level, t => (1 - t) ** 3); setTimeout(() => noiseSound(0.18, 1500, 0.06 * level, t => Math.sin(Math.PI * t)), 30); };
  // Chalk on wood: one short, dry tick.
  const tickSound = () => shot('chalk_tick') || noiseSound(0.05, 2400, 0.3, t => (1 - t) ** 3);
  // Steel on stone: one short, sharp scrape of high noise.
  const steelSound = () => shot('steel') || noiseSound(0.11, 5200, 0.32, t => Math.sin(Math.PI * t) ** 0.6 * (0.7 + 0.3 * Math.sin(t * 70)));
  const latchSound = () => { if (shot('latch')) return; noiseSound(0.05, 3200, 0.3, t => 1 - t); setTimeout(() => noiseSound(0.07, 1500, 0.3, t => (1 - t) ** 2), 90); };
  const clackSound = () => shot('clack') || noiseSound(0.14, 420, 0.4, t => (1 - t) ** 2);
  // A knock on stone (world 57), with no direction: a short dull noise through a band filter, at the level of the hollow clack. "to" is the node that gets it:
  // the level of the world for a knock of the adventurer, or the level of the sounds from below for a tap. "level" is a part of the level.
  function stoneKnock(K, to, level) {
    const a = ctx(); if (!a) return;
    if (rec.play(a, 'stone_knock', to(a), { level })) return;
    try {
      const n = Math.floor(a.sampleRate * K.knock.seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = K.knock.band; bp.Q.value = 0.9; g.gain.value = 0.4 * 2 * level;
      src.connect(bp).connect(g).connect(to(a)); src.start();
    } catch { /* no sound on this device */ }
  }
  // The hollow tail of a knock at the plug: one low tone that fades. It says that a deep space is behind the stone.
  function hollowTail(K) {
    const a = ctx(); if (!a) return;
    if (shot('hollow_tail', { level: K.tail.level, seconds: K.tail.fade + 0.4, exact: true })) return;
    try {
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(K.tail.tone * 1.06, t); o.frequency.exponentialRampToValueAtTime(K.tail.tone, t + 0.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4 * K.tail.level, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + K.tail.fade);
      o.connect(g).connect(out(a)); o.start(t); o.stop(t + K.tail.fade + 0.05);
    } catch { /* no sound on this device */ }
  }
  // A push at a closed, barred door (world 47), with no direction. One dull knock of wood: noise through a band filter, at the level of the hollow clack.
  // Then the bar rattles in its two iron brackets on the far side: two short clinks behind a low-pass filter, at a part of the level of the knock.
  // Then a short, quiet creak of wood. "K" has the numbers of the map.
  function tryDoorSound(K) {
    const a = ctx(); if (!a) return;
    if (shot('door_try')) return;
    try {
      const n = Math.floor(a.sampleRate * K.knock.seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = K.knock.band; bp.Q.value = 0.8; g.gain.value = 0.4 * 2.2;
      src.connect(bp).connect(g).connect(out(a)); src.start();
    } catch { /* no sound on this device */ }
    const clink = () => noiseSound(0.05, K.rattle.low, 0.4 * K.rattle.level, t => (1 - t) ** 3);
    setTimeout(clink, K.rattle.after * 1000);
    setTimeout(clink, (K.rattle.after + K.rattle.apart) * 1000);
    setTimeout(() => noiseSound(K.creak, 260, 0.07, t => Math.sin(Math.PI * t) * (0.7 + 0.3 * Math.sin(t * 34))), (K.rattle.after + K.rattle.apart + 0.06) * 1000);
  }
  // The adventurer lands on the wood of a pit.
  const fallSound = () => shot('fall') || noiseSound(0.32, 190, 0.8, t => (1 - t) ** 2);
  // Wind in leaves, quiet: noise with high parts only, whose level goes up and down in slow and fast waves.
  // The sharp hiss of a flame that the wind blows out: a short sound of high noise.
  // The flutter of a flame in the draught (world 43): noise in a loop through a band filter, with its level pulsed some times each second. "d" is the draught value.
  // The level is d times a part of the level of the hiss (0.28). It has no direction. With d = 0, it stops in a short time. The view calls it in each frame.
  let flutterNode = null;
  function flutterTo(d, F) {
    const stop = () => { if (flutterNode) { try { flutterNode.g.gain.setTargetAtTime(0, flutterNode.a.currentTime, 0.04); } catch { /* no sound on this device */ } } };
    if (!(d > 0) || !F) { stop(); return; }
    const a = ctx(); if (!a) { stop(); return; }
    try {
      if (!flutterNode || flutterNode.a !== a) {
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), data = buf.getChannelData(0);
        for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
        const src = a.createBufferSource(), bp = a.createBiquadFilter(), pulse = a.createGain(), g = a.createGain(), osc = a.createOscillator(), depth = a.createGain();
        // The recorded flutter has its own pulse. It goes to the level node directly, with no band filter and no made pulse.
        const L = rec.buffer(a, 'flutter_loop');
        if (L) {
          src.buffer = L.buf; src.loop = true; src.loopStart = L.loopStart; src.loopEnd = L.loopEnd; g.gain.value = 0;
          src.connect(g).connect(out(a)); src.start();
          flutterNode = { a, g, k: L.level };
          flutterNode.g.gain.setTargetAtTime(flutterNode.k * F.level * Math.min(1, d) * 2, a.currentTime, 0.05);
          return;
        }
        src.buffer = buf; src.loop = true; bp.type = 'bandpass'; bp.frequency.value = F.band; bp.Q.value = 1;
        // The pulse: the level goes between 0.1 and 0.9 of its value, as a sine wave.
        pulse.gain.value = 0.5; osc.type = 'sine'; osc.frequency.value = F.pulse; depth.gain.value = 0.4;
        osc.connect(depth).connect(pulse.gain);
        g.gain.value = 0;
        src.connect(bp).connect(pulse).connect(g).connect(out(a)); src.start(); osc.start();
        flutterNode = { a, g };
      }
      flutterNode.g.gain.setTargetAtTime((flutterNode.k || 0.28) * F.level * Math.min(1, d) * 2, a.currentTime, 0.05);
    } catch { /* no sound on this device */ }
  }
  // "level" is a part of the usual level: a torch that dies has the hiss at the part of the map.
  // "direct": the hiss goes to the output of the device, and not through the level of the world. The catch uses it.
  function hissSound(level = 1, direct = false) {
    const a = ctx(); if (!a) return;
    if (rec.play(a, 'hiss', direct ? a['destination'] : out(a), { level })) return;
    try {
      const n = Math.floor(a.sampleRate * 0.4), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.2;
      const src = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 3200; g.gain.value = 0.28 * level;
      src.connect(hp).connect(g).connect(direct ? a['destination'] : out(a)); src.start();
    } catch { /* no sound on this device */ }
  }
  // The soft whoosh of a flame that starts.
  const whooshSound = () => shot('whoosh') || noiseSound(0.7, 650, 0.4, t => Math.sin(Math.PI * t) ** 1.5);
  // The hum of the wind in the room of the draught: a low noise that plays without end while the adventurer is there.
  // The noise is 4 seconds long and plays in a loop. Its end has the same level as its start, so the loop has no click.
  // "on" is the level of the hum: 0 is off, 1 is the level of the gallery, and a larger number is louder.
  let hum = null, humOn = 0;
  function setHum(on) {
    on = Number(on) || 0;
    if (on === humOn) return;
    humOn = on;
    try {
      if (!hum) {
        const a = on ? ctx() : null; if (!a) { humOn = 0; return; }
        const n = a.sampleRate * 4, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < n; i++) { brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = brown * 6 * (0.8 + 0.2 * Math.sin(i / n * Math.PI * 6)); }
        const step = d[n - 1] - d[0];
        for (let i = 0; i < n; i++) d[i] -= step * i / n;
        const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
        // The recorded wind, in a loop, behind a low-pass filter that keeps it deep.
        const L = rec.buffer(a, 'hum_loop');
        if (L) { src.buffer = L.buf; src.loop = true; src.loopStart = L.loopStart; src.loopEnd = L.loopEnd; lp.type = 'lowpass'; lp.frequency.value = 900; }
        else { src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 150; }
        g.gain.value = 0;
        src.connect(lp).connect(g).connect(out(a)); src.start();
        hum = { a, g, k: L ? L.level : 0.16 };
      }
      hum.g.gain.setTargetAtTime(hum.k * on, hum.a.currentTime, 0.5);
    } catch { /* no sound on this device */ }
  }
  function windSound(seconds) {
    const a = ctx(); if (!a) return;
    if (shot('leaves', { seconds })) return;
    try {
      const n = Math.floor(a.sampleRate * seconds), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const t = i / n, env = Math.sin(Math.PI * t) ** 0.7;
        const rustle = 0.55 + 0.25 * Math.sin(t * seconds * 7.3) + 0.2 * Math.sin(t * seconds * 23.1 + 1.3);
        d[i] = (Math.random() * 2 - 1) * env * rustle;
      }
      const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.5; g.gain.value = 0.05;
      src.connect(bp).connect(g).connect(out(a)); src.start();
    } catch { /* no sound on this device */ }
  }

  /* ---------- Input ---------- */
  const typing = e => e.target instanceof HTMLElement && e.target.matches('input, textarea, select, [contenteditable]');
  const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ', 'KeyF', 'KeyM', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  const visible = () => !!stage.offsetParent;
  addEventListener('keydown', e => {
    if (!running || !visible() || typing(e) || e.metaKey || e.ctrlKey || e.altKey || !GAME_KEYS.has(e.code)) return;
    // A button or a tab that has the focus keeps its arrow keys.
    if (e.code.startsWith('Arrow') && e.target !== canvas && e.target !== document.body) return;
    // F is "use". Q is a quarter turn to the left, and E is a quarter turn to the right.
    if (e.code === 'KeyF' && !e.repeat) usePressed = true;
    // M opens and closes the field sheet (world 58). It is not a use.
    if (e.code === 'KeyM') { if (!e.repeat) sheetPressed = true; e.preventDefault(); return; }
    if (e.code === 'KeyQ' && !e.repeat) quarterLeft = true;
    if (e.code === 'KeyE' && !e.repeat) quarterRight = true;
    keys.add(e.code);
    e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('click', () => { if (running && !locked() && canvas.requestPointerLock) { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } canvas.focus({ preventScroll: true }); });
  document.addEventListener('pointerlockchange', showHint);
  let drag = false, panned = 0;
  canvas.addEventListener('pointerdown', () => { drag = true; });
  addEventListener('pointerup', () => { drag = false; });
  addEventListener('mousemove', e => {
    if (!running || !(locked() || drag)) return;
    const k = 0.0023;
    // The motion to the right, in points: it turns the glass while the look through a glass is open.
    panned += e.movementX;
    dyaw -= e.movementX * k;
    dpitch -= e.movementY * k * (prefs.invertY ? -1 : 1);
  });

  /* ---------- Size ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    if (bloom) { const size = renderer.getDrawingBufferSize(new THREE.Vector2()); bloom.setSize(size.x, size.y); }
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* ---------- The loop ---------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // In another tab of the shell, the view does not draw, and the hum of the wind stops.
    if (!visible()) { setHum(false); return; }
    if (running) {
      const has = (...c) => c.some(k => keys.has(k));
      const input = {
        f: (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0),
        s: (has('KeyD') ? 1 : 0) - (has('KeyA') ? 1 : 0),
        turn: (has('ArrowLeft') ? 1 : 0) - (has('ArrowRight') ? 1 : 0),
        dyaw, dpitch, run: has('ShiftLeft', 'ShiftRight'), use: usePressed, quarter: (quarterLeft ? 1 : 0) - (quarterRight ? 1 : 0), sheet: sheetPressed,
        // The shape of the view. The simulation needs it for the left and right edges of the field of view.
        aspect: camera.aspect,
      };
      // While the look through a glass with a pan is open, the mouse turns the glass: the input has the motion as a part of the full pan, and no turn of the look.
      const glass = S.reading ? (M.objects || []).find(q => q.id === S.reading && q.use === 'look' && q.pan) : null;
      if (glass) { input.pan = panned / glass.pan.span; input.dyaw = 0; input.dpitch = 0; }
      panned = 0;
      dyaw = dpitch = 0; usePressed = false; quarterLeft = quarterRight = false; sheetPressed = false;
      const before = S.dist;
      const events = C.step(S, input, dt);
      // The shell records the same input, dt and events, so that a tool can play the run again (tools/replay.js).
      if (api.telemetry) api.telemetry.step(input, dt, events);
      if (S.dist > before) {
        if (!moved) { moved = true; showHint(); }
        bob += S.dist - before;
        // The footsteps come from the events of the simulation since world 41: see the event "foot".
      }
      for (const e of events) if (e.t === 'near') {
        const o = (M.objects || []).find(q => q.id === e.id);
        if (o && o.sound === 'paper') paper();
      } else if (e.t === 'eye') stoneTone(e.n);
      else if (e.t === 'reset') dullSound();
      // A lid falls shut: a soft stone tick. The refusal of a wrong look has the same tick, lower by one fifth.
      else if (e.t === 'lid') lidTick(0);
      // The lid of the eye on the plate falls shut, because the Listener went away: the same soft tick.
      else if (e.t === 'plate-lid') lidTick(0);
      else if (e.t === 'refuse') lidTick(M.puzzle && M.puzzle.lift ? M.puzzle.lift.lower : 0.2);
      else if (e.t === 'door') grindSound(M.puzzle.grind);
      else if (e.t === 'take' && ((M.objects || []).find(q => q.id === e.id) || {}).tick) tickSound();
      else if (e.t === 'take' || e.t === 'set') clink();
      // The lantern goes on the rope: its metal sound, and the creak. The creak then plays from the frame while the lantern goes down.
      else if (e.t === 'lower') { clink(); creakSound(); const k = ropes.find(q => q.def.id === e.id); if (k) k.creakAt = now / 1000; }
      // The tube goes down: the brass clink, and the rope runs with the creak for the time "run".
      else if (e.t === 'send') {
        ringClink();
        const k = tubes.find(q => q.def.id === e.id);
        if (k) { k.sendAt = now / 1000; for (let n = 0; n * 0.42 < (k.def.run || 3); n++) setTimeout(creakSound, 250 + n * 420); }
      }
      else if (e.t === 'plate-down') scrapeSound();
      else if (e.t === 'lock') clunkSound();
      // The plate lets the Listener go: far away, two iron bolts draw back, and then a short stone scrape. The low tone is the sign before the danger.
      else if (e.t === 'release') releaseSound();
      else if (e.t === 'warn') wakeTone();
      // The slab in the chamber is far from the plate, so its grind is far away. The door of the Draught Room is near.
      // Since world 51, the grind of a gate with "sound" has a direction, from the place and the look of the adventurer at this moment.
      else if (e.t === 'gate-move') {
        const g = (M.gates || []).find(q => q.id === e.id);
        if (g && g.sound && C.grindSound) dirGrind(g, C.grindSound(S, -S.yaw * 180 / Math.PI, g.id));
        else if (g) (g.move === 'up' ? farGrind : grindSound)(g.time);
      }
      else if (e.t === 'latch') { const o = (M.objects || []).find(q => q.id === e.id); if (o && o.kind === 'bar') barSound(); else latchSound(); }
      // A knock at the plug (world 57): the knock on stone with its hollow tail, and dust out of the bore.
      else if (e.t === 'knock') { const k = knocks.find(q => q.def.id === e.id), o = k ? k.def : (M.objects || []).find(q => q.id === e.id); if (o) { stoneKnock(o.sound, out, 1); hollowTail(o.sound); } if (k) k.at = now / 1000; }
      // The answer from below: a soft tap behind the low filter, with dust out of the bore, and a clink of brass when the lantern is below. Or, for too many
      // knocks, one scratch of coal on stone and no tap.
      else if (e.t === 'plug-answer') {
        const k = knocks.find(q => q.def.id === e.id), o = k ? k.def : (M.objects || []).find(q => q.id === e.id);
        if (o && e.kind === 'many') farScratch(o.sound.scratch);
        else if (o) { stoneKnock(o.sound, below, o.sound.tap.level); if (e.clink) setTimeout(farClink, 120); if (k) k.at = now / 1000; }
      }
      // A push at the closed door: the knock, the rattle of the bar and the creak, and the dust starts to fall.
      else if (e.t === 'door-try') { const k = tries.find(q => q.def.id === e.id); if (k) { tryDoorSound(k.def.sound); k.at = now / 1000; } }
      else if (e.t === 'clack') clackSound();
      else if (e.t === 'fall') fallSound();
      else if (e.t === 'wind') windSound(e.seconds || 2);
      else if (e.t === 'chalk') chalkSound(e.seconds || 0.6);
      else if (e.t === 'pull') { creakSound(); const k = ropes.find(q => q.def.id === e.id); if (k) k.pullAt = now / 1000; }
      // The rope is tight: one more jerk, and a small knock of brass on stone, far below. Each haul has the creak, and the knock is louder each time.
      else if (e.t === 'catch') { creakSound(); brassKnock(0.1); }
      else if (e.t === 'haul') { creakSound(); if (!e.soft) brassKnock(0.1 + 0.09 * e.n); const k = ropes.find(q => q.def.id === e.id); if (k) k.pullAt = now / 1000; }
      // The rope goes tight with the rolled sheet: the creak and the clink of the ring, and no brass knock. The roll comes over the curb with the paper sound.
      else if (e.t === 'roll-catch') { creakSound(); ringClink(); }
      else if (e.t === 'roll-up') paper();
      // The glass turns: a quiet creak of brass while it moves, and one short click of brass at each limit.
      else if (e.t === 'pan') brassCreak();
      else if (e.t === 'pan-stop') brassClick();
      // The shadow in the glass passes the middle of the strip: one soft step of a person, from below, at a part of the level of a step at the bore.
      else if (e.t === 'shade-step') { const o = (M.objects || []).find(q => q.id === e.id); footTap('room', false, below, 0.5 * (o && o.shadow ? o.shadow.level : 0.5)); }
      // The adventurer adds a stroke to the tally: a quiet scratch of coal on stone.
      else if (e.t === 'mark') { const w = (M.texts || []).find(q => q.id === e.on); coalScratch(w && w.tally && w.tally.more ? w.tally.more.sound : 0.3); }
      // One stroke is cut into the tally of the shaft: a short chisel tap on stone, with a small scrape. It is quiet.
      else if (e.t === 'cut') { chiselSound(); const k = counts.find(q => q.def.id === e.id); if (k) k.at = now / 1000; }
      // One stroke is cut into a tally on a wall: the same chisel sound, at the level of the tally.
      else if (e.t === 'count') {
        const k = wallTallies.find(q => q.def.id === e.id), n = k ? (Number.isInteger(e.stroke) ? e.stroke : k.def.strokes) : 0;
        if (k && k.added[n]) { chiselSound(k.def.count.level); k.added[n].at = now / 1000; k.fall = { n, level: false, at: now / 1000 }; }
      }
      // The tally counts the adventurer out: a strike across the newest stroke, with the same chisel sound and chips.
      else if (e.t === 'strike') {
        const k = wallTallies.find(q => q.def.id === e.id);
        if (k && k.added[e.stroke]) { chiselSound(k.def.count.level); k.added[e.stroke].crossAt = now / 1000; k.fall = { n: e.stroke, level: true, at: now / 1000 }; }
      }
      else if (e.t === 'tube-up') ringClink();
      else if (e.t === 'sheet-open') paper();
      else if (e.t === 'open') { const o = (M.objects || []).find(q => q.id === e.id); if (o && o.rustle) paper(); else if (o && o.use === 'look') brassClick(); }
      else if (e.t === 'answer') { creakSound(); ringClink(); thudSound(); const k = ropes.find(q => q.def.id === e.id); if (k) k.jerkAt = now / 1000; }
      // The rope answers a wrong number of pulls (world 52). Too few: the rope goes tight, with one creak that is more quiet and lower. The clink comes when it lets go.
      // Too many: the rope swings, with two quiet creaks and one quiet clink of the ring. No thud plays. A pull ends the motion, and then a creak that is due does not play.
      else if (e.t === 'rope-hold') { const k = ropes.find(q => q.def.id === e.id), W = k ? k.def.wrong.few : null; if (W) creakSound(W.creak, W.lower); }
      else if (e.t === 'rope-shake') {
        const k = ropes.find(q => q.def.id === e.id), W = k ? k.def.wrong.many : null;
        if (W) {
          creakSound(W.creak); ringClink(W.clink);
          for (let n = 1; n < W.creaks; n++) setTimeout(() => { if (S.rope && S.rope.motion && S.rope.motion.kind === 'shake') creakSound(W.creak); }, n * W.apart * 1000);
        }
      }
      else if (e.t === 'strike') {
        // One scrape of steel on stone for each strike of the event, and new sparks. A strike with "flash" also starts the flash.
        for (let n = 0; n < (e.scrapes || 1); n++) setTimeout(steelSound, n * 140);
        const k = flints.find(q => q.def.id === e.id);
        if (k) {
          k.at = now / 1000;
          k.way = k.way.map(() => [(Math.random() - 0.5) * 0.9, 0.5 + Math.random() * 0.7, (Math.random() - 0.5) * 0.9]);
          if (e.flash) k.flashAt = now / 1000;
        }
      }
      // The hiss of a flame that dies in the catch has a level of its own, and it does not go through the level of the world, which goes to 0 then.
      else if (e.t === 'blow-out') { if (Number.isFinite(e.level)) hissSound(e.level, true); else hissSound(); hand.outAt = now / 1000; }
      // A torch dies: a soft hiss with no direction, and the smoke starts.
      else if (e.t === 'torch-out') { hissSound(M.dying ? M.dying.hiss : 0.5); const k = torches.find(q => q.id === e.id); if (k) k.outAt = now / 1000; }
      else if (e.t === 'relight') { whooshSound(); hand.onAt = now / 1000; }
      else if (e.t === 'climb') { footstep('wood', false); setTimeout(() => footstep('wood', true), 180); }
      // One footstep of the adventurer, with the echo of the kind of the place.
      else if (e.t === 'foot') footstep(e.kind, e.low);
      else if (e.t === 'wake') wakeTone();
      // The head of the sleeping Listener starts a turn (world 55): the grit has the pan of this moment. When a turn stops because of a look, dust falls from the neck.
      else if (e.t === 'head-turn') { const k = actors.find(q => q.def.id === e.id); if (k) k.gritPan = Number.isFinite(e.pan) ? e.pan : 0; }
      else if (e.t === 'head-stop') { const k = actors.find(q => q.def.id === e.id); if (k && e.dust) { k.dustAt = now / 1000; k.dustFrom = [k.group.position.x, k.group.position.z]; } }
      // The Listener sleeps again at its first place (world 53): the low tone of the waking, lower and more quiet, one time.
      else if (e.t === 'sleep') { const H = ((M.actors || []).find(q => q.id === e.id) || {}).home; wakeTone(H ? H.level : 0.6, H ? H.lower : 0.2); }
      // The lid of the eye on the rest plate is shut, after the lantern went back: the soft stone tick.
      else if (e.t === 'rest-shut') lidTick(0);
      else if (e.t === 'step') stoneStep(e);
      // The catch starts (world 50): one heavy stone step, at the level of a step at 1 m, in the middle of the two ears, with the filter of a step in front.
      // The sound of the end of world 5 does not play: after the hiss of the lantern, the catch has no sound.
      else if (e.t === 'caught') stoneStep({ d: 1, pan: 0, filter: 3500, level: 1 });
      for (const e of events) if (e.t === 'over') {
        running = false; keys.clear();
        if (locked()) document.exitPointerLock();
        showHint();
        api.end({ reason: e.reason, seconds: +S.t.toFixed(2), metres: +S.dist.toFixed(2), ending: C.endingOf(S, e.reason) });
      }
    }
    // In a pit, the eye is lower. The change needs a short time, so the fall and the climb are not a jump.
    const pit = S.pit ? (M.pits || []).find(p => p.id === S.pit) : null;
    // On a stair and in a low room, the eye goes with the level of the floor in the same way.
    pitDrop += ((pit ? pit.drop : 0) - C.levelAt(S.x, S.z) - pitDrop) * Math.min(1, dt * 9);
    camera.position.set(S.x, C.PLAYER.eye - pitDrop + Math.sin(bob * 3.6) * 0.035, S.z);
    camera.rotation.set(S.pitch, S.yaw, 0);
    const t = now / 1000;
    // The gates: a slab goes up into the roof, and a door goes north into the wall.
    for (const k of gateMeshes) {
      const p = C.gateMoved(S, k.id);
      if (k.move === 'up') k.mesh.position.y = k.y + (k.h + 0.02) * p;
      else if (k.move === 'swing') {
        // A door that swings turns a quarter turn about one of its upright edges. The door is in a wall that goes from north to south.
        // "side" is 1 for a hinge at the north edge. The middle of the door goes around the hinge, to the east or to the west.
        const side = k.hinge === 'south' ? -1 : 1, way = k.turn === 'west' ? -1 : 1, a = p * Math.PI / 2;
        k.mesh.position.x = k.x + way * Math.sin(a) * k.d / 2;
        k.mesh.position.z = k.z - side * k.d / 2 + side * Math.cos(a) * k.d / 2;
        k.mesh.rotation.y = a * side * way;
      } else k.mesh.position.z = k.z - (k.d + 0.02) * p;
    }
    // A bar across a door slides to the north along the door in the delay of the gate, before the door moves.
    for (const k of bars) {
      const g = (M.gates || []).find(q => q.id === k.def.opens), v = S.gates ? S.gates[k.def.opens] : null;
      const q = g && Number.isFinite(v) ? Math.min(1, v / Math.max(0.01, g.delay)) : 0;
      k.mesh.position.z = k.def.z - q * (k.def.length - 0.1);
      if (k.y0 === undefined) k.y0 = k.mesh.position.y;
      k.mesh.position.y = k.y0;
    }
    // The dust of a knock and of a tap (world 57): the points come out of the bore, away from the face, and fade. They spread a little.
    for (const k of knocks) {
      const D = k.def.dust, age = t - k.at, on = age >= 0 && age < D.fade;
      k.dust.visible = on;
      if (!on) continue;
      const u = age / D.fade, far = D.out * (1 - (1 - u) ** 2);
      for (let i = 0; i < k.spread.length; i++) {
        const [cx, cy, part] = k.spread[i], r = k.wide * (0.25 + 0.9 * u);
        k.pos[i * 3] = k.x + k.fx * far * part + (k.fz !== 0 ? cx * r : 0);
        k.pos[i * 3 + 1] = k.y + cy * r - 0.04 * u * u;
        k.pos[i * 3 + 2] = k.z + k.fz * far * part + (k.fx !== 0 ? cx * r : 0);
      }
      k.dust.geometry.attributes.position.needsUpdate = true;
      k.dust.material.opacity = 0.75 * (1 - u) / Math.max(1, exposure);
    }
    // A push at a closed door (world 47): the door slab goes a little into its frame and comes back, and the bar on its far side jumps in its brackets.
    // The simulation gives the two motions. Pale dust falls from the top edge of the door, from the moment of the event, and fades.
    for (const k of tries) {
      const o = k.def, push = C.pushOf ? C.pushOf(S, o) : { door: 0, bar: 0 };
      const door = gateMeshes.find(q => q.id === o.shut), bar = bars.find(q => q.def.id === o.rattles);
      if (door && push.door > 0) door.mesh.position.x = door.x + push.door * k.into;
      if (bar && push.bar > 0) bar.mesh.position.y = bar.y0 + push.bar;
      const age = t - k.at, falling = age >= 0 && age < o.dust.fade;
      k.dust.visible = falling;
      if (falling) {
        const u = age / o.dust.fade;
        for (let i = 0; i < k.spread.length; i++) { const [along, far, out] = k.spread[i]; k.pos[i * 3] = k.x - k.into * (0.02 + 0.03 * out * u); k.pos[i * 3 + 1] = k.top - o.dust.fall * far * u * u; k.pos[i * 3 + 2] = k.z0 + (k.z1 - k.z0) * along; }
        k.dust.geometry.attributes.position.needsUpdate = true;
        k.dust.material.opacity = 0.7 * (1 - u) / Math.max(1, exposure);
      }
    }
    // The plates: 0.04 m above the floor, 0.01 m lower below the adventurer, and 0.08 m below the floor when locked, with its bolts.
    let plateRasp = 0;
    for (const k of plates) {
      const st = S.plate || {}, target = st.locked ? -k.def.drop : k.def.rise - (st.pressed ? k.def.press : 0);
      k.top += (target - k.top) * Math.min(1, dt * 14);
      k.mesh.position.y = k.top - k.hgt / 2;
      k.bolts.visible = !!st.locked;
      // The eye on the plate (world 44). The simulation gives the progress of the lid and tells when the eye is open. The view follows the progress in a short time,
      // up and down. At the lock, the eye opens fully in its time and stays orange. After the plate let the Listener go, it is closed at once.
      const E = k.def.eye;
      if (!E || !k.slit) continue;
      const pe = C.plateEyeOf ? C.plateEyeOf(S, k.def) : { lift: 0, open: false };
      k.lid += ((pe.open ? 0 : pe.lift) - k.lid) * Math.min(1, dt / E.follow);
      if (k.lid < 0.004) k.lid = 0;
      k.full = pe.open ? Math.min(1, k.full + dt / E.open) : 0;
      const shown = pe.open && k.full >= 0.5;
      k.eye.visible = !shown; k.open.visible = shown;
      // Before the open eye shows, the slit grows from its last height to the full height of the eye.
      const slitH = pe.open ? E.slit + (1 - E.slit) * Math.min(1, k.full * 2) : E.slit * k.lid;
      k.slit.visible = !shown && slitH > 0.006;
      if (k.slit.visible) k.slit.scale.set(1, slitH, 1);
      const glow = pe.open ? E.glow + (1 - E.glow) * k.full : E.glow * k.lid;
      k.level += (glow - k.level) * Math.min(1, dt * 10);
      k.ember.visible = k.level > 0.02;
      k.ember.scale.set(0.9 * k.wide / 0.5 * k.level, 0.9 * k.wide / 0.5 * k.level, 1);
      k.light.intensity = 1.6 * k.level * (0.92 + 0.08 * Math.sin(t * 2.3));
      // The rasp plays while the lid is up and the Listener walks: its place changed a short time ago.
      const L = S.listener || {};
      if (Number.isFinite(k.lx) && (L.x !== k.lx || L.z !== k.lz)) k.walkAt = t;
      k.lx = L.x; k.lz = L.z;
      if (!pe.open && pe.lift > 0 && pe.lift < 1 && t - k.walkAt < 0.12) plateRasp = Math.max(plateRasp, pe.lift);
    }
    // The rest plates (world 46). The simulation gives the progress from the take to the waking, the height of the plate, and tells when the eye is open.
    // The lid lifts as on a wall eye, and the rasp plays while the progress grows. At the waking, the eye opens fully in its time and stays orange.
    for (const k of rests) {
      const r = k.def, re = C.restOf ? C.restOf(S, r) : { lift: 0, open: false, up: 0 };
      k.block.position.y = k.base + re.up;
      k.full = re.open ? Math.min(1, k.full + dt / r.open) : 0;
      const shown = re.open && k.full >= 0.5;
      k.eye.visible = !shown; k.open.visible = shown;
      // After the thing went back on the plate (world 53), the lid closes from the full height of the eye to shut, and the glow goes from full to nothing.
      const slitH = re.open ? r.slit + (1 - r.slit) * Math.min(1, k.full * 2) : re.closing ? re.lift : r.slit * re.lift;
      k.slit.visible = !shown && slitH > 0.006;
      if (k.slit.visible) k.slit.scale.set(1, slitH, 1);
      const glow = re.open ? r.glow + (1 - r.glow) * k.full : re.closing ? re.lift : r.glow * re.lift;
      k.level += (glow - k.level) * Math.min(1, dt * 10);
      k.ember.visible = k.level > 0.02;
      k.ember.scale.set(0.9 * r.eye / 0.5 * k.level, 0.9 * r.eye / 0.5 * k.level, 1);
      k.light.intensity = 1.6 * (r.eye / 0.5) * k.level * (0.92 + 0.08 * Math.sin(t * 2.3));
      if (!re.open && re.lift > 0 && re.lift < 1) plateRasp = Math.max(plateRasp, re.lift);
    }
    // The dark: with the lantern far away on its shelf, the room has almost no light, and the veins of coal show.
    for (const m of fills.lit) m.emissiveIntensity = LIGHT.fill.lit + (LIGHT.fill.dark - LIGHT.fill.lit) * torchDark;
    for (const m of fills.dark) m.emissiveIntensity = LIGHT.fill.dark * (1 - LIGHT.fill.less * darkLevel);
    // The seams of coal on the rims of the pits come and go with the dark, as the veins do.
    darkLevel += ((S.dark ? 1 : 0) - darkLevel) * Math.min(1, dt * 1.8);
    seams.visible = darkLevel > 0.01;
    seamMat.opacity = LIGHT.coal.seam * darkLevel * (0.9 + 0.1 * Math.sin(t * 1.1)) / Math.max(1, exposure);
    // The marks of coal on a wall glow at all times: their room has no lamp but coal.
    for (const m of coalMarks) m.opacity = LIGHT.coal.seam * (0.9 + 0.1 * Math.sin(t * 0.9)) / Math.max(1, exposure);
    // The stroke that the adventurer added fades in over its time, and then it glows as the other strokes do. In a new run, it is gone.
    for (const k of addedMarks) {
      const on = C.strokeAdded(S, k.def), rate = dt / Math.max(0.01, k.def.tally.more.fade || 0.5);
      k.level = on ? Math.min(1, k.level + rate) : 0;
      k.mesh.visible = k.level > 0.005;
      k.mat.opacity = k.level * LIGHT.coal.seam * (0.9 + 0.1 * Math.sin(t * 0.9)) / Math.max(1, exposure);
    }
    for (const k of veins) {
      k.level += ((S.dark ? 1 : 0) - k.level) * Math.min(1, dt * 1.8);
      k.group.visible = k.level > 0.01;
      k.mat.opacity = LIGHT.coal.vein * k.level * (0.85 + 0.15 * Math.sin(t * 1.3));
      k.light.intensity = LIGHT.veins * k.level;
      k.halo.material.opacity = 0.55 * k.level;
    }
    // The puzzle. The view reads the state: the number of open eyes and the time of the slab.
    const P = S.puzzle || { n: 0, door: 0 }, Q = M.puzzle;
    const sink = Q ? Math.min(1, P.door / Q.grind) : 0;
    for (const d of doors) d.mesh.position.y = d.y - d.drop * sink;
    // The lid of a closed eye lifts while the adventurer holds a look at it: the view reads the progress from the state. When the hold ends, the lid falls shut in its time.
    const lift = Q && Q.lift ? Q.lift : null;
    let rasp = 0;
    for (const k of eyes) {
      const open = !!Q && Q.order.indexOf(k.dir) < P.n, p = lift && !open && C.liftOf ? C.liftOf(S, k.dir) : 0;
      k.lid = open ? 0 : p > 0 ? p : Math.max(0, k.lid - dt / lift.fall);
      if (p > 0 && p < 1) rasp = Math.max(rasp, p);
      // The glow: 1 for an open eye. For a lid that lifts, it is the progress times a part of the glow of an open eye.
      const glow = open ? 1 : lift ? lift.glow * k.lid : 0;
      k.level += (glow - k.level) * Math.min(1, dt * (open || p > 0 ? 6 : 14));
      k.closed.visible = !open; k.open.visible = open; k.ember.visible = k.level > 0.02;
      k.light.intensity = 1.6 * k.level * (0.92 + 0.08 * Math.sin(t * 2.3));
      k.ember.scale.set(0.9 * k.level, 0.9 * k.level, 1);
      // The slit: as wide as the eye, and as high as the progress times a part of the height of the open eye.
      k.slit.visible = !open && k.lid > 0.01;
      if (k.slit.visible) k.slit.scale.set(1, lift.slit * k.lid, 1);
    }
    // One rasp plays for the wall eyes and for the eye on the plate: the larger progress of the two gives the filter.
    raspTo(running && lift ? Math.max(rasp, plateRasp) : 0, lift);
    // While the slab sinks, the view shakes a little: 8 mm at most. The shake starts small, grows and goes away.
    if (running && sink > 0 && sink < 1) {
      const amp = 0.008 * Math.sin(Math.PI * sink);
      camera.position.x += (Math.random() - 0.5) * 2 * amp;
      camera.position.y += (Math.random() - 0.5) * 2 * amp;
      camera.rotation.z = (Math.random() - 0.5) * amp * 0.6;
    }
    // The lantern and its light. The same model stands at its place, or hangs from the hand of the adventurer.
    if (lantern) {
      const D = lantern.def, H = D.hand, O = D.out, carried = !!(S.carried && S.carried.includes(D.id));
      // "low" is the state of a lantern that the adventurer put on a rope: it goes down a shaft, and then it is gone.
      const low = S.lamp && S.lamp.down ? S.lamp.down : null, line = low ? ropes.find(q => q.def.lowers === D.id) : null;
      // On a floor with "flicker", the wind moves the flame of the carried lantern more. The wind of the shaft moves the flame on the rope in the same way.
      const windy = low ? M.floors.find(q => q.flicker) : carried ? M.floors.find(q => q.flicker && S.x >= q.x0 && S.x <= q.x1 && S.z >= q.z0 && S.z <= q.z1) : null;
      const lit = !S.lamp || S.lamp.lit !== false;
      // The draught (world 43): only the lit lantern in the hand shows it. The simulation gives its value and its direction. The view follows it in a short time,
      // so the flame does not jump when a door starts to move. On a floor with "flicker" (the Shaft Head), the flame has that flicker and no lean.
      const wind = carried && !low && lit && !windy && running && C.draughtOf ? C.draughtOf(S) : null, WD = M.draught;
      gust.d += ((wind ? wind.d : 0) - gust.d) * Math.min(1, dt * 6);
      if (wind && wind.d > 0) { gust.x += (wind.x - gust.x) * Math.min(1, dt * 6); gust.z += (wind.z - gust.z) * Math.min(1, dt * 6); }
      if (gust.d < 0.002) gust.d = 0;
      const f = flicker(t, 5.1, windy ? windy.flicker : D.model.flicker + gust.d * (WD.flicker || 0));
      flutterTo(carried && lit && !low ? gust.d : 0, WD.flutter);
      // A lantern that is not in the hand stands at its first place, or on the shelf.
      const at = C.placeOf(S, D);
      lantern.group.visible = low ? low.phase !== 'gone' : !carried || running;
      if (low && line) {
        // On the rope, the lantern hangs from its ring, as in the hand. Its foot is "depth" metres below the floor of the shaft room. It turns and sways a little.
        const P = (M.shafts || []).find(q => q.id === line.def.shaft), ground = P ? M.floors.find(q => q.id === P.floor) : null, level = ground ? ground.level || 0 : 0;
        lantern.body.position.y = -lantern.height;
        lantern.group.position.set(line.def.x, level - low.depth + lantern.height, (P ? P.z1 : line.def.z) - line.def.off);
        lantern.group.rotation.set(Math.sin(t * 1.3) * 0.03, t * 0.25, Math.sin(t * 1.7) * 0.03);
        hand.yaw = S.yaw; hand.sway = 0; hand.near = 1; hand.dist = S.dist;
        // The creak of the rope plays each 0.4 seconds while the lantern goes down.
        if (low.phase === 'going' && t - line.creakAt >= 0.4) { line.creakAt = t; creakSound(); }
      } else if (carried) {
        // The turn of the lantern follows the turn of the adventurer a little late.
        let turn = S.yaw - hand.yaw;
        turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
        hand.yaw += turn * Math.min(1, dt / H.lag);
        // The lantern bobs and swings while the adventurer walks, and it comes to rest when the adventurer stands.
        hand.sway += ((S.dist > hand.dist ? 1 : 0) - hand.sway) * Math.min(1, dt * 4 / H.rest);
        hand.dist = S.dist;
        // The place: to the right of the eye and in front of it. If a wall is there, the lantern comes nearer to the adventurer, so no wall cuts it,
        // and its light is never in a wall. The nearest place is in the circle of the adventurer, which is always free.
        const sy = Math.sin(hand.yaw), cy = Math.cos(hand.yaw), dx = cy * H.right - sy * H.front, dz = -sy * H.right - cy * H.front;
        let near = 0.28;
        for (const k of [1, 0.85, 0.7, 0.55, 0.4]) if (!C.blocked(S.x + dx * k, S.z + dz * k, 0.15, S)) { near = k; break; }
        hand.near = near < hand.near ? near : hand.near + (near - hand.near) * Math.min(1, dt * 6);
        // It hangs from its ring: the group is at the ring, and the body is below it.
        const walk = bob * 3.6, swing = H.swing * Math.PI / 180 * hand.sway;
        lantern.body.position.y = -lantern.height;
        lantern.group.position.set(S.x + dx * hand.near, C.PLAYER.eye - pitDrop - H.down - lantern.mid + lantern.height + Math.sin(walk) * H.bob * hand.sway, S.z + dz * hand.near);
        // The soot pane with the eye looks at the adventurer.
        lantern.group.rotation.set(Math.cos(walk / 2) * swing * 0.5, hand.yaw, Math.sin(walk / 2) * swing);
      } else {
        // It stands: the group is at its foot. The soot pane looks into the room.
        const shelf = S.placed && S.placed[D.id] ? (M.objects || []).find(q => q.id === S.placed[D.id]) : null;
        const [fx, fz] = DIR[(shelf && shelf.soot) || D.model.soot] || [0, 1];
        lantern.body.position.y = 0;
        lantern.group.position.set(at.x, at.y, at.z);
        lantern.group.rotation.set(0, Math.atan2(fx, fz), 0);
        hand.yaw = S.yaw; hand.sway = 0; hand.near = 1; hand.dist = S.dist;
      }
      // The flame. A new flame grows from nothing to its full size. The cone and the glow change size with the flicker of the light.
      const grow = Math.max(0, Math.min(1, (t - hand.onAt) / O.grow)), size = f * grow;
      lantern.flame.visible = lantern.halo.visible = lit && size > 0.001;
      lantern.flame.scale.setScalar(Math.max(0.001, size));
      lantern.halo.scale.set(lantern.wide * size, lantern.wide * size, 1);
      // The lean in the draught: the cone tilts about its foot, away from the opening, and the glow moves with the tip. With no draught, the cone is upright.
      // The direction of the wind is in the world. The model turns with the hand, so the direction turns back by that angle.
      const tilt = gust.d * (WD.lean || 0) * Math.PI / 180 * (0.92 + 0.08 * Math.sin(t * 9.4)), half = lantern.flameH / 2 * size, gl = Math.hypot(gust.x, gust.z);
      if (tilt > 1e-4 && gl > 1e-6) {
        const yaw = lantern.group.rotation.y, wx = gust.x / gl, wz = gust.z / gl, lx = wx * Math.cos(yaw) - wz * Math.sin(yaw), lz = wx * Math.sin(yaw) + wz * Math.cos(yaw);
        leanAxis.set(lz, 0, -lx);
        lantern.flame.quaternion.setFromAxisAngle(leanAxis, tilt);
        lantern.flame.position.set(lx * Math.sin(tilt) * half, lantern.mid - half + Math.cos(tilt) * half, lz * Math.sin(tilt) * half);
        lantern.halo.position.set(lx * Math.sin(tilt) * half * 2, lantern.mid, lz * Math.sin(tilt) * half * 2);
      } else {
        lantern.flame.quaternion.identity();
        lantern.flame.position.set(0, lantern.mid, 0);
        lantern.halo.position.set(0, lantern.mid, 0);
      }
      // In the hand, the glow is near the eye and fills a large part of the view, so it is weaker there.
      lantern.halo.material.opacity = carried ? 0.35 : 0.8;
      // With no flame, the panes look dark.
      lantern.glass.color.set(lit ? 0xffc98a : 0x1a1410);
      lantern.glass.opacity = lit ? D.model.pane : 0.6;
      // After the draught: the wick is a red point that fades, and grey points of smoke rise from the roof and fade.
      const since = t - hand.outAt, glowing = !lit && since < O.fade, smoking = !lit && since < O.clear;
      lantern.ember.visible = glowing;
      if (glowing) lantern.ember.material.opacity = 1 - since / O.fade;
      lantern.smoke.visible = smoking;
      if (smoking) {
        const p = since / O.clear;
        for (let i = 0; i < lantern.drift.length; i++) {
          const [sx, up, sz, late] = lantern.drift[i], q = Math.max(0, p - late * 0.3) / (1 - late * 0.3);
          lantern.puffs[i * 3] = sx * q; lantern.puffs[i * 3 + 1] = lantern.roofTop + O.rise * up * q; lantern.puffs[i * 3 + 2] = sz * q;
        }
        lantern.smoke.geometry.attributes.position.needsUpdate = true;
        lantern.smoke.material.opacity = 0.6 * (1 - p);
      }
      // The light is at the flame, so it moves with the model, and the shadows of the posts sway on the walls.
      lantern.group.updateMatrixWorld(true);
      lantern.flame.getWorldPosition(flameAt);
      lampLight.position.copy(flameAt);
      // On the rope, the lantern has the light of a carried lantern: 5 m.
      lampLight.distance = (carried || low ? D.carry : D.reach) * LIGHT.lamp.reach;
      lampLight.intensity = lit ? (carried || low ? LIGHT.lamp.carried : LIGHT.lamp.standing) * size : 0;
      // After the lantern is gone, a weak warm light stays in the shaft: at its depth, with its reach, and with a part of the strength of the lantern.
      // In a new run, no lantern is in the shaft, and the light is off again.
      for (const k of ropes) if (k.glow) k.glow.intensity = low && low.phase === 'gone' && k.def.lowers === D.id ? LIGHT.lamp.carried * k.def.glow.part * (0.94 + 0.06 * Math.sin(t * 2.3)) : 0;
      // The chalk marks on the floor show only in the light of the lantern: 5 m around the adventurer, or 3 m around the lantern that stands.
      const lx = carried ? S.x : at.x, lz = carried ? S.z : at.z, reach = !lit || low ? 0 : carried ? lantern.def.carry : lantern.def.reach;
      for (const k of marks) {
        const o = Math.max(0, Math.min(1, reach - Math.hypot(k.x - lx, k.z - lz))) * 0.85;
        k.mark.visible = o > 0.01; k.mat.opacity = o;
      }
    }
    // A writing that only the lantern shows: it fades in and out in the time "fade". At a level of 0 it is not in the picture.
    // The rope: a pull lifts it and lets it go back in the time of the object. A jerk of the answer takes it down and back in 0.3 seconds.
    for (const k of ropes) {
      const a = t - k.pullAt, b = t - k.jerkAt, span = k.def.time || 0.4;
      const up = a >= 0 && a < span ? k.def.up * Math.sin(Math.PI * a / span) : 0, low = b >= 0 && b < 0.3 ? k.def.jerk * Math.sin(Math.PI * b / 0.3) : 0;
      // A tight rope stays one jerk lower until the thing on it is up.
      k.hold += ((S.rope && (S.rope.tube === 'tight' || S.rope.roll === 'tight') ? 1 : 0) - k.hold) * Math.min(1, dt * 14);
      // While the rope runs down with the tube, it shakes a little.
      const runs = tubes.reduce((m, q) => Math.max(m, t - q.sendAt >= 0 && t - q.sendAt < (q.def.run || 3) ? 1 - (t - q.sendAt) / (q.def.run || 3) : 0), 0);
      // The answer to a wrong number of pulls (world 52): the simulation gives the way of the rope down (the hold, with its tremble) and the way of the hanging
      // part to the side (the swing). The swing turns the hanging part about its top end, at the lip of the curb: "side" is its way at 1 m below that point.
      const move = C.ropeOf ? C.ropeOf(S, k.def) : { kind: null, down: 0, side: 0, let: false }, lean = Math.atan(move.side), half = k.def.down / 2;
      k.down.rotation.z = lean;
      k.down.position.x = k.def.x + Math.sin(lean) * half;
      k.down.position.y = k.y + half - Math.cos(lean) * half + up - low - move.down - k.hold * k.def.jerk + runs * 0.02 * Math.sin(t * 46);
      // When the hold lets go, the ring clinks one time. A pull ends the hold before that moment, and then no clink plays.
      if (move.kind === 'hold' && move.let && !k.letGo) ringClink(k.def.wrong.few.clink);
      k.letGo = move.kind === 'hold' && move.let;
    }
    // The thing that the rope brought up lies on the curb from then. When the adventurer sends it down, it goes over the curb, to the north,
    // and down out of view in the time "over".
    for (const k of tubes) {
      const up = !!(S.rope && S.rope.tube === 'up'), age = t - k.sendAt, span = k.def.over || 0.5, going = !up && age >= 0 && age < span;
      k.group.visible = up || going;
      const p = going ? age / span : 0;
      k.group.position.set(k.x, k.y + Math.sin(Math.min(1, p * 2) * Math.PI) * 0.05 - Math.max(0, p - 0.4) * 2.2, k.z - Math.min(1, p / 0.4) * 0.26);
    }
    // The rolled sheet lies on the curb after the rope brought it up.
    for (const k of rolls) k.group.visible = !!(S.rope && S.rope.roll === 'up');
    // The dust of a listening bore: each point rises from the bore in its own time and fades at the top. While the actor stands on the bore, the dust does not show.
    // While the adventurer listens, the sounds from below play: the cycle starts a short time after the start, and each sound of a cycle plays one time.
    for (const k of bores) {
      const o = k.def, L = S.listener || {}, hid = o.clear && Math.hypot((Number.isFinite(L.x) ? L.x : 1e9) - o.x, (Number.isFinite(L.z) ? L.z : 1e9) - o.z) < 0.4;
      k.motes.visible = !hid;
      for (let i = 0; i < k.n; i++) {
        const u = (t * 0.22 + i / k.n) % 1, a = i * 2.399963;
        k.pos[i * 3] = o.x + Math.cos(a) * 0.012 * (1 + 3 * u); k.pos[i * 3 + 1] = o.y + 0.01 + o.rise * u; k.pos[i * 3 + 2] = o.z + Math.sin(a) * 0.012 * (1 + 3 * u);
      }
      k.motes.geometry.attributes.position.needsUpdate = true;
      k.motes.material.opacity = 0.42;
      // The listening follows the state: when it starts, each other sound of the world goes quiet and the breath of air starts. When it ends, also at the end
      // of a run, the sounds come back.
      const on = running && S.listening === o.id;
      if (on !== k.on) { k.on = on; if (on) { k.at = t; k.was = -Infinity; } listenTo(o, on); }
      if (on) {
        const B = o.below, now = t - k.at - B.start, was = k.was;
        for (const s of C.heardBelow(S, o)) {
          // The time of this sound in the cycle that is in progress now. It plays when the time passes it.
          const turn = Math.floor((now - s.at) / B.length), due = turn * B.length + s.at;
          if (now >= 0 && due > was && due <= now) (s.kind === 'step' ? softStep : s.kind === 'scratch' ? () => farScratch(B.scratch) : farClink)();
        }
        k.was = now;
      }
    }
    // The lump of coal is gone from the floor after the adventurer added a stroke with it.
    for (const k of bits) k.mesh.visible = !(S.flags && S.flags['added-' + k.def.adds] === true);
    // A lump that the adventurer took, or that went down in the tube, is not in the picture.
    for (const k of lumps) k.mesh.visible = !(S.carried && S.carried.includes(k.def.id)) && !(S.rope && S.rope.cargo === k.def.id);
    // The dust in a shaft rises and starts again at the foot.
    // The stroke that the tally got in this run: it appears from left to right in its time, and it stays. The chips drop and fade. In a new run, it is gone.
    for (const k of counts) {
      const cut = !!(S.lamp && S.lamp.down && S.lamp.down.cut), K = k.def.cuts.count, age = t - k.at, q = !cut ? 0 : age >= 0 && age < K.time ? Math.max(0.02, age / K.time) : 1;
      k.stroke.visible = cut;
      k.stroke.scale.x = q; k.stroke.position.x = k.from + k.dir * k.cw * q / 2;
      k.tex.repeat.x = q;
      const falling = cut && age >= 0 && age < K.fade;
      k.chips.visible = falling;
      if (falling) {
        const u = age / K.fade;
        for (let i = 0; i < k.spread.length; i++) { const [along, far] = k.spread[i]; k.pos[i * 3] = k.from + k.dir * k.cw * along; k.pos[i * 3 + 1] = k.y - K.drop * far * u * u; k.pos[i * 3 + 2] = k.z; }
        k.chips.geometry.attributes.position.needsUpdate = true;
        k.chips.material.opacity = 0.9 * (1 - u);
      }
    }
    // The stroke that a wall tally got in this run: it appears from top to foot in its time, and it stays. The chips drop and fade. In a new run, it is gone.
    // Since world 48 a run can add more than one stroke, and a stroke of the adventurer can get a strike: a level cut that appears along the wall in its time.
    // The state says which strokes and which strikes are there. The time of each cut comes from its event.
    for (const k of wallTallies) {
      const K = k.def.count, total = C.strokesOf ? C.strokesOf(S, k.def) : k.def.strokes + (S.tallied && S.tallied[k.def.id] === true ? 1 : 0);
      const struck = C.strikesOf ? C.strikesOf(S, k.def) : [];
      for (let n = k.def.strokes; n < k.added.length; n++) {
        const a = k.added[n], cut = n < total, age = t - a.at, q = !cut ? 0 : age >= 0 && age < K.time ? Math.max(0.02, age / K.time) : 1;
        a.mesh.visible = cut;
        a.mesh.scale.y = q; a.mesh.position.y = k.top - k.ch * q / 2;
        a.tex.repeat.y = q; a.tex.offset.y = 1 - q;
        if (!a.cross) continue;
        // The strike appears from the far side of the count to the side of the count: from south to north in the entrance passage.
        const O = k.def.out, on = cut && struck.includes(n), old = t - a.crossAt, w = !on ? 0 : old >= 0 && old < O.time ? Math.max(0.03, old / O.time) : 1, back = k.along * (1 - w) * k.lw / 2;
        a.cross.mesh.visible = on;
        a.cross.mesh.scale.x = w; a.cross.mesh.position.x = a.cx - k.ux * back; a.cross.mesh.position.z = a.cz - k.uz * back;
        a.cross.tex.repeat.x = w; a.cross.tex.offset.x = k.along > 0 ? 0 : 1 - w;
      }
      const F = k.fall, a = k.added[F.n], age = t - F.at, falling = !!a && age >= 0 && age < K.fade && F.n < total;
      k.chips.visible = falling;
      if (falling) {
        const u = age / K.fade;
        for (let i = 0; i < k.spread.length; i++) {
          const [up, far, side] = k.spread[i];
          // From an upright stroke, the chips start along its height. From a strike, they start along its length, at the middle of the stroke.
          const off = F.level ? (up - 0.5) * k.long : side, y0 = F.level ? k.def.y : k.top - k.ch * up;
          k.pos[i * 3] = a.x + k.ax * off; k.pos[i * 3 + 1] = y0 - K.drop * far * u * u; k.pos[i * 3 + 2] = a.z + k.az * off;
        }
        k.chips.geometry.attributes.position.needsUpdate = true;
        k.chips.material.opacity = 0.9 * (1 - u);
      }
    }
    for (const k of shaftDust) {
      for (let i = 0; i < k.n; i++) { let y = k.pos[i * 3 + 1] + k.speed[i] * dt; if (y > k.y1) y = k.y0; k.pos[i * 3 + 1] = y; }
      k.geo.attributes.position.needsUpdate = true;
    }
    // The flint: the sparks fly up and fall for the time of the object. The flash is a warm light for the time "flash".
    for (const k of flints) {
      const age = t - k.at, life = k.def.time || 0.3, on = age >= 0 && age < life;
      k.sparks.visible = on;
      if (on) {
        for (let i = 0; i < k.way.length; i++) {
          const [vx, vy, vz] = k.way[i];
          k.pos[i * 3] = k.def.x + vx * age; k.pos[i * 3 + 1] = k.def.y + 0.03 + vy * age - 2.5 * age * age; k.pos[i * 3 + 2] = k.def.z + vz * age;
        }
        k.sparks.geometry.attributes.position.needsUpdate = true;
        k.sparks.material.opacity = 1 - age / life;
      }
      const lit = t - k.flashAt, span = k.def.flash || 0.3;
      k.flash.intensity = lit >= 0 && lit < span ? 6 * (1 - 0.5 * lit / span) : 0;
    }
    // A writing that only the lantern shows: it fades in and out in the time "fade". At a level of 0 it is not in the picture.
    // A flash of the flint shows it at half strength for the time of the flash. Then it fades in the time "fade".
    for (const k of hidden) {
      const rate = dt / Math.max(0.01, k.def.fade || 0.5);
      k.level = Math.max(0, Math.min(1, k.level + (C.chalkShown(S, k.def) ? rate : -rate)));
      const F = k.def.flash ? flints.find(q => q.def.id === k.def.flash) : null, since = F ? t - F.flashAt : Infinity, span = F ? F.def.flash || 0.3 : 0;
      const glimpse = since < 0 ? 0 : since < span ? 0.5 : 0.5 * Math.max(0, 1 - (since - span) / Math.max(0.01, k.def.fade || 0.5));
      const level = Math.max(k.level, glimpse);
      k.mesh.visible = level > 0.005; k.mesh.material.opacity = level;
    }
    // The actors. The view reads the place, the direction and the state of the eye.
    for (const k of actors) {
      const L = S.listener || {}, awake = !!L.awake;
      k.group.position.set(Number.isFinite(L.x) ? L.x : k.def.x, 0, Number.isFinite(L.z) ? L.z : k.def.z);
      k.group.rotation.y = Number.isFinite(L.yaw) ? L.yaw : k.def.yaw;
      // The turn of the head about the upright axis, from the state: a positive number is a turn to its left, as a yaw. The grit plays while the head turns.
      k.neck.rotation.y = (Number.isFinite(L.head) ? L.head : 0) * Math.PI / 180;
      // The bow of the head, from the state. The face looks to -z, so a bow down is a negative turn about the x axis. When the Listener sleeps again,
      // the head goes back to the level in the time of the map: the simulation has the bow at 0 at once then.
      const bowDef = k.def.bow, bowTo = Number.isFinite(L.pitch) ? L.pitch : 0;
      k.bow = !(k.bow >= 0) || awake || !bowDef || !running ? bowTo : Math.max(bowTo, k.bow - dt * bowDef.down / bowDef.back);
      k.neck.rotation.x = -k.bow * Math.PI / 180;
      const H = k.def.heed;
      if (H) {
        gritTo(running && !awake && L.turn !== null && L.turn !== undefined, H.grit, k.gritPan);
        const age = t - k.dustAt, falling = age >= 0 && age < H.dust.fade;
        k.neckDust.visible = falling;
        if (falling) {
          const u = age / H.dust.fade, r = k.def.head * 0.3;
          for (let i = 0; i < k.ring.length; i++) { const [cx, cz, far] = k.ring[i]; k.dpos[i * 3] = k.dustFrom[0] + cx * r; k.dpos[i * 3 + 1] = k.def.body.h - H.dust.fall * far * u * u; k.dpos[i * 3 + 2] = k.dustFrom[1] + cz * r; }
          k.neckDust.geometry.attributes.position.needsUpdate = true;
          k.neckDust.material.opacity = 0.8 * (1 - u) / Math.max(1, exposure);
        }
      }
      // A locked Listener has a dim amber eye in place of the pale blue eye.
      const lockedEye = L.locked === true;
      k.level += ((awake ? 1 : 0) - k.level) * Math.min(1, dt * 5);
      k.closed.visible = !awake; k.open.visible = awake && !lockedEye; k.amber.visible = awake && lockedEye;
      k.frost.visible = k.level > 0.02 && !lockedEye;
      k.frost.scale.set(0.7 * k.level, 0.7 * k.level, 1);
      const K = k.def.lamp, lamp = K && C.lampOf ? C.lampOf(S) : null;
      if (lamp) {
        // The lamp of the eye. The simulation gives its state and its level. It is steady: stone light does not flicker.
        // "tint" goes from 0 (pale blue) to 1 (dim amber) in the time of the colour change, and the strength goes with it.
        const want = lamp.state === 'held' ? 1 : 0, move = dt / K.change;
        k.tint += Math.max(-move, Math.min(move, want - k.tint));
        // Since world 53 the lamp can get weaker: on the way home it has a part of its strength, and at the sleep it goes off. A fall of the lamp takes
        // the time of the map. A rise is at once: the simulation gives the growth after the waking.
        const aim = lamp.state === 'off' ? 0 : lamp.state === 'held' ? 1 : lamp.level, slow = k.def.home ? k.def.home.fall : 0;
        k.part = !(k.part >= 0) || aim >= k.part || !(slow > 0) || !running ? aim : Math.max(aim, k.part - dt / slow);
        const part = k.part;
        // With no shadow, a wall cannot stop the light. Then the lamp is on only while no wall is between it and the adventurer.
        if (!k.eyeShadow) { const free = part > 0 && C.lineOfSight(S, lamp) ? 1 : 0; k.clear += Math.max(-dt / 0.15, Math.min(dt / 0.15, free - k.clear)); }
        // The place: in front of the head, or at its surface when a wall is directly in front of the face.
        k.light.position.z = (lamp.near ? 0.02 : K.front) - 0.004;
        k.light.color.set(LIGHT.eye.awake).lerp(eyeHeld, k.tint);
        k.light.intensity = LIGHT.lamp.carried * K.part * part * (1 + (K.held - 1) * k.tint) * (k.eyeShadow ? 1 : k.clear);
      } else {
        k.light.color.set(lockedEye ? 0xc98a3a : 0x9fd0ff);
        k.light.intensity = (lockedEye ? 0.35 : 1.8) * k.level * (0.9 + 0.1 * Math.sin(t * 3.1));
      }
    }
    let lives = 0;
    for (const k of torches) {
      const f = flicker(t, k.phase, LIGHT.torch.flicker);
      // A dead torch (the state says which): its flame and its light go to 0 in the time of the map. In a new run, it burns again at once.
      const dead = !!(C.torchOut && C.torchOut(S, k.id)), DY = M.dying;
      k.life = dead && DY ? Math.max(0, k.life - dt / DY.fade) : 1;
      lives += k.life;
      k.light.intensity = LIGHT.torch.power * f * k.life;
      // The flame moves more than its light does.
      const g = flicker(t * 1.6, k.phase + 9, 0.3);
      k.flame.visible = k.life > 0.01;
      k.flame.scale.set(0.34 * (0.9 + 0.2 * g) * (0.4 + 0.6 * k.life), (0.6 * g + 0.08) * k.life, 1);
      // The ember: it shows when the flame is small, and it stays. It glows a little, slowly.
      k.ember.visible = dead && k.life < 0.5;
      if (k.ember.visible) k.ember.material.color.set(LIGHT.torch.ember).multiplyScalar(0.85 + 0.15 * Math.sin(t * 1.3 + k.phase));
      // The smoke: grey points that rise from the place of the flame and fade, one time, from the moment of the event.
      const age = t - k.outAt, smoking = dead && !!DY && age >= 0 && age < DY.smoke.fade;
      k.smoke.visible = smoking;
      if (smoking) {
        const u = age / DY.smoke.fade;
        for (let i = 0; i < k.drift.length; i++) { const [sx, up, sz, late] = k.drift[i], v = Math.max(0, (u - late) / (1 - late)); k.puffs[i * 3] = k.at[0] + sx * v; k.puffs[i * 3 + 1] = k.at[1] + DY.smoke.rise * up * v; k.puffs[i * 3 + 2] = k.at[2] + sz * v; }
        k.smoke.geometry.attributes.position.needsUpdate = true;
        k.smoke.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.8 / Math.max(1, exposure);
      }
    }
    // With the torches dead, their room is a dark place: its own weak light goes from warm to cool and from the lit level to the dark level.
    const wantDark = torches.length ? 1 - lives / torches.length : 0;
    if (wantDark !== torchDark) {
      torchDark = wantDark;
      fillTint.set(LIGHT.fill.warm).lerp(fillCool, torchDark);
      for (const m of fills.lit) m.emissive.copy(m.color).multiply(fillTint);
    }
    // The draught: the hum plays while the adventurer is in the room of the draught, and the dust goes from the vents across the room.
    const inWind = !!windFloor && running && prefs.sound && S.x >= windFloor.x0 && S.x <= windFloor.x1 + (M.draught.east || 1.5) && S.z >= windFloor.z0 && S.z <= windFloor.z1;
    // The hum also plays on the floors that the map names, each with its own level: the way to the Shaft Head, and the Shaft Head, where it is louder.
    const here = M.floors.find(f => S.x >= f.x0 && S.x <= f.x1 && S.z >= f.z0 && S.z <= f.z1 && (M.draught.hums || {})[f.id]);
    setHum(inWind ? 1 : here && running && prefs.sound ? M.draught.hums[here.id] : 0);
    if (dust) {
      const vents = M.vents, away = (DIR[vents[0].face] || [-1, 0])[0];
      // A part of the dust leaves the room through one doorway: each point number "every" is such a point.
      const leak = M.draught.leak, every = leak ? Math.max(1, Math.round(1 / leak.part)) : 0;
      for (let i = 0; i < dust.n; i++) {
        if (leak && i % every === 0 && dust.pos[i * 3] <= leak.x1) {
          // In the line of the doorway, the point turns: it goes to the doorway and through it, below the lintel, and into the passage.
          const mid = (leak.x0 + leak.x1) / 2, half = (leak.x1 - leak.x0) / 2 - 0.15, own = mid + ((i * 37 % 100) / 50 - 1) * half;
          dust.pos[i * 3] += (own - dust.pos[i * 3]) * Math.min(1, dt * 1.5);
          dust.pos[i * 3 + 1] += (Math.min(dust.pos[i * 3 + 1], leak.top - 0.3) - dust.pos[i * 3 + 1]) * Math.min(1, dt * 2);
          dust.pos[i * 3 + 2] += dust.speed[i] * dt;
          if (dust.pos[i * 3 + 2] < leak.z + leak.reach) continue;
          // At the end of its way in the passage, the point starts again at a vent.
          dust.pos[i * 3] = windFloor.x0 - 1;
        } else {
          dust.pos[i * 3] += away * dust.speed[i] * dt;
          dust.pos[i * 3 + 1] += Math.sin(t * 1.3 + i) * 0.02 * dt;
        }
        // A point that is at the far wall starts again at a vent.
        if (dust.pos[i * 3] < windFloor.x0 || dust.pos[i * 3] > windFloor.x1) {
          const v = vents[Math.floor(dust.r() * vents.length) % vents.length];
          dust.pos[i * 3] = v.x; dust.pos[i * 3 + 1] = v.y + (dust.r() - 0.5) * 0.3; dust.pos[i * 3 + 2] = v.z + (dust.r() - 0.5) * 0.9;
        }
      }
      dust.geo.attributes.position.needsUpdate = true;
    }
    for (const k of glows) {
      const f = 0.9 + 0.1 * Math.sin(t * 1.7 + k.phase);
      k.light.intensity = LIGHT.glow.power * f;
      k.orb.scale.set(0.3 * f, 0.3 * f, 1);
    }
    // The shadows of the lamps that do not move: a new picture when a door, a gate or a plate moved.
    let sign = sink;
    for (const k of gateMeshes) sign += k.mesh.position.y * 3.1 + k.mesh.position.z * 5.3;
    for (const k of plates) sign += k.top * 7.7;
    if (sign !== shadowSign) { shadowSign = sign; for (const l of fixed) l.shadow.needsUpdate = true; }
    // The shadows of the lamp of the eye: a new picture when the lamp is on and the Listener moved or turned, or a door, a gate or a plate moved.
    for (const k of actors) {
      if (!k.eyeShadow || !(k.light.intensity > 0)) continue;
      const sig = k.group.position.x * 1.3 + k.group.position.z * 2.7 + k.group.rotation.y * 0.9 + k.light.position.z * 4.1 + sign * 11.1 + k.neck.rotation.x * 3.7 + k.neck.rotation.y * 1.9;
      if (sig !== k.sig) { k.sig = sig; k.light.shadow.needsUpdate = true; }
    }
    // The exposure follows the light at the adventurer, as an eye does: fast into the light, and slowly into the dark.
    const want = exposureFor(S), rate = want < exposure ? LIGHT.exposure.toLight : LIGHT.exposure.toDark;
    exposure += (want - exposure) * Math.min(1, dt * rate);
    // The grind with a direction follows the look and the place while it plays.
    if (grindNode && C.grindSound) grindFollow(C.grindSound(S, -S.yaw * 180 / Math.PI));
    // The catch (world 50): in its last part, the picture goes to black. The exposure goes to 0, so the most bright thing, the glow of the eye, is the last to go.
    const fade = C.fadeOf ? C.fadeOf(S) : 0;
    renderer.toneMappingExposure = exposure * (1 - fade) ** 2;
    // In the catch, each sound of the world and each sound from below goes to 0 in the time of the turn. The hiss of the lantern does not go through these levels.
    if (S.caught && audio) {
      try {
        const K = (M.actors || []).map(a => a.catch).find(Boolean) || { turn: 0.4 };
        out(audio).gain.setTargetAtTime(0, audio.currentTime, K.turn / 3);
        below(audio).gain.setTargetAtTime(0, audio.currentTime, K.turn / 3);
      } catch { /* no sound on this device */ }
    }
    // The dust has its own pale colour and no light. The exposure is high in a dark room, so the dust shows less there.
    if (dust) dust.mat.opacity = 0.45 / Math.max(1, exposure);
    showObject();
    showCompass();
    if (bloom) bloom.render(scene, camera); else renderer.render(scene, camera);
  }
  // Each solid thing makes a shadow and gets shadows. A flat sign on a wall, a floor and a roof get shadows only.
  scene.traverse(o => {
    if (!o.isMesh) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || !m.isMeshStandardMaterial) return;
    o.receiveShadow = true;
    o.castShadow = !m.transparent && !o.userData.noCast;
  });
  requestAnimationFrame(frame);

  // The field sheet of the apprentice (world 49): a parchment with a plan of the floors where the adventurer walked, in dark brown ink. The simulation gives each line
  // in metres of the map, and one scale that is the same in each run. The lines are straight and steady: they are ink, and not chalk and not a cut.
  // The sheet has no words, no letters, no arrow and no number. The title is a text above the drawing, and a screen reader gets the names of the floors.
  // The result is a node for the result panel of the shell, or null when the run has no sheet: a run that the Listener ended, or a run that did not end.
  function fieldSheet(T) {
    const K = M.sheet;
    if (!K || !C.sheetOf) return null;
    const P = C.sheetOf(T);
    if (!P.shown) return null;
    const fig = document.createElement('figure'), cap = document.createElement('figcaption');
    fig.style.margin = '0 0 14px';
    cap.textContent = K.title;
    cap.style.fontWeight = '600'; cap.style.margin = '0 0 6px';
    fig.append(cap, sheetCanvas(P, false));
    return fig;
  }
  // The drawing of the field sheet. "live" is true for the sheet in a run (world 58): the outline of the floor where the adventurer is has a thick line then,
  // and a screen reader gets the name of that floor too. The sheet on the end screen has no thick outline.
  function sheetCanvas(P, live) {
    const K = M.sheet, cv = document.createElement('canvas');
    cv.width = K.wide; cv.height = K.high;
    cv.style.display = 'block'; cv.style.maxWidth = '100%'; cv.style.height = 'auto'; cv.style.borderRadius = '4px';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', `${K.title}. A plan in ink of the places where you walked: ${P.names.join(', ')}.${live && P.where.length ? ` You are in this place now: ${P.where.join(', ')}.` : ''}`);
    const g = cv.getContext('2d'), px = x => P.fit.x + P.fit.k * x, py = z => P.fit.y + P.fit.k * z;
    // The parchment: pale, a little darker at its edges, with a few weak spots. The spots are the same on each sheet.
    g.fillStyle = '#e2d2a8'; g.fillRect(0, 0, K.wide, K.high);
    const edge = g.createRadialGradient(K.wide / 2, K.high / 2, K.high * 0.35, K.wide / 2, K.high / 2, K.wide * 0.62);
    edge.addColorStop(0, 'rgba(120,84,40,0)'); edge.addColorStop(1, 'rgba(120,84,40,0.28)');
    g.fillStyle = edge; g.fillRect(0, 0, K.wide, K.high);
    const r = noise(331);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,80,40,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * K.wide, r() * K.high, 2 + r() * 9, 0, Math.PI * 2); g.fill(); }
    // The ink: each wall line, each step of a stair, a thick line for each closed door, and a small circle at each thing that the adventurer used.
    const ink = '#3b2412';
    const draw = (list, width) => {
      g.strokeStyle = ink; g.lineWidth = width; g.lineCap = 'square';
      for (const [ax, az, bx, bz] of list) { g.beginPath(); g.moveTo(px(ax), py(az)); g.lineTo(px(bx), py(bz)); g.stroke(); }
    };
    draw(P.lines, K.line); draw(P.treads, K.line);
    if (live) draw(P.now, K.now);
    g.lineCap = 'butt';
    g.strokeStyle = ink; g.lineWidth = K.thick;
    for (const [ax, az, bx, bz] of P.doors) { g.beginPath(); g.moveTo(px(ax), py(az)); g.lineTo(px(bx), py(bz)); g.stroke(); }
    g.lineWidth = 1.5;
    for (const m of P.marks) { g.beginPath(); g.arc(px(m.x), py(m.z), K.mark / 2, 0, Math.PI * 2); g.stroke(); }
    return cv;
  }

  return {
    // Starts a run. The run has the seed that the server gave.
    start(run) {
      S = C.create(run.seed);
      // A run that ended with a catch left the levels of the sounds at 0. A new run has them at their full value.
      if (audio) {
        try {
          for (const g of [out(audio).gain, below(audio).gain]) { g.cancelScheduledValues(audio.currentTime); g.setTargetAtTime(1, audio.currentTime, 0.02); }
        } catch { /* no sound on this device */ }
      }
      running = true; moved = false; bob = 0; lastStep = 0; dyaw = dpitch = 0; usePressed = quarterLeft = quarterRight = sheetPressed = false; keys.clear();
      // A new run has a lantern with a full flame, and no ember and no smoke from the run before.
      Object.assign(hand, { yaw: S.yaw, sway: 0, near: 1, dist: 0, outAt: -Infinity, onAt: -Infinity });
      showHint();
      canvas.focus({ preventScroll: true });
      if (canvas.requestPointerLock) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* the browser wants a click first */ } }
    },
    // Stops the run with no ending. The view shows the start again.
    stop() { running = false; keys.clear(); if (locked()) document.exitPointerLock(); S = C.create(1); showHint(); showObject(); showCompass(); },
    prefs(p) { prefs = { ...prefs, ...p }; },
    // One more part for the result panel of the shell (world 49): the field sheet of the run that ended, or null. The shell calls it when it shows the result,
    // and puts the node above the text of the ending. The paper sound plays one time then.
    result() {
      if (running) return null;
      const node = fieldSheet(S);
      if (node) paper();
      return node;
    },
    // For checks in a browser: the state of the run now.
    snapshot: () => ({ running, ...S }),
    // For checks in a browser: one step with a given input.
    debugStep(input, dt) { return C.step(S, input, dt); },
  };
}
