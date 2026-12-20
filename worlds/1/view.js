// World 1: the view in the browser. It draws the map of core.js with three.js and reads the keyboard and the mouse.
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
  root.replaceChildren(stage);
  stage.append(hint, line);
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
  };
  for (const s of M.solids) {
    const w = s.x1 - s.x0, h = s.y1 - s.y0, d = s.z1 - s.z0;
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
  const torches = [];
  const flameTex = canvasTexture(128, flameSprite, false);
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
    }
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
    stop() { running = false; keys.clear(); if (locked()) document.exitPointerLock(); S = C.create(1); showHint(); },
    prefs(p) { prefs = { ...prefs, ...p }; },
    // For checks in a browser: the state of the run now.
    snapshot: () => ({ running, ...S }),
    // For checks in a browser: one step with a given input.
    debugStep(input, dt) { return C.step(S, input, dt); },
  };
}
