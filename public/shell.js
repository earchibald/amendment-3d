// The shell of Amendment 3D. It is stable: sign-in, tabs, the start panel and the result panel, the change procedure, the World tab, settings and chat.
// The 3D view is not here. The shell loads it from the active world: /worlds/<n>/view.js.
import { Recorder } from '/telemetry.js';
import { TAB_KEYS, TYPING, CONTROL, shortcut } from '/keys.js';

const API = '/api/v1';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
  return el;
}


let csrf = '', me = null, boot = null;
let view = null, mounted = 0, notes = null, run = null, change = null, changeBox = null, phase = 'idle', runsDone = 0;

async function call(method, path, body, opts = {}) {
  const res = await fetch(API + path, { method, credentials: 'same-origin', keepalive: !!opts.keepalive, headers: body !== undefined || method !== 'GET' ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : {}, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
  let data = {};
  try { data = await res.json(); } catch { /* no body */ }
  if (res.status === 401 && me) { me = null; showGate('login'); }
  return { ok: res.ok, status: res.status, ...data };
}
const get = p => call('GET', p), post = (p, b) => call('POST', p, b), put = (p, b) => call('PUT', p, b);

function toast(text, action, from) {
  const t = h('div', { class: 'toast' }, h('span', {}, text));
  if (action) t.append(h('button', { class: 'btn', type: 'button', onclick: () => { action.run(); t.remove(); } }, action.label));
  // A modal dialog covers the page. A toast about a control in a dialog ("from") shows inside that dialog.
  const dlg = from && from.closest('dialog[open]');
  (dlg ? dlg.querySelector('.toasts') || dlg.appendChild(h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' })) : $('toasts')).append(t);
  setTimeout(() => t.remove(), action ? 15000 : 7000);
}

/* ---------- A small, safe Markdown reader for agent text and the evolution record ---------- */
function inline(s) {
  return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
}
function markdown(src) {
  const lines = String(src).replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (/^```/.test(ln)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre>${esc(buf.join('\n'))}</pre>`); continue; }
    const hd = /^(#{1,4})\s+(.*)$/.exec(ln);
    if (hd) { out.push(`<h${hd[1].length + 1}>${inline(hd[2])}</h${hd[1].length + 1}>`); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(ln)) {
      const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      const body = rows.filter(r => !r.every(c => /^:?-+:?$/.test(c)));
      out.push('<div class="scroll"><table>' + body.map((r, k) => '<tr>' + r.map(c => (k === 0 ? `<th>${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('') + '</tr>').join('') + '</table></div>');
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(ln)) {
      const ord = /^\s*\d+\./.test(ln), items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) { let t = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''); while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) t += ' ' + lines[i++].trim(); items.push(`<li>${inline(t)}</li>`); }
      out.push(ord ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
      continue;
    }
    if (!ln.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\s*\||\s*([-*]|\d+\.)\s+)/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('');
}

/* ---------- Sign-in and the first password ---------- */
function showGate(which) {
  $('shell').hidden = true; $('gate').hidden = false;
  $('login-form').hidden = which !== 'login'; $('first-form').hidden = which !== 'first';
  if (which === 'login') $('login-user').focus(); else { $('first-user').value = me.user.username; $('first-current').focus(); }
}
$('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  $('login-msg').textContent = '';
  const r = await post('/login', { username: $('login-user').value, password: $('login-pass').value });
  $('login-pass').value = '';
  if (!r.ok) { $('login-msg').textContent = r.error || 'The sign-in failed.'; return; }
  enter(r);
});
$('first-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('first-msg');
  if ($('first-next').value !== $('first-again').value) { msg.textContent = 'The two entries of the new password are not the same.'; return; }
  const r = await post('/password', { current: $('first-current').value, next: $('first-next').value, again: $('first-again').value });
  if (!r.ok) { msg.textContent = r.error; return; }
  for (const id of ['first-current', 'first-next', 'first-again']) $(id).value = '';
  enter(r);
});
function enter(r) {
  me = r; csrf = r.csrf;
  $('first-rules').replaceChildren(...r.passwordRules.map(t => h('li', {}, t)));
  if (r.user.mustChange) return showGate('first');
  start();
}

/* ---------- Tabs ---------- */
const TABS = ['play', 'world', 'settings', 'chat'];
let tab = 'play';
// A new API key shows one time, in a panel in Settings. This function removes the panel and the key. It is null when no key shows.
let dropKey = null;
function selectTab(name, focus) {
  tab = name;
  if (dropKey) dropKey();
  for (const t of TABS) {
    const on = t === name;
    $('t-' + t).setAttribute('aria-selected', String(on));
    $('t-' + t).tabIndex = on ? 0 : -1;
    $('p-' + t).hidden = !on;
  }
  if (focus) $('t-' + name).focus();
  if (name === 'world') loadWorld();
  if (name === 'settings') loadSettings();
  if (name === 'chat') { $('chat-badge').hidden = true; loadChat(); }
  if (name === 'play') fitTop();
  history.replaceState(null, '', '#' + name);
}
for (const t of TABS) $('t-' + t).addEventListener('click', () => selectTab(t));
document.querySelector('.tabs').addEventListener('keydown', e => {
  const i = TABS.indexOf(tab);
  if (e.key === 'ArrowRight') selectTab(TABS[(i + 1) % TABS.length], true);
  else if (e.key === 'ArrowLeft') selectTab(TABS[(i + TABS.length - 1) % TABS.length], true);
  else if (e.key === 'Home') selectTab(TABS[0], true);
  else if (e.key === 'End') selectTab(TABS[TABS.length - 1], true);
  else return;
  e.preventDefault();
});
// The hotkeys of the tabs. Each tab shows its key in its tip, and a screen reader gets it from aria-keyshortcuts.
for (const t of TABS) {
  const b = $('t-' + t);
  b.setAttribute('aria-keyshortcuts', TAB_KEYS[t]);
  b.dataset.tip = `${b.dataset.tip}\nKey: ${TAB_KEYS[t]}`;
}
// The keys of the shell: a digit selects a tab, and Enter starts a run from the start panel. The rules are in keys.js.
// The listener is on the document, after the listeners of the controls. A key that a control used does not come here as a default action.
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || $('shell').hidden) return;
  const el = document.activeElement instanceof HTMLElement ? document.activeElement : document.body;
  const act = shortcut(e, {
    typing: el.matches(TYPING), control: el.matches(CONTROL),
    dialog: !!(document.querySelector('dialog[open], [role=alertdialog]') || el.closest('dialog, [role=dialog], [role=alertdialog]')),
    phase, tab, tabs: TABS.filter(t => !$('t-' + t).hidden),
    ready: !!view && !$('overlay').hidden && !!($('btn-enter') || $('btn-again')),
    draft: !!(change && change.state === 'draft'),
  });
  if (!act) return;
  e.preventDefault();
  if (act.action === 'enter') return begin();
  selectTab(act.name, true);
  // In the Play tab, the focus goes to the button that starts the run, so that Enter then starts it.
  // In the result panel, the focus goes to its title: a new run can lose a change, so Enter must not start one by accident.
  if (act.name === 'play' && phase !== 'running') ($('btn-enter') || $('result-title') || $('t-play')).focus();
});
// The Play tab takes the height of the window under the top bar.
function fitTop() { document.documentElement.style.setProperty('--top-h', document.querySelector('.top').offsetHeight + 'px'); }
addEventListener('resize', fitTop);

/* ---------- Start ---------- */
const isAdmin = () => me.user.roles.includes('admin');
async function start() {
  boot = await get('/bootstrap');
  loop = boot.loop || null;
  if (!boot.ok) return showGate('login');
  $('gate').hidden = true; $('shell').hidden = false;
  $('who').textContent = me.user.username;
  showVersion();
  drawWorldBar();
  backNote();
  $('t-chat').hidden = !isAdmin();
  fitTop();
  const want = location.hash.slice(1);
  selectTab(TABS.includes(want) && (want !== 'chat' || isAdmin()) ? want : 'play');
  await loadChanges();
  await loadPlay();
  connect();
}

/* ---------- Play: the view of the world, the start panel and the result panel ---------- */
// The shell does not draw the world. It loads the view from the active world: /worlds/<n>/view.js.
// phase: "idle" (the start panel shows), "running" (the user walks), "over" (the result panel shows).
const api = {
  get build() { return (boot && boot.system && boot.system.build) || ''; },
  get prefs() { return me.user.prefs; },
  setPref(k, v) { me.user.prefs[k] = v; put('/prefs', { [k]: v }); },
  end(summary) { endRun(summary); },
  // The view calls telemetry.step() one time for each call of step() in core.js, with the same input and dt, and with the events.
  telemetry: { step(input, dt, events) { if (tele && phase === 'running') tele.step(input, dt, events); } },
};

/* ---------- The input record of a run (telemetry). The format is in /telemetry.js. ---------- */
// The shell sends the record in parts: each 5 seconds, when the page goes to the background, and at the end of the run.
// The parts go one at a time, in order. A failed request stays in the line for the next try. A refusal by the server stops the record.
let tele = null;
function telemetryFor(runId) {
  const rec = new Recorder(), line = [];
  let busy = false, dead = false;
  const pump = async () => {
    if (busy || dead) return;
    busy = true;
    while (line.length && !dead) {
      let r;
      // "keepalive" lets a request end after the tab closes.
      try { r = await call('POST', `/runs/${runId}/telemetry`, line[0], { keepalive: true }); } catch { r = { ok: false, status: 0 }; }
      if (r.ok) { line.shift(); continue; }
      if (r.status === 0 || r.status === 429 || r.status >= 500) break;
      dead = true;
      console.warn(`The record of run ${runId} stopped: ${r.error || r.status}`);
    }
    busy = false;
  };
  const flush = final => { if (!dead) { line.push(...rec.cut(final)); pump(); } };
  const timer = setInterval(() => flush(false), 5000);
  return { step: (input, dt, events) => rec.step(input, dt, events), flush, end() { clearInterval(timer); flush(true); } };
}
const sendRecord = () => { if (tele) tele.flush(false); };
addEventListener('pagehide', sendRecord);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sendRecord(); });

// The crosshair shows the exact middle of the view: the point that the adventurer looks at. The shell owns it, so each world has it.
// It goes directly after the canvas of the view. Thus a panel of the world, which comes later in the page, covers it.
const reticle = h('div', { class: 'reticle', 'aria-hidden': 'true', hidden: true }, h('i'));
function placeReticle() {
  const root = $('play-root'), canvas = root.querySelector('canvas');
  if (canvas) canvas.after(reticle); else root.append(reticle);
  showReticle();
}
function showReticle() { reticle.hidden = !(phase === 'running' && me && me.user.prefs.crosshair !== false); }

async function mountView(world) {
  if (mounted === world) return true;
  if (mounted) { location.reload(); return new Promise(() => {}); } // another world: load its view on a clean page
  try {
    const mod = await import(`/worlds/${world}/view.js`);
    notes = await (await fetch(`/worlds/${world}/notes.json`, { credentials: 'same-origin' })).json();
    view = await mod.mount($('play-root'), api);
    mounted = world;
    placeReticle();
    return true;
  } catch (err) {
    console.error(err);
    $('play-root').replaceChildren(h('p', { class: 'loading' }, `The view of world ${world} did not load: ${err.message}`));
    return false;
  }
}
async function loadPlay() {
  const r = await get('/run');
  if (!r.ok) return;
  if (!(await mountView(r.active.world))) return;
  run = r.run; change = r.change; runsDone = r.runs;
  // A run that was active when the page loaded is lost: the position was in the page only.
  if (run && run.status === 'over' && change && change.state === 'draft') showResult(null); else showStart();
  strip();
}
function panel(...kids) {
  const o = $('overlay');
  o.className = 'overlay';
  o.replaceChildren(h('div', { class: 'panel', role: 'group' }, kids));
  o.hidden = false;
}
function showStart() {
  phase = 'idle';
  showReticle();
  const w = boot.active;
  panel(
    h('p', { class: 'eyebrow' }, `World ${w.world} · version ${w.version}`),
    h('h2', { id: 'start-title', tabindex: '-1' }, notes ? notes.title : w.title),
    h('p', {}, notes ? notes.summary : ''),
    h('p', { class: 'note' }, 'Go out through the entrance to end the run. Then you can propose one change to the world.'),
    h('p', { class: 'keys', html: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · mouse looks · <kbd>Shift</kbd> runs · <kbd>Esc</kbd> frees the mouse · <kbd>Enter</kbd> enters the world' }),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', id: 'btn-enter', 'aria-keyshortcuts': 'Enter', 'data-tip': 'Start a run.\nKey: Enter', onclick: begin }, runsDone ? 'Enter the world again' : 'Enter the world'),
      h('button', { class: 'btn', type: 'button', onclick: () => selectTab('world') }, 'Read about the world')));
  // The start button gets the focus when the user is in the Play tab and no other element has it. Thus the keyboard starts at the main action.
  if (tab === 'play' && (document.activeElement === document.body || !document.activeElement)) $('btn-enter').focus({ preventScroll: true });
}
let starting = false;
async function begin() {
  if (starting) return;
  starting = true;
  const r = await post('/runs');
  starting = false;
  if (!r.ok) return toast(r.error || 'The run did not start.');
  if (r.run.world !== mounted) return location.reload(); // a new world became active
  run = r.run; change = null; phase = 'running';
  if (tele) tele.end();
  tele = telemetryFor(run.id);
  $('overlay').hidden = true;
  view.start(run);
  showReticle();
  strip();
}
async function endRun(summary) {
  reticle.hidden = true;
  phase = 'over';
  if (tele) { tele.end(); tele = null; }
  const o = $('overlay');
  o.className = 'overlay out'; o.replaceChildren(); o.hidden = false; // the light of the outside
  const r = await post(`/runs/${run.id}/end`, summary);
  if (r.ok) { run = r.run; change = r.change; runsDone++; } else toast(r.error || 'The server did not store the run.');
  setTimeout(() => showResult(summary.ending), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700);
}
function showResult(ending) {
  phase = 'over';
  const e = ending || { title: 'You left the room.', text: 'The run is complete. No player wins, and no player loses.' };
  changeBox = h('div', { class: 'amend' });
  const s = run.summary || {};
  // A world can give one more part for the result panel: its view has the function "result", which gives a node or null. The part goes above the text of the ending.
  // The shell gives it no data and reads nothing from it. Only a run that ended in this page has such a part: "ending" is null after a new load of the page.
  let part = null;
  try { part = ending && view && typeof view.result === 'function' ? view.result() : null; } catch (err) { console.error(err); }
  panel(
    h('p', { class: 'eyebrow' }, `Run ${run.number} · world ${run.world}`),
    h('h2', { id: 'result-title', tabindex: '-1' }, e.title),
    part instanceof Node ? h('div', { class: 'world-part' }, part) : null,
    h('p', {}, e.text, s.seconds ? ` The run took ${Math.round(s.seconds)} seconds. You walked ${Math.round(s.metres)} metres.` : ''),
    changeBox,
    h('div', { class: 'row end' },
      h('button', { class: 'btn', type: 'button', id: 'btn-again', 'data-tip': 'Start a new run.\nA change that is not in the queue then is lost: one run gives one change.\nKey: Enter, after your change is in the queue or you gave none.', onclick: begin }, 'Enter the world again')));
  $('overlay').classList.add('wide');
  drawChange();
  $('result-title').focus();
  strip();
}

/* ---------- The change procedure: one run gives one change ---------- */
let changes = [];
// The state of the autonomous improvement, from the server (the event "loop").
let loop = null;
async function loadChanges() { const r = await get('/changes'); if (r.ok) changes = r.changes; strip(); }
const inQueue = a => ['queued', 'implementing', 'failed'].includes(a.state);
const ownText = a => (a.user === me.user.username ? 'your change' : `the change of ${a.user}`);
// The strip above the view shows what happens with the queue now.
function strip() {
  const el = $('strip'), parts = [];
  if (boot && boot.system.stale) {
    parts.push(h('span', {}, 'The files of the server changed after its start. Restart the server to use them.'));
    if (boot.system.canRestart) parts.push(h('button', { class: 'btn', type: 'button', onclick: restartServer }, 'Restart the server'));
  }
  if (loop && loop.on) {
    parts.push(h('span', {}, loop.paused ? null : h('i', { class: 'spin' }), `Autonomous improvement: ${loopWords(loop)}`));
    parts.push(h('button', { class: 'btn', type: 'button', onclick: () => openLoop(false) }, 'Open'));
    if (isAdmin()) parts.push(h('button', { class: 'btn', type: 'button', 'data-tip': 'Write a note for the advisors and for Claude Code.\nIt goes into the next steps of the loop.', onclick: () => openLoop(true) }, 'Give feedback'));
  }
  const now = changes.find(a => a.state === 'implementing'), wait = changes.filter(a => a.state === 'queued'), bad = changes.filter(a => a.state === 'failed');
  if (now) {
    parts.push(h('span', {}, h('i', { class: 'spin' }), `Claude Code builds ${ownText(now)} now: "${short(now.text, 90)}"`));
    if (isAdmin()) parts.push(h('button', { class: 'btn', type: 'button', onclick: () => selectTab('chat') }, 'Watch in the chat'));
  }
  if (wait.length) parts.push(h('span', {}, `${wait.length} ${wait.length === 1 ? 'change waits' : 'changes wait'} in the queue.`));
  if (bad.length) parts.push(h('span', {}, `${bad.length} ${bad.length === 1 ? 'change' : 'changes'} failed.`));
  if (wait.length || bad.length) parts.push(h('button', { class: 'btn', type: 'button', onclick: () => selectTab('world') }, 'Open the queue'));
  // During a run, the strip stays away: it would change the size of the view.
  const show = parts.length && phase !== 'running';
  el.replaceChildren(...(show ? parts : []));
  el.hidden = !show;
}
const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
function drawChange() {
  drawChangeInto(changeBox, change);
  // Enter starts a new run from the result panel only when no change can get lost. The button says so to a screen reader.
  const again = $('btn-again');
  if (again) { if (change && change.state === 'draft') again.removeAttribute('aria-keyshortcuts'); else again.setAttribute('aria-keyshortcuts', 'Enter'); }
}
function drawChangeInto(box, a) {
  if (!box || !box.isConnected) return;
  const keep = box.querySelector('textarea');
  const draft = keep ? keep.value : '';
  const hadFocus = keep && document.activeElement === keep;
  // The block "Ask the advisors" keeps its fields through a redraw, as the text area does.
  const same = !!a && box.dataset.change === String(a.id);
  const oldGuide = box.querySelector('.ask-guide');
  const guideText = same && oldGuide ? oldGuide.value : '';
  const oldChecks = same ? Object.fromEntries([...box.querySelectorAll('.ask-agent')].map(c => [c.value, c.checked])) : {};
  const focusKey = box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  box.dataset.change = a ? String(a.id) : '';
  const say = (text, action) => toast(text, action);
  const send = async (path, body) => { const r = await post(`/changes/${a.id}/${path}`, body); if (!r.ok) say(r.error || 'The request failed.'); return r; };
  const kids = [];
  if (!a) kids.push(h('p', { class: 'note' }, 'This run has no change.'));
  else if (a.state === 'draft') {
    kids.push(h('h3', {}, 'Change the world'), h('p', {}, 'Propose one addition or one change. Claude Code builds it, and a later run has it.'));
    const ta = h('textarea', { id: 'change-text', maxlength: '6000', 'aria-label': 'Your change to the world', placeholder: 'For example: Put a wooden chest in the north-east corner. The key F opens it.' });
    ta.value = draft;
    kids.push(ta, h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', 'data-k': 'queue', onclick: () => { if (ta.value.trim().length < 8) { say('Write your change first.'); ta.focus(); return; } send('propose', { text: ta.value }); } }, 'Put this change in the queue'),
      h('button', { class: 'btn', type: 'button', 'data-k': 'waive', 'data-tip': 'This run gives no change.', onclick: () => send('waive') }, 'No change this time')));
    if (hadFocus) setTimeout(() => ta.focus());
    kids.push(askBlock(a, ta, send, say, guideText, oldChecks));
  } else {
    const quote = h('blockquote', {}, a.text, a.from ? h('small', {}, `Suggested by ${a.from.name}`) : null);
    if (a.state === 'queued') {
      kids.push(h('h3', {}, 'Your change is in the queue'), quote);
      if (a.lined) kids.push(h('p', { class: 'note' }, h('i', { class: 'spin' }), 'It waits for Claude Code. Claude Code builds one change at a time.'));
      else kids.push(h('p', { class: 'note' }, isAdmin() ? 'It waits for you. Claude Code starts when you tell it to.' : 'It waits for an administrator, who starts Claude Code.'));
      kids.push(h('div', { class: 'row' },
        isAdmin() && !a.lined ? h('button', { class: 'btn primary', type: 'button', onclick: () => send('implement') }, 'Build it now with Claude Code') : null,
        !a.lined ? h('button', { class: 'btn', type: 'button', onclick: () => send('waive') }, 'Remove it from the queue') : null));
    } else if (a.state === 'implementing') {
      kids.push(h('h3', {}, 'Claude Code builds your change'), quote, h('p', { class: 'note' }, h('i', { class: 'spin' }), 'This can take some minutes. You can enter the world again while you wait. The new world becomes active when its check passes.'));
      if (isAdmin()) kids.push(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => selectTab('chat') }, 'Watch in the chat')));
    } else if (a.state === 'done') {
      kids.push(h('h3', {}, 'Your change is in the world'), quote, h('p', {}, h('b', {}, a.result && a.result.gate ? `World ${a.result.world} is active. The next run uses it.` : 'Done.'), a.result && a.result.summary ? ` ${a.result.summary}` : ''));
      if (a.result && a.result.world !== mounted) kids.push(h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => location.reload() }, 'Load the new world')));
    } else if (a.state === 'failed') {
      kids.push(h('h3', {}, 'The build failed'), quote, h('p', { class: 'note' }, a.notes[a.notes.length - 1] || 'Claude Code did not finish.'));
      kids.push(h('div', { class: 'row' },
        isAdmin() && !a.lined ? h('button', { class: 'btn primary', type: 'button', onclick: () => send('implement') }, 'Try again') : null,
        isAdmin() && !a.lined ? h('button', { class: 'btn', type: 'button', 'data-tip': 'Use this when the change was made by another way, for example in a Claude Code session.', onclick: () => send('resolve') }, 'Mark as done') : null,
        !a.lined ? h('button', { class: 'btn', type: 'button', onclick: () => send('waive') }, 'Remove it') : null));
    } else kids.push(h('p', { class: 'note' }, 'This run gave no change. The world stays as it is.'));
  }
  box.replaceChildren(...kids);
  if (focusKey) { const el = box.querySelector(`[data-k="${focusKey}"]`); if (el) el.focus(); }
}
// The block "Ask the advisors": the user asks agents for suggestions and can use one as the change.
// A suggestion is an idea only. The selected text goes to the server as the proposal of the user.
function askBlock(a, ta, send, say, guideText, oldChecks) {
  const title = h('h3', { id: `ask-title-${a.id}` }, 'Ask the advisors');
  if (!a.askable.length) return h('div', { class: 'ask', role: 'group' }, title, h('p', { class: 'note' }, 'No advisor is on. Set this in Settings, section Advisors.'));
  const busy = !!a.asking, round = a.suggestions;
  const checks = a.askable.map(o => {
    const c = h('input', { type: 'checkbox', class: 'ask-agent', value: o.id, 'data-k': `ask-${o.id}` });
    c.checked = o.id in oldChecks ? oldChecks[o.id] : true;
    return h('label', { class: 'check' }, c, o.name);
  });
  const guide = h('input', { type: 'text', class: 'ask-guide', maxlength: '600', placeholder: 'What do you want from the next change? (optional)', 'aria-label': 'What do you want from the next change? (optional)', 'data-tip': 'The advisors read this text with your question.\nYou can leave it empty.', 'data-k': 'ask-guide' });
  guide.value = guideText;
  const ask = () => {
    if (busy) return say('The advisors work on their suggestions. Wait for them.');
    const ids = checks.map(l => l.firstChild).filter(c => c.checked).map(c => c.value);
    if (!ids.length) { say('Select one advisor or more.'); checks[0].firstChild.focus(); return; }
    send('suggest', { agents: ids, guide: guide.value });
  };
  guide.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ask(); } });
  const go = h('button', { class: 'btn', type: 'button', 'data-k': 'ask-go', 'aria-disabled': busy ? 'true' : null, 'data-tip': 'Each checked advisor gives one suggestion.\nYou decide if you use one. A new round replaces the old suggestions.', onclick: ask }, round && !busy ? 'Ask again' : 'Ask for suggestions');
  const edit = it => {
    const old = ta.value;
    ta.value = it.text; ta.focus();
    if (old.trim() && old !== it.text) say('The suggestion replaced your text.', { label: 'Undo', run: () => { ta.value = old; ta.focus(); } });
  };
  // Each suggestion shows when it arrives. A line with a spinner shows for each advisor that still writes.
  const list = [...(round ? round.items.map((it, i) => (it.error
      ? h('p', { class: 'note' }, h('b', {}, it.name), ` gave no suggestion: ${it.error}`)
      : h('div', { class: 'sug' },
        h('div', { class: 'sug-head' }, h('b', {}, it.name), it.kind ? h('span', { class: 'sug-kind' }, it.kind) : null),
        h('p', {}, it.text),
        it.reason ? h('small', {}, `Reason: ${it.reason}`) : null,
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', type: 'button', 'data-k': `sug-use-${i}`, 'aria-label': `Use the suggestion of ${it.name}`, 'data-tip': 'This text goes into the queue as your change.', onclick: () => send('use', { index: i }) }, 'Use this suggestion'),
          h('button', { class: 'btn', type: 'button', 'data-k': `sug-edit-${i}`, 'aria-label': `Edit the suggestion of ${it.name} first`, 'data-tip': 'Copies this text into the text field above.\nYou can change it, and then you put it in the queue.', onclick: () => edit(it) }, 'Edit first'))))) : []),
    ...(busy ? a.asking.agents.map(w => h('p', { class: 'note' }, h('i', { class: 'spin' }), `${w.name} writes a suggestion…`)) : [])];
  return h('div', { class: 'ask', role: 'group', 'aria-labelledby': title.id },
    title,
    h('div', { class: 'row ask-who' }, checks),
    h('div', { class: 'row ask-go' }, guide, go),
    list.length ? h('div', { class: 'ask-list', role: 'status' }, round && !busy && round.guide ? h('p', { class: 'note' }, `Your guiding text: ${round.guide}`) : null, list) : null);
}

/* ---------- The server version, and a restart of the server from the browser ---------- */
const verText = S => `server ${S.server}${S.build ? ` · build ${S.build}` : ''}`;
// The notice in the top bar. When the server needs a restart, an administrator gets a button there: one click, then a question, then the restart.
function showVersion() {
  const el = $('ver'), S = boot.system;
  const can = S.stale && S.canRestart && isAdmin();
  el.replaceChildren(verText(S), S.stale ? ' · ' : '', !S.stale ? '' : can
    ? h('button', { class: 'ver-restart', type: 'button', 'data-tip': 'The files of the server changed after its start. The server runs the old code.\nClick to restart the server. A question comes first.', onclick: confirmRestart }, 'Restart needed')
    : 'restart needed');
  el.classList.toggle('stale', !!S.stale);
}
// The question before a restart from the top bar.
function confirmRestart() {
  if (restarting || document.querySelector('dialog.restart-ask')) return;
  const close = () => { dlg.close(); dlg.remove(); };
  const dlg = h('dialog', { class: 'amend-dialog restart-ask', 'aria-label': 'Restart the server?' },
    h('h2', {}, 'Restart the server?'),
    h('p', {}, 'The files of the server changed after its start. The server stops and starts again with the files that are on the disk now.'),
    h('p', { class: 'muted' }, 'The restart takes some seconds. Each browser stays signed in. A run that is in progress in a browser stops.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); restartServer(); } }, 'Restart the server'),
      h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel')));
  dlg.addEventListener('cancel', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  dlg.querySelector('.btn:not(.primary)').focus();
}
// The server tells an administrator when its files become newer than its process.
function setStale(d) {
  if (typeof d.stale !== 'boolean' || restarting) return;
  boot.system.stale = d.stale; boot.system.canRestart = !!d.canRestart;
  showVersion(); strip(); fitTop();
}
// After a restart, the page loads again. This note then tells the user which version runs.
const BACK = 'a3d-restart';
function backNote() {
  let d = null;
  try { d = JSON.parse(sessionStorage.getItem(BACK) || 'null'); sessionStorage.removeItem(BACK); } catch { /* no storage */ }
  if (!d) return;
  const now = verText(boot.system), same = now === d.before;
  toast(same ? `The server restarted. It runs the same version as before: ${now}.` : `The server restarted. It runs the new version now: ${now}. Before: ${d.before}.`);
}
let restarting = false;
async function restartServer() {
  if (restarting) return;
  const before = boot.system;
  const r = await post('/admin/restart');
  if (!r.ok) return toast(r.error || 'The server did not accept the restart.');
  restarting = true;
  const text = h('p', {}, 'The page continues by itself when the server is back.');
  const cover = h('div', { class: 'restart-cover', role: 'alertdialog', 'aria-label': 'The server restarts' }, h('div', {}, h('h2', {}, h('i', { class: 'spin' }), ' The server restarts…'), text));
  document.body.append(cover);
  const t0 = Date.now();
  for (;;) {
    await new Promise(ok => setTimeout(ok, 500));
    let m = null;
    try { const res = await fetch(API + '/meta', { cache: 'no-store' }); if (res.ok) m = await res.json(); } catch { /* the server is down for a moment */ }
    if (m && m.startedAt && m.startedAt !== before.startedAt) {
      try { sessionStorage.setItem(BACK, JSON.stringify({ before: verText(before) })); } catch { /* no storage */ }
      return location.reload(); // the new server can have a new shell
    }
    if (Date.now() - t0 > 30000) text.textContent = 'The server is not back after 30 seconds. Look at the terminal of the server. This page continues to try.';
  }
}

/* ---------- The world selector in the top bar ---------- */
// Each user sees the active world. An administrator can activate an installed world here, as in Settings, section "Worlds".
// When the active world is not the newest world, a second button goes to the newest world with one click.
// Activates a world. The server runs the gate first, so the request can take some seconds. Settings and the top bar use this function.
async function activateWorld(n) {
  const r = await post(`/admin/worlds/${n}/activate`);
  return { ok: r.ok, text: r.ok ? `World ${n} is active.` : `${r.error || 'The request failed.'} ${r.gate && r.gate.error ? r.gate.error : ''}`.trim() };
}
// A control gets its tooltip in "title". Its accessible name is the visible label and then the same text, so a screen reader gets the tooltip too.
const spoken = t => t.split('\n').map(l => (/[.!?:…]$/.test(l) ? l : l + '.')).join(' ');
function tipped(el, label, tip) { el.title = tip; el.removeAttribute('data-tip'); el.setAttribute('aria-label', `${label}. ${spoken(tip)}`); return el; }
const allWorlds = () => (boot.worlds && boot.worlds.length ? boot.worlds : [boot.active]);
const newestWorld = () => allWorlds().reduce((a, w) => (w.world > a.world ? w : a));
const worldInfo = n => allWorlds().find(w => w.world === n) || { world: n, version: '?', title: '', change: '' };
const wsel = {
  root: $('wsel'),
  text: h('span', { class: 'wsel-text', tabindex: '0' }),
  label: h('span', { class: 'wsel-label', 'aria-hidden': 'true' }),
  btn: h('button', { class: 'btn wsel-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'wsel-pop' }),
  quick: h('button', { class: 'btn primary wsel-quick', type: 'button' }),
  msg: h('p', { class: 'wsel-msg', role: 'status', 'aria-live': 'polite' }),
  body: h('div', { class: 'wsel-body' }),
  pop: null, busy: false,
};
wsel.pop = h('div', { class: 'wsel-pop', id: 'wsel-pop', hidden: true }, wsel.msg, wsel.body);
wsel.btn.append(h('span', { class: 'wsel-btn-label' }), h('span', { class: 'wsel-caret', 'aria-hidden': 'true' }, '▾'));
// The visible text of the active world: "World 6 · Exits that ask first". A narrow window cuts the title with an ellipsis.
const worldLine = w => [h('span', { class: 'wsel-n' }, `World ${w.world}`), w.title ? h('span', { class: 'wsel-title' }, ` · ${w.title}`) : null];
function drawWorldBar() {
  if (!boot || !me) return;
  const R = wsel.root, a = worldInfo(boot.active.world), top = newestWorld(), admin = isAdmin();
  const behind = mounted && mounted !== a.world ? `\nThis page still shows world ${mounted}. Load the page again to enter world ${a.world}.` : '';
  if (!admin) {
    // A user who is not an administrator sees the text only. The tooltip tells what the world brought.
    const tip = `The active world: ${a.world}, version ${a.version}${a.title ? `, "${a.title}"` : ''}.\n${a.change || a.title}\nAn administrator can change the active world.${behind}`;
    wsel.text.title = tip; wsel.text.removeAttribute('data-tip');
    wsel.text.replaceChildren(h('span', { class: 'wsel-label', 'aria-hidden': 'true' }, worldLine(a)), h('span', { class: 'sr' }, spoken(tip)));
    if (wsel.text.parentElement !== R) R.replaceChildren(wsel.text);
    return;
  }
  if (wsel.btn.parentElement !== R) R.replaceChildren(wsel.btn, wsel.quick, wsel.pop);
  wsel.btn.firstChild.replaceChildren(...worldLine(a));
  tipped(wsel.btn, `World ${a.world}${a.title ? `, "${a.title}"` : ''}`,
    `Change the active world\nWorld ${a.world}, version ${a.version}, is active.\nOpen the list of the installed worlds. A choice activates that world after its check passes.${behind}`);
  const late = top.world !== a.world;
  if (!late && document.activeElement === wsel.quick) wsel.btn.focus();
  wsel.quick.hidden = !late;
  if (late) {
    wsel.quick.textContent = `Go to world ${top.world}`;
    tipped(wsel.quick, `Go to world ${top.world}`,
      `Go to world ${top.world} (${top.version}), "${top.title}"\n${top.change || top.title}\nWorld ${a.world} is active now. World ${top.world} is the newest world. One click activates it after its check passes.`);
  }
  wsel.btn.disabled = wsel.quick.disabled = wsel.busy;
  if (!wsel.pop.hidden && wsel.body.dataset.mode === 'list') drawWorldList();
}
// The newest list of worlds and the active world. The bar follows the server: the event "world", a new connection, and a return to the page.
async function refreshWorlds() {
  const r = await get('/bootstrap');
  if (!r.ok || !boot) return;
  boot.worlds = r.worlds; boot.active = r.active;
  drawWorldBar();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && me && boot) refreshWorlds(); });
function placePop() {
  const p = wsel.pop;
  p.style.left = '0px';
  const over = p.getBoundingClientRect().right - (innerWidth - 8);
  if (over > 0) p.style.left = `${-over}px`;
}
function openPop(mode) {
  wsel.body.dataset.mode = mode;
  wsel.pop.hidden = false;
  wsel.btn.setAttribute('aria-expanded', String(mode === 'list'));
  placePop();
}
function closePop(focus) {
  if (wsel.busy) return;
  wsel.pop.hidden = true; wsel.msg.textContent = ''; wsel.msg.className = 'wsel-msg'; wsel.body.replaceChildren(); wsel.body.dataset.mode = '';
  wsel.btn.setAttribute('aria-expanded', 'false');
  if (focus) wsel.btn.focus();
}
function drawWorldList() {
  const act = boot.active.world, top = newestWorld().world;
  const keep = wsel.body.contains(document.activeElement) ? document.activeElement.dataset.world : null;
  wsel.body.replaceChildren(
    h('p', { class: 'wsel-head' }, 'Installed worlds'),
    h('ul', { class: 'wsel-list' }, allWorlds().slice().reverse().map(w => {
      const on = w.world === act;
      const b = h('button', { class: 'wsel-item', type: 'button', 'data-world': String(w.world), 'aria-current': on ? 'true' : null, 'aria-disabled': on ? 'true' : null,
        onclick: () => { if (!on) goWorld(w.world); } },
        h('span', { class: 'wsel-n' }, `World ${w.world}`), h('span', { class: 'wsel-v' }, w.version), h('span', { class: 'wsel-t' }, w.title),
        on ? h('span', { class: 'tag ok' }, 'active') : null, w.world === top ? h('span', { class: 'tag' }, 'newest') : null);
      tipped(b, `World ${w.world}, version ${w.version}, "${w.title}"${on ? ', active' : ''}${w.world === top ? ', newest' : ''}`,
        `${w.change || w.title}\n${on ? 'This world is active.' : 'Activate this world. The server checks it first.'}`);
      return h('li', {}, b);
    })));
  const items = [...wsel.body.querySelectorAll('.wsel-item')];
  (items.find(b => b.dataset.world === keep) || (keep === null ? null : items[0]))?.focus();
}
async function openWorldList() {
  if (!wsel.pop.hidden && wsel.body.dataset.mode === 'list') return closePop(true);
  wsel.msg.textContent = ''; wsel.msg.className = 'wsel-msg';
  openPop('list');
  drawWorldList();
  await refreshWorlds(); // a world from a terminal session can be new since the page loaded
  if (wsel.pop.hidden) return;
  const items = [...wsel.body.querySelectorAll('.wsel-item')];
  (items.find(b => b.getAttribute('aria-current') !== 'true') || items[0])?.focus();
}
// During a run in this page, the page asks first: the page loads the new world, and the run stops.
function goWorld(n, sure) {
  if (wsel.busy) return;
  if (phase === 'running' && !sure) {
    const back = !wsel.pop.hidden && wsel.body.dataset.mode === 'list'; // "Cancel" goes back to the list when the list was open
    openPop('ask');
    wsel.msg.textContent = '';
    const yes = h('button', { class: 'btn primary', type: 'button', onclick: () => goWorld(n, true) }, `Stop the run and go to world ${n}`);
    wsel.body.replaceChildren(h('p', {}, `A run is in progress in this page. The run stops, and the page loads world ${n}.`),
      h('div', { class: 'row' }, yes, h('button', { class: 'btn', type: 'button', onclick: () => (back ? openWorldList() : closePop(true)) }, 'Cancel')));
    yes.focus();
    return;
  }
  activateFromBar(n);
}
async function activateFromBar(n) {
  const from = document.activeElement;
  wsel.busy = true;
  openPop('busy');
  wsel.body.replaceChildren();
  wsel.msg.className = 'wsel-msg';
  wsel.msg.replaceChildren(h('i', { class: 'spin' }), `The check runs for world ${n}…`);
  drawWorldBar();
  const r = await activateWorld(n);
  wsel.busy = false;
  if (r.ok && phase === 'running') return location.reload(); // the user agreed that the run stops
  wsel.msg.className = 'wsel-msg ' + (r.ok ? 'ok' : 'bad');
  wsel.msg.textContent = r.text;
  if (r.ok) await refreshWorlds(); else drawWorldBar();
  // The focus goes back to the control that started the change. A control that is gone gives the focus to the selector.
  (from === wsel.quick && !wsel.quick.hidden ? wsel.quick : wsel.btn).focus();
}
wsel.btn.addEventListener('click', () => openWorldList());
wsel.quick.addEventListener('click', () => goWorld(newestWorld().world));
wsel.root.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !wsel.pop.hidden) { e.preventDefault(); e.stopPropagation(); closePop(true); return; }
  const items = [...wsel.body.querySelectorAll('.wsel-item')], i = items.indexOf(document.activeElement);
  if (wsel.pop.hidden || !items.length) return;
  if (e.key === 'ArrowDown' && document.activeElement === wsel.btn) items[0].focus();
  else if (i < 0) return;
  else if (e.key === 'ArrowDown') items[(i + 1) % items.length].focus();
  else if (e.key === 'ArrowUp') items[(i + items.length - 1) % items.length].focus();
  else if (e.key === 'Home') items[0].focus();
  else if (e.key === 'End') items[items.length - 1].focus();
  else return;
  e.preventDefault();
});
// A click or the focus outside the selector closes the list. A running check keeps its message open.
document.addEventListener('pointerdown', e => { if (!wsel.pop.hidden && !wsel.root.contains(e.target)) closePop(false); });
wsel.root.addEventListener('focusout', e => { if (!wsel.pop.hidden && e.relatedTarget && !wsel.root.contains(e.relatedTarget)) closePop(false); });

/* ---------- Events from the server ---------- */
let es = null;
function connect() {
  if (es) es.close();
  es = new EventSource(API + '/events');
  const on = (type, fn) => es.addEventListener(type, e => fn(JSON.parse(e.data)));
  on('hello', d => {
    if (restarting) return;
    refreshWorlds();
    if (d.api !== boot.system.api || d.server !== boot.system.server || (d.build || '') !== (boot.system.build || '')) return toast('The server changed. Load the page again.', { label: 'Reload', run: () => location.reload() });
    setStale(d);
    loadChanges();
  });
  on('system', setStale);
  on('change', a => {
    const i = changes.findIndex(x => x.id === a.id);
    const before = i >= 0 ? changes[i].state : null;
    if (i >= 0) changes[i] = a; else changes.unshift(a);
    if (change && a.id === change.id) { change = a; drawChange(); }
    strip();
    if (before && before !== a.state && a.state !== 'draft') {
      const words = { queued: 'is in the queue.', implementing: 'is with Claude Code now.', done: a.result && a.result.gate ? `is done. World ${a.result.world} is active.` : 'is done.', failed: 'failed.', waived: 'left the queue.' }[a.state];
      const who = a.user === me.user.username ? 'Your change' : `The change of ${a.user}`;
      if (words && (a.user === me.user.username || a.state === 'done' || isAdmin()) && !(a.state === 'waived' && before === 'draft')) toast(`${who} ${words}`, { label: 'Details', run: () => selectTab('world') });
    }
    if (tab === 'world') loadWorld();
  });
  on('notice', d => toast(d.text));
  on('brief', b => { if (briefFill) briefFill(b); });
  on('loop', s => { loop = s; loopFill(); strip(); });
  on('prefs', p => { me.user.prefs = p; if (view) view.prefs(p); showReticle(); });
  on('world', d => {
    const newer = d.active !== mounted || d.reload;
    boot.active = { ...boot.active, world: d.active };
    refreshWorlds(); // the top bar of each open page follows the active world
    if (!newer) return;
    // The start panel shows nothing that the user can lose, so the page loads the new world at once.
    if (phase === 'idle' && tab === 'play') return location.reload();
    toast(d.reload ? 'The files of the game changed. Load the page again to use them.' : `World ${d.active} is active. Load the page again to enter it.`, { label: 'Reload', run: () => location.reload() });
  });
  on('chat.message', m => { chatAdd(m); if (tab !== 'chat' && m.role === 'agent') { $('chat-badge').hidden = false; toast('Claude Code answered in the chat.', { label: 'Open', run: () => selectTab('chat') }); } });
  on('chat.delta', d => chatLive(d.text));
  on('chat.tool', d => chatTool(d.note));
  on('chat.status', chatStatus);
  es.onerror = async () => { if (es.readyState === EventSource.CLOSED) { const r = await get('/me'); if (r.ok) setTimeout(connect, 2000); } };
}

/* ---------- World tab: the design record ---------- */
let worldBusy = false;
const stateTag = s => h('span', { class: 'tag ' + (s === 'done' ? 'ok' : s === 'failed' || s === 'waived' ? 'bad' : 'wait') }, s);
async function loadWorld() {
  if (worldBusy) return; worldBusy = true;
  const r = await get('/world');
  worldBusy = false;
  if (!r.ok) return;
  changes = r.changes;
  const N = r.notes, host = $('p-world');
  const list = items => h('ol', { class: 'rules' }, (items || []).map(x => h('li', {}, h('b', {}, x.id), h('span', { html: x.html }))));
  const act = async (a, path, btn) => { btn.disabled = true; const x = await post(`/changes/${a.id}/${path}`); if (!x.ok) { toast(x.error || 'The request failed.'); btn.disabled = false; } };
  const queue = r.changes.filter(inQueue).reverse(), past = r.changes.filter(a => a.state === 'done' || (a.state === 'waived' && a.text));
  const mineOrAdmin = a => a.user === me.user.username || isAdmin();
  const actions = a => h('td', { class: 'key-act' },
    a.lined && a.state !== 'implementing' ? h('span', { class: 'muted' }, 'in the line') : null,
    isAdmin() && !a.lined && a.state !== 'implementing' ? h('button', { class: 'btn', type: 'button', 'data-tip': 'Claude Code builds this change now.\nIt makes a new world, and the check must pass.', onclick: e => act(a, 'implement', e.target) }, a.state === 'failed' ? 'Try again' : 'Build') : null, ' ',
    isAdmin() && !a.lined && a.state !== 'implementing' ? h('button', { class: 'btn', type: 'button', 'data-tip': 'Use this when the change was made by another way, for example in a Claude Code session.', onclick: e => act(a, 'resolve', e.target) }, 'Mark as done') : null, ' ',
    mineOrAdmin(a) && !a.lined && a.state !== 'implementing' ? h('button', { class: 'btn', type: 'button', 'data-tip': 'Take this change out of the queue. The world does not get it.', onclick: e => act(a, 'waive', e.target) }, 'Remove') : null,
    a.state === 'implementing' && isAdmin() ? h('button', { class: 'btn', type: 'button', onclick: () => selectTab('chat') }, 'Watch in the chat') : null);
  if (!host.firstChild) host.append(h('div', { class: 'doc loop-doc' }, loopSheet()), h('div', { class: 'doc' }));
  loopFill();
  host.lastChild.replaceChildren(
    h('article', { class: 'sheet' },
      h('h2', {}, 'The world now'),
      h('p', { class: 'sub' }, `World ${N.world}, version ${N.version}: ${N.title}. Each run can change this page.${mounted && mounted !== N.world ? ` This page still shows world ${mounted}. Load the page again.` : ''}`),
      h('p', {}, N.summary),
      list(N.features)),
    h('article', { class: 'sheet' },
      h('h2', {}, 'Defaults and controls'),
      h('p', { class: 'sub' }, N.note || 'The defaults fill gaps in the description of the world. A change can replace them.'),
      list(N.defaults),
      h('h3', {}, 'Controls'),
      h('dl', { class: 'controls' }, (N.controls || []).flatMap(c => [h('dt', { html: c.term }), h('dd', { html: c.html })]))),
    h('article', { class: 'sheet wide' },
      h('h2', {}, 'Change queue'),
      h('p', { class: 'sub' }, `Claude Code builds one change at a time. ${r.options.autoImplement ? 'It starts when an administrator puts a change in the queue.' : 'An administrator starts each build.'} A new world becomes active only when its check passes.`),
      queue.length ? h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, ['No.', 'Player', 'State', 'Change', ''].map(x => h('th', {}, x))),
        queue.map(a => h('tr', {}, h('td', {}, String(a.id)), h('td', {}, a.user), h('td', {}, stateTag(a.state)),
          h('td', {}, a.text, a.from ? h('div', { class: 'muted' }, `Suggested by ${a.from.name}`) : null, a.state === 'failed' && a.notes.length ? h('div', { class: 'muted' }, a.notes[a.notes.length - 1]) : null), actions(a)))))
        : h('p', { class: 'muted' }, 'The queue is empty. End a run to propose a change.')),
    h('article', { class: 'sheet wide' },
      h('h2', {}, 'Changes on this server'),
      h('p', { class: 'sub' }, 'Each change that went through the queue, newest first.'),
      past.length ? h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, ['No.', 'Player', 'Run', 'State', 'Change', 'World'].map(x => h('th', {}, x))),
        past.map(a => h('tr', {}, h('td', {}, String(a.id)), h('td', {}, a.user), h('td', {}, String(a.number)), h('td', {}, stateTag(a.state === 'waived' ? 'removed' : a.state)),
          h('td', {}, a.text, a.from ? h('div', { class: 'muted' }, `Suggested by ${a.from.name}`) : null, a.result && a.result.summary ? h('div', { class: 'muted' }, a.result.summary) : null),
          h('td', {}, a.result ? String(a.result.world) : '')))))
        : h('p', { class: 'muted' }, 'No change is in the world yet.'),
      h('h3', {}, 'Installed worlds'),
      h('p', {}, r.worlds.map(x => `${x.world} (version ${x.version}, "${x.title}")${x.world === r.active.world ? ', active' : ''}`).join('; ') + '.')),
    h('article', { class: 'sheet wide' }, h('h2', {}, 'Evolution record'), h('div', { html: markdown(r.evolution.replace(/^# .*\n/, '')) })));
  strip();
}

/* ---------- The autonomous improvement (World tab) ---------- */
// The panel is made one time. The event "loop" changes its texts in place, so the focus and a text that the user writes stay.
const LOOP_STEPS = [['ideas', 'Ideas', 'Each advisor gives one idea. No advisor sees the idea of another one.'], ['review', 'Review', 'The advisors rank the ideas. The ideas have no names and a random order.'], ['build', 'Build', 'Claude Code builds the idea with the best rank. The check must pass.']];
function loopWords(s) {
  const c = s.current;
  if (!s.on) return s.reason || 'The loop is off.';
  if (s.paused) return `Paused. ${s.reason || ''}`.trim();
  if (!c) return s.made ? 'The next cycle starts soon.' : 'The first cycle starts.';
  if (c.state === 'ideas') return `Cycle ${c.id}: the advisors write their ideas.`;
  if (c.state === 'review') return `Cycle ${c.id}: the advisors rank ${c.ideas.length} ideas.`;
  return `Cycle ${c.id}: Claude Code builds idea ${c.winner}.`;
}
let loopEl = null, loopDrawn = '';
const loopOpen = new Set();
function loopSheet() {
  if (loopEl) return loopEl.sheet;
  const say = (ok, text) => { E.msg.className = 'form-msg' + (ok ? ' ok' : ''); E.msg.textContent = text; };
  const act = async (path, body, done) => { const r = await post(`/admin/loop/${path}`, body); if (r.ok) { loop = r.loop; loopFill(); strip(); } say(r.ok, r.ok ? done : r.error || 'The request failed.'); return r.ok; };
  const off = b => b.getAttribute('aria-disabled') === 'true';
  const E = {
    line: h('p', { class: 'loop-line', role: 'status' }),
    steps: h('ol', { class: 'loop-steps', 'aria-label': 'The steps of a cycle' }, LOOP_STEPS.map(([id, name, tip]) => h('li', { 'data-step': id, 'data-tip': tip }, name))),
    limit: h('select', { 'data-tip': 'The number of cycles that the loop makes after a start.\nOne cycle makes one new world.' }, [['1', '1 cycle'], ['3', '3 cycles'], ['5', '5 cycles'], ['10', '10 cycles'], ['0', 'No limit']].map(([v, t]) => h('option', { value: v }, t))),
    main: h('button', { class: 'btn primary', type: 'button', onclick: () => {
      if (!loop.on) return act('start', { limit: +E.limit.value }, 'The loop runs.');
      return loop.paused ? act('resume', {}, 'The loop goes on.') : act('pause', {}, 'The loop stops after the step that runs now.');
    } }),
    stop: h('button', { class: 'btn', type: 'button', 'data-tip': 'Turn the loop off. A build that runs goes to its end.\nThe ideas of a cycle that stops stay in the record.', onclick: () => (off(E.stop) ? say(false, 'The loop is off.') : act('stop', {}, 'The loop is off.')) }, 'Stop'),
    talk: h('button', { class: 'btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'loop-form', 'data-tip': 'Write a note for the advisors and for Claude Code.\nIt goes into the next steps of the loop.', onclick: () => loopForm(E.form.hidden) }, 'Give feedback'),
    text: h('textarea', { id: 'loop-text', rows: '3', maxlength: '2000', placeholder: 'For example: "No new danger for some steps. Make the rooms that exist more interesting."' }),
    keep: h('input', { type: 'checkbox' }),
    msg: h('p', { class: 'form-msg', role: 'status' }),
    notes: h('div', {}), cycles: h('div', {}), pool: h('div', {}),
  };
  E.form = h('form', { id: 'loop-form', class: 'loop-form', hidden: true, onsubmit: async e => {
    e.preventDefault();
    if (await act('feedback', { text: E.text.value, keep: E.keep.checked }, 'The note is in force. The next step of the loop reads it.')) { E.text.value = ''; E.keep.checked = false; }
  } },
    h('label', { class: 'field' }, 'Your feedback to the loop', E.text),
    h('label', { class: 'check', 'data-tip': 'Off: the note is for the cycle that runs and for the next cycle.\nOn: the note is for each cycle, until you remove it.' }, E.keep, 'Keep this note for each cycle'),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'submit' }, 'Send the feedback'), h('button', { class: 'btn', type: 'button', onclick: () => { loopForm(false); E.talk.focus(); } }, 'Close')));
  E.text.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); E.form.requestSubmit(); } });
  E.act = act;
  E.sheet = h('article', { class: 'sheet wide', id: 'loop-sheet', 'aria-labelledby': 'loop-title' },
    h('h2', { id: 'loop-title' }, 'Autonomous improvement'),
    h('p', { class: 'sub' }, 'The game makes itself larger and better with no person in the loop. In each cycle, each advisor gives one idea, the advisors rank the ideas with no names on them, and Claude Code builds the idea with the best rank. Then the next cycle starts.'),
    E.line, E.steps,
    isAdmin() ? h('div', { class: 'row' }, E.main, h('label', { class: 'sr', for: 'loop-limit' }, 'Number of cycles'), E.limit, E.stop, E.talk) : null,
    isAdmin() ? E.form : null, isAdmin() ? E.msg : null,
    E.notes, E.cycles, E.pool);
  E.limit.id = 'loop-limit'; E.limit.value = '3';
  loopEl = E;
  return E.sheet;
}
function loopForm(open) {
  const E = loopEl;
  E.form.hidden = !open; E.talk.setAttribute('aria-expanded', String(open));
  if (open) E.text.focus();
}
// From the strip: show the panel, and for feedback open the form with the focus in its text field.
function openLoop(talk) {
  selectTab('world');
  const go = () => { if (!loopEl || !loopEl.sheet.isConnected) return setTimeout(go, 60); loopEl.sheet.scrollIntoView({ block: 'start' }); if (talk && isAdmin()) loopForm(true); else loopEl.sheet.querySelector('button, summary')?.focus(); };
  go();
}
function loopCycle(c) {
  const win = c.ideas.find(i => i.label === c.winner);
  const points = l => ((c.tally || []).find(t => t.label === l) || {}).points;
  const head = c.state === 'done' ? `built the idea of ${win ? win.name : '?'}. ${c.result ? c.result.summary : ''}` : c.state === 'failed' ? c.notes[c.notes.length - 1] || 'failed.' : c.state === 'stopped' ? 'stopped before the build.' : { ideas: 'the advisors write their ideas.', review: 'the advisors rank the ideas.', build: `Claude Code builds idea ${c.winner}.` }[c.state];
  const d = h('details', { class: 'loop-cycle', 'data-id': String(c.id) },
    h('summary', {}, h('b', {}, `Cycle ${c.id}`), ' ', stateTag(c.state), ` ${short(head, 160)}`),
    c.ideas.length ? h('ol', { class: 'loop-ideas' }, c.ideas.map(i => h('li', { class: i.label === c.winner ? 'won' : '' },
      h('div', { class: 'loop-idea-head' }, h('b', {}, `Idea ${i.label}`), i.kind ? h('span', { class: 'muted' }, ` ${i.kind}`) : null, i.name ? h('span', { class: 'muted' }, ` · from ${i.name}`) : h('span', { class: 'muted' }, ' · the author shows after the review'),
        points(i.label) !== undefined ? h('span', { class: 'muted' }, ` · ${points(i.label)} ${points(i.label) === 1 ? 'point' : 'points'}`) : null, i.label === c.winner ? h('span', { class: 'tag ok' }, c.tie ? 'best rank, by a draw' : 'best rank') : null),
      h('p', {}, i.text),
      i.reason ? h('p', { class: 'muted' }, `Reason of the author: ${i.reason}`) : null,
      c.reviews.filter(r => r.comments && r.comments[i.label]).length ? h('ul', { class: 'loop-said' }, c.reviews.filter(r => r.comments && r.comments[i.label]).map(r => h('li', {}, h('b', {}, `${r.name}, place ${r.ranking.indexOf(i.label) + 1}: `), r.comments[i.label]))) : null))) : h('p', { class: 'muted' }, 'No idea is here yet.'),
    c.reviews.length ? h('p', { class: 'muted' }, 'The rankings: ' + c.reviews.map(r => `${r.name}: ${r.ranking.length ? r.ranking.join(', ') : `no ranking (${r.error})`}`).join('; ') + '.') : null,
    c.reviews.filter(r => r.reason).map(r => h('p', { class: 'muted' }, `${r.name} about the first place: ${r.reason}`)),
    c.silent.length ? h('p', { class: 'muted' }, `No idea from: ${c.silent.join(' ')}`) : null,
    c.feedback.length ? h('p', { class: 'muted' }, `Feedback in this cycle: ${c.feedback.map(t => `"${t}"`).join(' ')}`) : null,
    c.notes.map(n => h('p', { class: 'muted' }, n)));
  d.open = loopOpen.has(c.id);
  d.addEventListener('toggle', () => { if (d.open) loopOpen.add(c.id); else loopOpen.delete(c.id); });
  return d;
}
function loopFill() {
  if (!loopEl || !loop) return;
  const E = loopEl, s = loop, c = s.current;
  E.line.replaceChildren(h('span', { class: 'tag ' + (!s.on ? '' : s.paused ? 'wait' : 'ok') }, !s.on ? 'off' : s.paused ? 'paused' : 'runs'), ` ${loopWords(s)}`,
    s.on ? ` ${s.made} ${s.made === 1 ? 'cycle' : 'cycles'} made${s.limit ? ` of ${s.limit}` : ''}, started by ${s.by}.` : '', ` Advisors: ${s.advisors.join(', ') || 'none'}.`);
  for (const li of E.steps.children) {
    const at = c && c.state === li.dataset.step;
    li.className = at ? (s.paused || !s.on ? 'at' : 'at live') : '';
    if (at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  }
  E.main.textContent = !s.on ? 'Start the loop' : s.paused ? 'Resume' : 'Pause';
  E.main.setAttribute('data-tip', !s.on ? 'The advisors start with their ideas now.\nNo person must do a thing until you pause or stop the loop.' : s.paused ? 'The loop goes on at the step where it stopped.' : 'The loop stops after the step that runs now.\nA step that runs goes to its end.');
  E.limit.disabled = s.on;
  if (s.on && s.limit !== undefined) E.limit.value = String([1, 3, 5, 10].includes(s.limit) ? s.limit : 0);
  E.stop.setAttribute('aria-disabled', String(!s.on));
  // The notes, the cycles and the pool are drawn again only when their data changed.
  const key = JSON.stringify([s.feedback, s.cycles, s.pool]);
  if (key === loopDrawn) return;
  loopDrawn = key;
  const had = document.activeElement && E.cycles.contains(document.activeElement) ? document.activeElement.closest('details')?.dataset.id : null;
  E.notes.replaceChildren(...(s.feedback.length ? [h('h3', {}, 'Your notes in force'), h('ul', { class: 'loop-notes' }, s.feedback.map(f => h('li', {}, h('span', {}, `"${f.text}" `, h('span', { class: 'muted' }, `${f.by}, ${f.keep ? 'for each cycle' : 'for one full cycle'}`)), ' ',
    isAdmin() ? h('button', { class: 'btn', type: 'button', 'aria-label': `Remove the note: ${short(f.text, 60)}`, onclick: async () => { const r = await call('DELETE', `/admin/loop/feedback/${f.id}`); if (r.ok) { loop = r.loop; loopFill(); E.talk.focus(); } } }, 'Remove') : null)))] : []));
  if (c) loopOpen.add(c.id);
  E.cycles.replaceChildren(...(s.cycles.length ? [h('h3', {}, 'The cycles, newest first'), ...s.cycles.map(loopCycle)] : [h('p', { class: 'muted' }, 'No cycle ran yet.')]));
  E.pool.replaceChildren(...(s.pool.length ? [h('h3', {}, 'Ideas for a later step'), h('p', { class: 'muted' }, 'These ideas did not get the best rank. The advisors get this list in the next cycle and can bring an idea again.'),
    h('ul', { class: 'loop-pool' }, s.pool.map(p => h('li', {}, p.text, h('span', { class: 'muted' }, ` Cycle ${p.cycle}, from ${p.name}, ${p.points} ${p.points === 1 ? 'point' : 'points'}.`))))] : []));
  if (had) E.cycles.querySelector(`details[data-id="${had}"] summary`)?.focus();
}

/* ---------- Settings tab ---------- */
// The function that draws the size of the advisor brief in the Settings tab, when an administrator has that tab.
let briefFill = null;
async function loadSettings() {
  const host = $('p-settings');
  if (dropKey) dropKey();
  const A = isAdmin() ? await get('/admin') : null;
  const msg = () => h('p', { class: 'form-msg', role: 'status' });
  const field = (label, input) => h('label', { class: 'field' }, label, input);
  const sheets = [];

  // Account
  const cur = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const nxt = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: '12' });
  const agn = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: '12' });
  const pm = msg();
  sheets.push(h('article', { class: 'sheet' },
    h('h2', {}, 'Account'), h('p', { class: 'sub' }, `Signed in as ${me.user.username} (${me.user.roles.join(', ')}).`),
    h('form', { onsubmit: async e => {
      e.preventDefault(); pm.className = 'form-msg';
      if (nxt.value !== agn.value) { pm.textContent = 'The two entries of the new password are not the same.'; return; }
      const r = await post('/password', { current: cur.value, next: nxt.value, again: agn.value });
      if (!r.ok) { pm.textContent = r.error; return; }
      me = r; csrf = r.csrf; cur.value = nxt.value = agn.value = '';
      pm.className = 'form-msg ok'; pm.textContent = 'The password is changed. All other sessions are signed out.';
      connect();
    } },
      h('h3', {}, 'Change the password'),
      h('input', { type: 'text', autocomplete: 'username', value: me.user.username, hidden: true }),
      h('div', { class: 'grid2' }, field('Current password', cur), field('New password', nxt), field('New password, again', agn)),
      h('ul', { class: 'pw-rules' }, me.passwordRules.map(t => h('li', {}, t))), pm,
      h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'submit' }, 'Change the password'))),
    h('h3', {}, 'Sessions'),
    h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: async () => { const r = await post('/sessions/revoke-others'); toast(r.ok ? `Signed out ${r.ended} other ${r.ended === 1 ? 'session' : 'sessions'}.` : r.error); } }, 'Sign out all other devices'),
      h('button', { class: 'btn', type: 'button', onclick: async () => { await post('/logout'); location.reload(); } }, 'Sign out'))));

  // Preferences
  const pref = (key, label, tip) => { const b = h('button', { class: 'btn', type: 'button', 'data-tip': tip, 'aria-pressed': String(me.user.prefs[key] === true), onclick: () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); api.setPref(key, on); if (view) view.prefs(me.user.prefs); showReticle(); } }, label); return b; };
  sheets.push(h('article', { class: 'sheet' }, h('h2', {}, 'Preferences'), h('p', { class: 'sub' }, 'The server stores these for your account. They apply on each device.'),
    h('div', { class: 'row' }, pref('sound', 'Sound', 'Footsteps and other sounds of the world.'), pref('invertY', 'Invert the mouse up and down', 'On: move the mouse up to look down.'),
      pref('crosshair', 'Crosshair', 'A small mark in the middle of the view. It shows the exact point that you look at.')),
    h('p', { class: 'muted' }, 'A browser keeps sound off until you click or press a key in the page.'),
    h('p', { class: 'muted' }, 'The game records the play of each run: the keys, the mouse movements and the time of each step. An administrator can play a run again from this record. It holds nothing about your device, and it stays on this server.')));

  if (A && A.ok) {
    // The advisor brief: its size, the compaction by Claude Code, and the option for the automatic compaction.
    // The event "brief" changes the texts in place, so the focus stays on its control.
    const briefPart = A => {
      const bm = msg(), line = h('p', {}), parts = h('div', { class: 'scroll' });
      const autoB = h('input', { type: 'checkbox' }); autoB.checked = A.options.autoBrief !== false;
      autoB.onchange = async () => { const r = await put('/admin/options', { autoBrief: autoB.checked }); bm.className = 'form-msg' + (r.ok ? ' ok' : ''); bm.textContent = r.ok ? 'Saved.' : r.error; if (r.ok) boot.options = r.options; };
      const say = (ok, text) => { bm.className = 'form-msg' + (ok ? ' ok' : ''); bm.textContent = text; };
      // While a compaction waits or runs, the button stays in the tab order and tells the state. A disabled button loses the focus.
      const go = h('button', { class: 'btn', type: 'button', onclick: async () => {
        if (go.getAttribute('aria-disabled') === 'true') return say(false, 'A compaction of the brief waits or runs already.');
        go.setAttribute('aria-disabled', 'true');
        const r = await post('/admin/brief/compact');
        say(r.ok, r.ok ? `Job ${r.job} compacts the brief. The Chat tab shows its progress.` : r.error);
        if (r.ok) fill(r.brief); else go.setAttribute('aria-disabled', 'false');
      } }, 'Compact the brief now');
      const auto = h('label', { class: 'check', style: 'margin-top:10px' }, autoB, 'Compact the brief after a change when it is large');
      let job = 0;
      const fill = b => {
        if (!b || !b.length) { line.replaceChildren('The file wiki/advisor-brief.md is empty or missing. The advisors get no background.'); parts.replaceChildren(); go.setAttribute('aria-disabled', 'true'); return; }
        const words = { ok: 'The size is correct.', large: 'It is large. A compaction is due.', cut: `It is too long. The advisors do not get the last ${b.length - b.max} characters.` }[b.state];
        line.replaceChildren(h('span', { class: 'tag ' + (b.state === 'ok' ? 'ok' : b.state === 'large' ? 'wait' : 'bad') }, b.state), ` ${b.length} of ${b.max} characters. ${words}`, b.job ? ` Job ${b.job} compacts it now.` : '');
        parts.replaceChildren(h('table', {}, h('tr', {}, ['Part', 'Characters'].map(x => h('th', {}, x))), b.sections.map(p => h('tr', {}, h('td', {}, p.title), h('td', {}, String(p.length))))));
        go.setAttribute('aria-disabled', String(!!b.job));
        go.setAttribute('data-tip', `Claude Code makes the brief ${b.target} characters or shorter.\nThe facts that it removes stay in the lore pages of the wiki.`);
        auto.setAttribute('data-tip', `On: after a job of Claude Code, the server starts a compaction when the brief has more than ${b.high} characters.\nOff: an administrator starts each compaction here.`);
        if (job && !b.job) say(true, `The compaction ended. The brief has ${b.length} characters now.`);
        job = b.job || 0;
      };
      fill(A.brief);
      briefFill = fill;
      return h('div', {},
        h('h3', {}, 'The advisor brief'),
        h('p', { class: 'sub' }, 'The server gives each advisor a short digest of the wiki: the game, the canon, the limits and the style. The digest grows with each world.'),
        line,
        h('details', {}, h('summary', {}, 'The size of each part'), parts),
        h('div', { class: 'row', style: 'margin-top:10px' }, go), auto, bm);
    };
    // Advisors and the implementor
    const off = A.options.advisorsOff || [];
    const am = msg();
    const auto = h('input', { type: 'checkbox' }); auto.checked = A.options.autoImplement;
    auto.onchange = async () => { const r = await put('/admin/options', { autoImplement: auto.checked }); am.className = 'form-msg' + (r.ok ? ' ok' : ''); am.textContent = r.ok ? 'Saved.' : r.error; if (r.ok) boot.options = r.options; };
    const row = o => {
      const result = h('span', { class: 'muted' }), on = !off.includes(o.id);
      return h('tr', {}, h('td', {}, h('b', {}, o.name), o.label !== o.name ? h('div', { class: 'muted' }, o.label) : null),
        h('td', {}, h('button', { class: 'btn', type: 'button', 'aria-pressed': String(on), 'data-tip': `Allow or refuse ${o.name} as an advisor.\nAn advisor that is on shows in "Ask the advisors" after a run.`,
          onclick: async e => { const r = await put('/admin/options', { advisors: { [o.id]: e.target.getAttribute('aria-pressed') !== 'true' } }); am.className = 'form-msg' + (r.ok ? ' ok' : ''); am.textContent = r.ok ? 'Saved.' : r.error; if (r.ok) loadSettings(); } }, on ? 'On' : 'Off')),
        h('td', {}, h('button', { class: 'btn', type: 'button', 'data-tip': `Send one short prompt to ${o.label} and show the answer and the time.`, onclick: async e => {
          e.target.disabled = true; result.replaceChildren(h('i', { class: 'spin' }), ' the test runs…');
          const r = await post(`/admin/agents/${o.id}/test`); e.target.disabled = false;
          result.replaceChildren(h('span', { class: 'tag ' + (r.ok ? 'ok' : 'bad') }, r.ok ? 'ok' : 'failed'), r.ok ? ` "${r.text}" in ${(r.ms / 1000).toFixed(1)} s` : ` ${r.error}`);
        } }, 'Test'), ' ', result));
    };
    sheets.push(h('article', { class: 'sheet' }, h('h2', {}, 'Advisors'), h('p', { class: 'sub' }, 'Each advisor is a command line on this computer. An advisor gives a suggestion for a change. Claude Code is the only agent that changes code.'),
      h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, ['Advisor', 'Allowed', 'Connection'].map(x => h('th', {}, x))), A.agents.filter(a => a.roles.includes('advisor')).map(row))),
      h('label', { class: 'check', style: 'margin-top:10px', 'data-tip': 'On: Claude Code starts when an administrator puts a change in the queue.\nOff: an administrator starts each build in the World tab.' }, auto, 'Start Claude Code when a change enters the queue'),
      am,
      briefPart(A)));

    // Users
    const um = msg(), uname = h('input', { type: 'text', maxlength: '64', autocapitalize: 'none', spellcheck: 'false', autocomplete: 'off' }), uadmin = h('input', { type: 'checkbox' });
    sheets.push(h('article', { class: 'sheet' }, h('h2', {}, 'Users'), h('p', { class: 'sub' }, 'A new account has its user name as its first password. The first sign-in forces a new password.'),
      h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, ['User', 'Roles', 'State', ''].map(x => h('th', {}, x))),
        A.users.map(u => h('tr', {}, h('td', {}, h('b', {}, u.username)), h('td', {}, u.roles.join(', ')), h('td', {}, u.mustChange ? h('span', { class: 'tag wait' }, 'first password') : h('span', { class: 'tag ok' }, 'active')),
          h('td', {}, u.username === me.user.username ? null : h('button', { class: 'btn', type: 'button', 'data-tip': 'The password becomes the user name again, and all sessions of this account end.\nThe next sign-in forces a new password.', onclick: async e => { e.target.disabled = true; const r = await post(`/admin/users/${u.id}/reset`); um.className = 'form-msg' + (r.ok ? ' ok' : ''); um.textContent = r.ok ? `The password of ${u.username} is its user name again.` : r.error; if (r.ok) loadSettings(); } }, 'Reset the password')))))),
      h('form', { class: 'key-new', onsubmit: async e => {
        e.preventDefault();
        const r = await post('/admin/users', { username: uname.value, admin: uadmin.checked });
        um.className = 'form-msg' + (r.ok ? ' ok' : ''); um.textContent = r.ok ? `The account "${uname.value.trim().toLowerCase()}" is made. Its first password is its user name.` : r.error;
        if (r.ok) setTimeout(loadSettings, 1500);
      } }, field('Name of the new user', uname), h('label', { class: 'check' }, uadmin, 'Administrator'), h('button', { class: 'btn primary', type: 'submit' }, 'Create user')),
      um));

    // API keys. The full key is in the one-time panel only: not in a variable of the page, not in storage, not in the address.
    const km = msg(), once = h('div', {}), ktable = h('div', { class: 'scroll' });
    const kname = h('input', { type: 'text', maxlength: '60', placeholder: 'For example: Claude Code', 'data-tip': 'The name tells you which tool uses the key. It shows in the table and in the activity log.' });
    const when = t => (t ? new Date(t).toLocaleString() : 'never');
    const showKey = (name, key) => {
      const box = h('input', { type: 'text', readonly: true, spellcheck: 'false', autocomplete: 'off', 'aria-label': 'The new API key', 'data-tip': 'The full key. It shows this one time only.' });
      box.value = key;
      const cm = msg();
      dropKey = () => { box.value = ''; once.replaceChildren(); dropKey = null; };
      once.replaceChildren(h('div', { class: 'key-once' },
        h('h3', {}, `New key: ${name}`),
        h('p', {}, h('b', {}, 'Copy the key now. It does not show again.'), ' The server keeps no copy. If you lose the key, use "Regenerate".'),
        box, cm,
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', type: 'button', 'data-tip': 'Put the key in the clipboard.', onclick: async () => {
            try { await navigator.clipboard.writeText(box.value); cm.className = 'form-msg ok'; cm.textContent = 'The key is in the clipboard.'; }
            catch { box.focus(); box.select(); cm.className = 'form-msg'; cm.textContent = 'The copy did not work. The key is selected: press Cmd+C or Ctrl+C.'; }
          } }, 'Copy'),
          h('button', { class: 'btn', type: 'button', 'data-tip': 'Remove the key from this page. It does not show again.', onclick: () => dropKey() }, 'Close'))));
      box.focus(); box.select();
    };
    const drawKeys = async () => {
      const r = await get('/admin/keys');
      if (!r.ok) { ktable.replaceChildren(h('p', { class: 'form-msg' }, r.error || 'The key list did not load.')); return; }
      if (!r.keys.length) { ktable.replaceChildren(h('p', { class: 'muted' }, 'No keys yet.')); return; }
      ktable.replaceChildren(h('table', {}, h('tr', {}, ['Name', 'Key', 'Created', 'Last used', 'State', ''].map(x => h('th', {}, x))), r.keys.map(k => {
        const cell = h('td', { class: 'key-act' });
        const run = async what => {
          const a = await post(`/admin/keys/${k.id}/${what}`);
          km.className = 'form-msg' + (a.ok ? ' ok' : '');
          km.textContent = !a.ok ? a.error : what === 'revoke' ? `The key "${k.name}" is revoked.` : `The key "${k.name}" has a new value. The old value is revoked.`;
          if (a.ok && a.key) showKey(a.item.name, a.key);
          drawKeys();
        };
        const ask = what => cell.replaceChildren(
          h('span', {}, what === 'revoke' ? 'Revoke this key? Each tool that uses it stops.' : 'Make a new key? The old key stops at once.'), ' ',
          h('button', { class: 'btn primary', type: 'button', 'data-tip': 'This cannot be undone.', onclick: e => { e.target.disabled = true; run(what); } }, what === 'revoke' ? 'Yes, revoke' : 'Yes, regenerate'), ' ',
          h('button', { class: 'btn', type: 'button', 'data-tip': 'Keep the key as it is.', onclick: () => idle() }, 'Cancel'));
        const idle = () => cell.replaceChildren(
          h('button', { class: 'btn', type: 'button', 'data-tip': 'Use this when the key is lost. It revokes this key and makes a new key with the same name.', onclick: () => ask('regenerate') }, 'Regenerate'), ' ',
          h('button', { class: 'btn', type: 'button', 'data-tip': 'Stop this key. A tool that uses it gets an error.', onclick: () => ask('revoke') }, 'Revoke'));
        if (!k.revokedAt) idle();
        return h('tr', {}, h('td', {}, h('b', {}, k.name)),
          h('td', {}, h('code', { class: 'key-mask', 'data-tip': 'The start of the key. The server does not have the other characters, so no one can show them.' }, `${k.prefix}…••••••••`)),
          h('td', {}, when(k.createdAt)), h('td', {}, when(k.lastUsedAt)),
          h('td', {}, k.revokedAt ? h('span', { class: 'tag bad', 'data-tip': `Revoked: ${when(k.revokedAt)}` }, 'revoked') : h('span', { class: 'tag ok', 'data-tip': 'A tool can use this key.' }, 'active')), cell);
      })));
    };
    sheets.push(h('article', { class: 'sheet wide' }, h('h2', {}, 'API keys'), h('p', { class: 'sub' }, 'A key lets a command line tool act for your account with no password. Claude Code uses a key for "node tools/admin.js".'),
      h('form', { class: 'key-new', onsubmit: async e => {
        e.preventDefault();
        const r = await post('/admin/keys', { name: kname.value });
        km.className = 'form-msg' + (r.ok ? ' ok' : ''); km.textContent = r.ok ? `The key "${r.item.name}" is made.` : r.error;
        if (!r.ok) return;
        kname.value = ''; showKey(r.item.name, r.key); drawKeys();
      } }, field('Name of the new key', kname), h('button', { class: 'btn primary', type: 'submit', 'data-tip': 'Make a key. The full key shows one time only.' }, 'Create key')),
      km, once, ktable,
      h('p', { class: 'muted' }, 'Put the key in the environment variable A3D_API_KEY of the shell that runs the tool. Do not put it in a file of the repository or in a chat.')));
    await drawKeys();

    // Worlds
    const rm = msg();
    sheets.push(h('article', { class: 'sheet' }, h('h2', {}, 'Worlds'), h('p', { class: 'sub' }, 'A world becomes active only after its check passes: a bot must leave through the entrance, and 200 random walks must cause no fault.'),
      h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, h('th', {}, 'World'), h('th', {}, 'Version'), h('th', {}, 'Title'), h('th', {}, '')),
        A.worlds.slice().reverse().map(x => h('tr', {}, h('td', {}, String(x.world)), h('td', {}, x.version), h('td', {}, x.title),
          h('td', {}, x.world === A.active ? h('span', { class: 'tag ok' }, 'active') : h('button', { class: 'btn', type: 'button', onclick: async e => { e.target.disabled = true; rm.className = 'form-msg'; rm.textContent = 'The check runs…'; const r = await activateWorld(x.world); rm.className = 'form-msg' + (r.ok ? ' ok' : ''); rm.textContent = r.text; if (r.ok) loadSettings(); else e.target.disabled = false; } }, x.world === A.previous ? 'Go back to this one' : 'Activate')))))),
      rm));

    // System
    const S = A.system;
    sheets.push(h('article', { class: 'sheet' }, h('h2', {}, 'System'), h('p', { class: 'sub' }, `Server ${S.server}${S.build ? `, build ${S.build}` : ''}, API version ${S.api}, database schema ${S.schema}, Node ${S.node}.`),
      S.stale ? h('p', { class: 'form-msg' }, 'The files of the server changed after its start. Restart the server to use them.') : null,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', disabled: S.canRestart ? null : '', 'data-tip': 'The server stops and starts again with the files that are on the disk now. Each browser stays signed in.', onclick: restartServer }, 'Restart the server'),
        S.canRestart ? null : h('span', { class: 'muted' }, 'This server cannot restart itself. Stop it in its terminal, and start it with "npm start".')),
      h('p', {}, `The service listens on ${S.host}:${S.port}. Data folder: `, h('code', {}, S.dataDir), '.'),
      h('p', { class: 'muted' }, 'The server copies the database before each schema migration. It keeps the 20 newest copies in the folder "backups".'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: async () => { const r = await post('/admin/backup'); toast(r.ok ? `Backup made: ${r.file}` : r.error); } }, 'Make a backup now')),
      h('h3', {}, 'Jobs of Claude Code'),
      A.jobs.length ? h('div', { class: 'scroll' }, h('table', {}, A.jobs.map(j => h('tr', {}, h('td', {}, `#${j.id}`), h('td', {}, j.kind + (j.change_id ? ` (change ${j.change_id})` : '')), h('td', {}, h('span', { class: 'tag ' + (j.state === 'done' ? 'ok' : j.state === 'running' || j.state === 'queued' ? 'wait' : 'bad') }, j.state)), h('td', {}, new Date(j.created_at).toLocaleString()), h('td', {}, j.error || ''))))) : h('p', { class: 'muted' }, 'No jobs yet.')));

    sheets.push(h('article', { class: 'sheet wide' }, h('h2', {}, 'Activity log'), h('p', { class: 'sub' }, 'The 60 newest security and administration events.'),
      h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, h('th', {}, 'Time'), h('th', {}, 'User'), h('th', {}, 'Event'), h('th', {}, 'Detail')),
        A.audit.map(x => h('tr', {}, h('td', {}, new Date(x.at).toLocaleString()), h('td', {}, x.username || ''), h('td', {}, x.action), h('td', {}, x.detail)))))));
  }
  host.replaceChildren(h('div', { class: 'doc' }, sheets));
}

/* ---------- Chat tab ---------- */
let chatLoaded = false, liveEl = null, liveText = '', liveTools = [];
const bottom = () => { const l = $('chat-list'); l.scrollTop = l.scrollHeight; };
function chatItem(m) {
  const li = h('li', { class: m.role });
  li.append(h('span', { class: 'by' }, m.role === 'user' ? (m.meta && m.meta.via ? `Orchestrator (API key "${m.meta.via}")` : 'You') : m.role === 'agent' ? 'Claude Code' : 'System'));
  li.append(h('div', { html: m.role === 'agent' ? markdown(m.text) : `<p>${esc(m.text).replace(/\n/g, '<br>')}</p>` }));
  if (m.meta && m.meta.tools && m.meta.tools.length) li.append(h('ul', { class: 'tools' }, m.meta.tools.slice(-12).map(t => h('li', {}, t))));
  return li;
}
function chatAdd(m) {
  if (!chatLoaded) return;
  if (m.role === 'agent' && liveEl) { liveEl.remove(); liveEl = null; liveText = ''; liveTools = []; }
  $('chat-list').append(chatItem(m)); bottom();
}
function liveDraw() {
  if (!chatLoaded) return;
  if (!liveEl) { liveEl = h('li', { class: 'agent' }); $('chat-list').append(liveEl); }
  liveEl.replaceChildren(h('span', { class: 'by' }, 'Claude Code, in progress'), h('div', { html: markdown(liveText) }), liveTools.length ? h('ul', { class: 'tools' }, liveTools.slice(-6).map(t => h('li', {}, t))) : '');
  bottom();
}
function chatLive(text) { liveText += text; liveDraw(); }
function chatTool(note) { liveTools.push(note); liveDraw(); }
function chatStatus(s) {
  $('chat-stop').hidden = !(s.busy && s.job && s.job.mine);
  $('chat-state').replaceChildren(...(s.busy ? [h('i', { class: 'spin' }), `Claude Code works${s.job.kind === 'implement' ? ' on a change' : ''}${s.job.write ? ' and can change files' : ' (read only)'}.${s.queued ? ` ${s.queued} more in the queue.` : ''}`] : []));
  if (!s.busy && liveEl) { liveEl.remove(); liveEl = null; liveText = ''; liveTools = []; }
}
async function loadChat() {
  const r = await get('/chat');
  if (!r.ok) return;
  chatLoaded = true;
  liveEl = null;
  $('chat-list').replaceChildren(...r.messages.map(chatItem));
  if (!r.messages.length) $('chat-list').append(h('li', { class: 'system' }, 'No messages yet. Ask a question about the world or the code, or request a change.'));
  chatStatus(r.status);
  if (r.status.busy && (liveText || liveTools.length)) liveDraw();
  bottom();
}
$('chat-form').addEventListener('submit', async e => {
  e.preventDefault();
  const text = $('chat-text').value.trim();
  if (!text) return;
  $('chat-text').value = '';
  const r = await post('/chat', { text, write: $('chat-write').checked });
  if (!r.ok) { toast(r.error); $('chat-text').value = text; } else $('chat-write').checked = false; // the permission is for one message
});
$('chat-text').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('chat-form').requestSubmit(); } });
$('chat-stop').addEventListener('click', () => post('/chat/stop'));
$('chat-new').addEventListener('click', () => post('/chat/new'));

/* ---------- Boot ---------- */
(async () => {
  const r = await get('/me');
  if (r.ok) enter(r); else showGate('login');
})();

// Tooltips. An element shows one when it has data-tip, a title, or (for a control) an aria-label.
// Mouse: hover. Keyboard: focus. Touch: press and hold. The first line is the heading.
(() => {
  const box = document.createElement('div');
  box.id = 'tip'; box.setAttribute('role', 'tooltip'); box.hidden = true;
  document.body.appendChild(box);
  let cur = null, timer = 0, touchAt = 0;
  const textOf = el => {
    if (el.dataset.tip) return el.dataset.tip;
    const t = el.getAttribute('title');
    if (t) { el.dataset.tip = t; el.removeAttribute('title'); return t; } // no second, native tooltip
    if (el.matches('button, a, [role=img], [role=tab], input, select') ) {
      const a = el.getAttribute('aria-label');
      if (a && a.trim() !== el.textContent.trim()) return a;
    }
    return '';
  };
  const find = node => {
    for (let el = node instanceof Element ? node : null; el && el !== document.body; el = el.parentElement) {
      if (el.id === 'tip') return null;
      if (textOf(el)) return el;
    }
    return null;
  };
  function place() {
    if (!cur || !cur.isConnected) return hide();
    const r = cur.getBoundingClientRect(), b = box.getBoundingClientRect(), gap = 8;
    let top = r.top - b.height - gap;
    if (top < 6) top = r.bottom + gap;
    if (top + b.height > innerHeight - 6) top = Math.max(6, innerHeight - b.height - 6);
    const left = Math.min(Math.max(6, r.left + r.width / 2 - b.width / 2), innerWidth - b.width - 6);
    box.style.left = Math.round(left) + 'px'; box.style.top = Math.round(top) + 'px';
  }
  function show(el) {
    const [head, ...rest] = textOf(el).split('\n');
    box.textContent = '';
    const h = document.createElement('b'); h.textContent = head; box.appendChild(h);
    for (const line of rest) { const p = document.createElement('p'); p.textContent = line; box.appendChild(p); }
    // A modal dialog covers the page, so the tooltip of an element in a dialog goes into that dialog.
    const host = el.closest('dialog[open]') || document.body;
    if (box.parentElement !== host) host.appendChild(box);
    box.hidden = false; cur = el; place();
  }
  function hide() { clearTimeout(timer); timer = 0; cur = null; box.hidden = true; }
  function plan(el, ms) {
    if (el === cur) return;
    hide();
    if (el) timer = setTimeout(() => { if (el.isConnected) show(el); }, ms);
  }
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch' && Date.now() - touchAt > 800) plan(find(e.target), 450); });
  document.addEventListener('pointerout', e => { if (e.pointerType !== 'touch' && !find(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches(':focus-visible')) plan(find(e.target), 600); });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', e => {
    hide();
    if (e.pointerType === 'touch') { touchAt = Date.now(); plan(find(e.target), 550); }
  }, true);
  let quiet = 0; // after a press-and-hold that showed a tooltip, the release is not a click
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, e => { if (e.pointerType === 'touch') { if (cur) { quiet = Date.now() + 500; setTimeout(hide, 3500); } else hide(); } }, true);
  document.addEventListener('click', e => { if (Date.now() < quiet) { e.preventDefault(); e.stopPropagation(); quiet = 0; } }, true);
  document.addEventListener('contextmenu', e => { if (cur && Date.now() - touchAt < 5000) e.preventDefault(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' || !e.key.startsWith('Arrow') && e.key !== 'Tab' && e.key !== 'Shift') hide(); }, true);
  addEventListener('scroll', hide, true);
  addEventListener('resize', hide);
})();
