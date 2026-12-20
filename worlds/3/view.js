// World 3: the view in the browser. It draws the map of core.js with three.js and reads the keyboard and the mouse.
// The view decides nothing about the world. Each movement and each ending comes from step() in core.js.
import * as THREE from '/vendor/three.module.min.js';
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

export function mount(root, api) {
  const stage = el('div', 'stage');
  const hint = el('p', 'hud hint');
  const line = el('p', 'hud version');
  // The shell gives the style of "hud hint". The view sets the other styles through the style object, which the content security policy permits.
  const intro = el('p', 'hud hint', C.MAP.intro || '');
  Object.assign(intro.style, { bottom: 'auto', top: '64px' });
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
      Object.assign(tick.style, { position: 'absolute', left: '-1px', bottom: '0', width: '2px', height: main ? '11px' : name ? '8px' : '5px', background: a === 0 ? '#ffb56b' : 'rgba(233,223,200,.75)' });
      mark.append(tick);
      if (name) {
        const label = el('span', '', name);
        Object.assign(label.style, { position: 'absolute', left: '-20px', top: '3px', width: '40px', textAlign: 'center', fontWeight: main ? '700' : '400', fontSize: main ? '15px' : '11px', lineHeight: '18px', color: a === 0 ? '#ffb56b' : main ? '#f3ead6' : 'rgba(233,223,200,.75)' });
        mark.append(label);
      }
      compass.append(mark);
      compassMarks.push({ a, mark });
    }
    const pointer = el('span');
    Object.assign(pointer.style, { position: 'absolute', left: '50%', top: '0', width: '2px', height: '6px', marginLeft: '-1px', background: '#ffffff' });
    compass.append(pointer);
  }
  function showCompass() {
    compass.hidden = !(compassDef && running);
    if (compass.hidden) return;
    const w = compass.clientWidth || COMPASS_W, perDeg = w / (compassDef.span || 120), h = C.heading(S.yaw);
    for (const k of compassMarks) {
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
  intro.hidden = prompt.hidden = panel.hidden = true;
  root.replaceChildren(stage);
  stage.append(hint, line, compass, intro, prompt, panel);
  // Fills the panel with the title and the text of an object.
  let panelFor = null;
  function fillPanel(o) {
    if (panelFor === o.id) return;
    panelFor = o.id;
    const title = el('p', '', o.title || '');
    Object.assign(title.style, { margin: '0 0 12px', fontSize: '15px', fontStyle: 'italic', textAlign: 'center', borderBottom: '1px solid rgba(90,64,28,.5)', paddingBottom: '8px' });
    const parts = (o.text || []).map(t => { const p = el('p', '', t); p.style.margin = '0 0 8px'; return p; });
    const foot = el('p', '', 'E: Close');
    Object.assign(foot.style, { margin: '14px 0 0', fontSize: '13px', textAlign: 'center', opacity: '0.7', fontFamily: 'system-ui, sans-serif' });
    panel.replaceChildren(title, ...parts, foot);
  }
  line.textContent = `World ${C.WORLD} · version ${C.VERSION}${api.build ? ' · build ' + api.build : ''}`;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch { stage.append(el('p', 'hud fault', 'This browser cannot start WebGL. The world needs WebGL to draw.')); return { start() {}, stop() {}, prefs() {}, snapshot: () => null }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'The view of the adventurer. Click to look around with the mouse.');
  stage.prepend(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.Fog(0x07080a, 9, 30);
  const camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.05, 60);
  camera.rotation.order = 'YXZ';

  /* ---------- The map ---------- */
  const M = C.MAP;
  const mats = {
    stone: new THREE.MeshStandardMaterial({ map: canvasTexture(512, stoneWall), roughness: 0.95, metalness: 0 }),
    flagstone: new THREE.MeshStandardMaterial({ map: canvasTexture(512, flagstone), roughness: 0.9, metalness: 0 }),
    ceiling: new THREE.MeshStandardMaterial({ map: canvasTexture(256, ceilingStone), roughness: 1, metalness: 0 }),
    lectern: new THREE.MeshStandardMaterial({ map: canvasTexture(256, ceilingStone), color: 0xb9b2a6, roughness: 0.85, metalness: 0 }),
  };
  for (const s of M.solids) {
    const w = s.x1 - s.x0, h = s.y1 - s.y0, d = s.z1 - s.z0;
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
    const mesh = new THREE.Mesh(boxGeometry(w, h, d, 2), mats[s.kind] || mats.stone);
    mesh.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2);
    scene.add(mesh);
  }
  for (const f of M.floors) {
    const w = f.x1 - f.x0, d = f.z1 - f.z0, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    const floor = new THREE.Mesh(planeGeometry(w, d, 2), mats[f.kind] || mats.flagstone);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz);
    const roof = new THREE.Mesh(planeGeometry(w, d, 2), mats.ceiling);
    roof.rotation.x = Math.PI / 2; roof.position.set(cx, M.height, cz);
    scene.add(floor, roof);
  }
  scene.add(new THREE.HemisphereLight(0x93a0b8, 0x2a2622, 0.75));
  const torches = [], glows = [];
  const flameTex = canvasTexture(128, flameSprite, false);
  const glowTex = canvasTexture(128, glowSprite, false);
  const pageTex = canvasTexture(256, bookPages, false);
  const DIR = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] };
  for (const l of M.lights) {
    const [fx, fz] = DIR[l.face] || [0, 0];
    if (l.kind === 'torch') {
      const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 0.8 }));
      bracket.position.set(l.x + fx * 0.08, l.y - 0.25, l.z + fz * 0.08);
      bracket.rotation.z = -fx * 0.35; bracket.rotation.x = fz * 0.35;
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      flame.position.set(l.x + fx * 0.17, l.y + 0.13, l.z + fz * 0.17);
      flame.scale.set(0.42, 0.6, 1);
      const light = new THREE.PointLight(0xffb56b, 10, 16, 1.8);
      light.position.set(l.x + fx * 0.35, l.y + 0.2, l.z + fz * 0.35);
      scene.add(bracket, flame, light);
      torches.push({ light, flame, phase: torches.length * 2.3 });
    } else if (l.kind === 'daylight') {
      // The end of the passage is bright: the outside. A light shines into the passage from there.
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(3, M.height), new THREE.MeshBasicMaterial({ color: 0xdfeaf5, fog: false }));
      sky.position.set(l.x, M.height / 2, l.z);
      sky.lookAt(l.x + fx, M.height / 2, l.z + fz);
      const sun = new THREE.PointLight(0xcfe0ff, 16, 12, 1.6);
      sun.position.set(l.x + fx * 0.6, l.y, l.z + fz * 0.6);
      scene.add(sky, sun);
    } else if (l.kind === 'glow') {
      // A small warm light with no source that the adventurer can touch.
      const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      orb.position.set(l.x, l.y, l.z);
      orb.scale.set(0.3, 0.3, 1);
      const light = new THREE.PointLight(0xffd29a, 2.2, 4.5, 1.6);
      light.position.set(l.x, l.y, l.z);
      scene.add(orb, light);
      glows.push({ light, orb, phase: glows.length * 1.9 });
    }
  }
  for (const o of M.objects || []) {
    if (o.kind !== 'book') continue;
    // An open book that lies flat. The adventurer comes from the south, so the bottom of the pages is to the south.
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.8 }));
    cover.position.set(o.x, o.y + 0.01, o.z);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.29), [0, 1, 2, 3, 4, 5].map(f => new THREE.MeshStandardMaterial(f === 2 ? { map: pageTex, roughness: 0.9 } : { color: 0xd8c79c, roughness: 0.9 })));
    pages.position.set(o.x, o.y + 0.035, o.z);
    scene.add(cover, pages);
  }

  /* ---------- State ---------- */
  let S = C.create(1), running = false, prefs = { sound: true, invertY: false, ...api.prefs };
  const keys = new Set();
  let dyaw = 0, dpitch = 0, usePressed = false, moved = false, bob = 0, lastStep = 0;
  const locked = () => document.pointerLockElement === canvas;
  const showHint = () => {
    if (!running) hint.textContent = '';
    else if (!locked()) hint.textContent = 'Click the view to look around with the mouse.';
    else if (!moved) hint.textContent = 'W A S D: move. Mouse: look. Shift: run. The entrance is behind you.';
    else hint.textContent = '';
    hint.hidden = !hint.textContent;
  };
  // The start line shows for the first seconds of a run. The prompt and the panel follow the state.
  const INTRO_SECONDS = 8;
  const showObject = () => {
    const o = running && S.near ? (M.objects || []).find(q => q.id === S.near) : null;
    intro.hidden = !(running && intro.textContent && S.t < INTRO_SECONDS && !S.reading);
    prompt.hidden = !(o && !S.reading);
    if (o && !S.reading) prompt.textContent = o.prompt || 'E: Use';
    panel.hidden = !(o && S.reading === o.id);
    if (o && S.reading === o.id) fillPanel(o);
  };

  showHint();

  /* ---------- Sound: footsteps. A browser keeps sound off until the first click or key. ---------- */
  let audio = null;
  function footstep() {
    if (!prefs.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const n = Math.floor(audio.sampleRate * 0.09), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const src = audio.createBufferSource(), lp = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 520 + Math.random() * 160; g.gain.value = 0.22;
      src.connect(lp).connect(g).connect(audio.destination); src.start();
    } catch { /* no sound on this device */ }
  }
  // A soft paper sound: two short swishes of filtered noise, as when a page moves.
  function paper() {
    if (!prefs.sound) return;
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
      src.connect(bp).connect(g).connect(audio.destination); src.start();
    } catch { /* no sound on this device */ }
  }

  /* ---------- Input ---------- */
  const typing = e => e.target instanceof HTMLElement && e.target.matches('input, textarea, select, [contenteditable]');
  const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  const visible = () => !!stage.offsetParent;
  addEventListener('keydown', e => {
    if (!running || !visible() || typing(e) || e.metaKey || e.ctrlKey || e.altKey || !GAME_KEYS.has(e.code)) return;
    // A button or a tab that has the focus keeps its arrow keys.
    if (e.code.startsWith('Arrow') && e.target !== canvas && e.target !== document.body) return;
    if (e.code === 'KeyE' && !e.repeat) usePressed = true;
    keys.add(e.code);
    e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('click', () => { if (running && !locked() && canvas.requestPointerLock) { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } canvas.focus({ preventScroll: true }); });
  document.addEventListener('pointerlockchange', showHint);
  let drag = false;
  canvas.addEventListener('pointerdown', () => { drag = true; });
  addEventListener('pointerup', () => { drag = false; });
  addEventListener('mousemove', e => {
    if (!running || !(locked() || drag)) return;
    const k = 0.0023;
    dyaw -= e.movementX * k;
    dpitch -= e.movementY * k * (prefs.invertY ? -1 : 1);
  });

  /* ---------- Size ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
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
    if (!visible()) return;
    if (running) {
      const has = (...c) => c.some(k => keys.has(k));
      const input = {
        f: (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0),
        s: (has('KeyD') ? 1 : 0) - (has('KeyA') ? 1 : 0),
        turn: (has('ArrowLeft') ? 1 : 0) - (has('ArrowRight') ? 1 : 0),
        dyaw, dpitch, run: has('ShiftLeft', 'ShiftRight'), use: usePressed,
      };
      dyaw = dpitch = 0; usePressed = false;
      const before = S.dist;
      const events = C.step(S, input, dt);
      if (S.dist > before) {
        if (!moved) { moved = true; showHint(); }
        bob += S.dist - before;
        if (S.dist - lastStep > 0.8) { lastStep = S.dist; footstep(); }
      }
      for (const e of events) if (e.t === 'near') {
        const o = (M.objects || []).find(q => q.id === e.id);
        if (o && o.sound === 'paper') paper();
      }
      for (const e of events) if (e.t === 'over') {
        running = false; keys.clear();
        if (locked()) document.exitPointerLock();
        showHint();
        api.end({ reason: e.reason, seconds: +S.t.toFixed(2), metres: +S.dist.toFixed(2), ending: C.ENDINGS[e.reason] || null });
      }
    }
    camera.position.set(S.x, C.PLAYER.eye + Math.sin(bob * 3.6) * 0.035, S.z);
    camera.rotation.set(S.pitch, S.yaw, 0);
    const t = now / 1000;
    for (const k of torches) {
      const f = 0.82 + 0.1 * Math.sin(t * 9 + k.phase) + 0.08 * Math.sin(t * 23.7 + k.phase * 1.7);
      k.light.intensity = 10 * f;
      k.flame.scale.set(0.42 * (0.9 + 0.2 * f), 0.6 * f + 0.08, 1);
    }
    for (const k of glows) {
      const f = 0.9 + 0.1 * Math.sin(t * 1.7 + k.phase);
      k.light.intensity = 2.2 * f;
      k.orb.scale.set(0.3 * f, 0.3 * f, 1);
    }
    showObject();
    showCompass();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  return {
    // Starts a run. The run has the seed that the server gave.
    start(run) {
      S = C.create(run.seed);
      running = true; moved = false; bob = 0; lastStep = 0; dyaw = dpitch = 0; keys.clear();
      showHint();
      canvas.focus({ preventScroll: true });
      if (canvas.requestPointerLock) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* the browser wants a click first */ } }
    },
    // Stops the run with no ending. The view shows the start again.
    stop() { running = false; keys.clear(); if (locked()) document.exitPointerLock(); S = C.create(1); showHint(); showObject(); showCompass(); },
    prefs(p) { prefs = { ...prefs, ...p }; },
    // For checks in a browser: the state of the run now.
    snapshot: () => ({ running, ...S }),
    // For checks in a browser: one step with a given input.
    debugStep(input, dt) { return C.step(S, input, dt); },
  };
}
