// Amendment 3D server. Start: npm start. The service listens on 127.0.0.1:8800 by default.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { loadConfig, ROOT, SERVER_VERSION, API_VERSION } from './config.js';
import { openDb, schemaVersion, backup, getSetting, audit } from './db.js';
import { Auth, PASSWORD_RULES } from './auth.js';
import { Hub } from './sse.js';
import { Worlds } from './worlds.js';
import { Agents } from './agents.js';
import { Runs } from './runs.js';
import { Telemetry } from './telemetry.js';
import { Chat } from './chat.js';
import { Changes, options } from './changes.js';
import { Loop } from './loop.js';

const PREFS = { sound: true, invertY: false, crosshair: true };

export async function createApp(overrides = {}) {
  const cfg = { ...loadConfig(), ...overrides };
  const db = await openDb(cfg.dataDir);
  const auth = new Auth(db, cfg);
  await auth.seed();
  const hub = new Hub();
  const worlds = new Worlds(db);
  const agents = new Agents(cfg);
  const runs = new Runs({ db, worlds });
  const telemetry = new Telemetry({ db, worlds });
  const chat = new Chat({ db, cfg, hub });
  const changes = new Changes({ db, worlds, agents, hub, chat, runs, briefFile: cfg.briefFile });
  const loop = new Loop({ db, cfg, worlds, agents, hub, chat, changes });
  // A chat job that can change files can build a new world, as a change from the queue does. The server then runs the gate
  // and activates the newest new world. A job of the queue (kind "implement") does this in changes.js.
  chat.hooks.start = () => new Set(worlds.list().map(r => r.world));
  chat.hooks.end = async job => {
    const fresh = worlds.list().map(r => r.world).filter(n => !job.mark.has(n)).sort((x, y) => y - x)[0];
    if (fresh) {
      const act = await worlds.activate(fresh, job.userId, '');
      if (act.ok) hub.all('world', { active: fresh, reload: false });
      chat.post(job.userId, 'system', act.ok
        ? `World ${fresh} passed the gate and is active now.`
        : `World ${fresh} exists, but it is not active: ${act.error} ${(act.gate && act.gate.error) || ''}`.trim() + ` World ${worlds.active().world} stays active.`,
        { job: job.id }, null, job.session);
    }
    // Such a job can also make the advisor brief longer.
    changes.autoBrief(job.userId);
  };
  worlds.active();

  const PUBLIC = path.join(ROOT, 'public');
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary' };
  const HEADERS = {
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Opener-Policy': 'same-origin',
  };
  const hostsFixed = new Set(['localhost', '127.0.0.1', '[::1]', os.hostname().toLowerCase(), ...cfg.allowedHosts.map(h => h.toLowerCase())]);
  // A service that is open to the network also accepts the addresses of this computer and its name in the local network ("<name>.local").
  // A request with another host name stays refused, which stops an attack by DNS rebinding. The addresses can change, so the list is 10 s old at most.
  const lan = !['127.0.0.1', 'localhost', '::1'].includes(cfg.host);
  let ownAt = 0, own = new Set();
  const hostsOk = { has: name => {
    if (hostsFixed.has(name)) return true;
    if (!lan) return false;
    if (Date.now() - ownAt > 10000) {
      ownAt = Date.now();
      const short = os.hostname().toLowerCase().replace(/\.local$/, '');
      own = new Set([`${short}.local`, ...Object.values(os.networkInterfaces()).flat().filter(Boolean).map(i => (i.family === 'IPv6' ? `[${i.address.replace(/%.*$/, '')}]` : i.address).toLowerCase())]);
    }
    return own.has(name);
  } };

  const json = (res, code, body, extra = {}) => { res.writeHead(code, { ...HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(body)); };
  // The cookie has its own name. Cookies belong to a host and not to a port, so two services on 127.0.0.1 must not share a name.
  const cookieOf = req => { const m = String(req.headers.cookie || '').match(/(?:^|;\s*)a3d_sid=([\w-]+)/); return m ? m[1] : null; };
  const setCookie = t => `a3d_sid=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${t ? cfg.sessionMaxDays * 86400 : 0}${cfg.secureCookie ? '; Secure' : ''}`;
  const body = req => new Promise((ok, no) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 65536) { no(Object.assign(new Error('The request is too large.'), { code: 413 })); req.destroy(); } });
    req.on('end', () => { if (!s) return ok({}); try { const j = JSON.parse(s); ok(j && typeof j === 'object' ? j : {}); } catch { no(Object.assign(new Error('The request is not valid JSON.'), { code: 400 })); } });
    req.on('error', no);
  });
  const me = s => ({ user: { username: s.user.username, roles: s.user.roles, mustChange: s.user.mustChange, prefs: { ...PREFS, ...s.user.prefs } }, csrf: s.csrf, passwordRules: PASSWORD_RULES });
  const sendFile = (res, file, cache) => {
    fs.readFile(file, (err, data) => {
      if (err) return json(res, 404, { error: 'Not found.' });
      res.writeHead(200, { ...HEADERS, 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': cache });
      res.end(data);
    });
  };
  // The short id of the commit that the working copy is at. Read again after 5 s, so a new commit shows without a restart.
  // The command and its arguments are fixed. No shell runs, and no input from a request goes into it.
  let buildAt = 0, buildId = '';
  const build = () => {
    if (Date.now() - buildAt > 5000) {
      buildAt = Date.now();
      try { buildId = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { buildId = ''; }
    }
    return buildId;
  };
  const started = Date.now();
  // The process loads the files in server/ one time. A newer file there means that this process runs old code.
  // A test can give its own check in cfg.stale.
  const stale = () => { if (cfg.stale) return !!cfg.stale(); try { return fs.readdirSync(path.join(ROOT, 'server'), { recursive: true }).some(f => /\.(js|sql)$/.test(f) && fs.statSync(path.join(ROOT, 'server', f)).mtimeMs > started); } catch { return false; } };
  const systemInfo = () => ({ server: SERVER_VERSION, build: build(), api: API_VERSION, node: process.version, schema: schemaVersion(db), host: cfg.host, port: cfg.port, dataDir: cfg.dataDir, startedAt: started, stale: stale(), canRestart: !!cfg.restart });

  const ASKS_PER_JOB = 12;
  const routes = [];
  const on = (method, pattern, opts, fn) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), opts, fn });
  const admin = { admin: true };
  const isAdmin = c => c.s.user.roles.includes('admin');

  /* ---------- Account ---------- */
  on('GET', '/api/v1/meta', { open: true }, () => ({ name: 'amendment-3d', api: API_VERSION, server: SERVER_VERSION, build: build(), startedAt: started }));
  on('POST', '/api/v1/login', { open: true }, async (c) => {
    const r = await auth.login(c.body.username, c.body.password, c.ip, c.req.headers['user-agent']);
    if (r.error === 'locked') return { code: 429, error: `Too many attempts. Wait ${r.wait} seconds.` };
    if (r.error) return { code: 401, error: 'The user name or the password is not correct.' };
    c.headers['Set-Cookie'] = setCookie(r.token);
    return me(auth.session(r.token));
  });
  on('GET', '/api/v1/me', { anyState: true }, c => me(c.s));
  on('POST', '/api/v1/logout', { anyState: true, session: true }, c => { auth.logout(c.s.sid); c.headers['Set-Cookie'] = setCookie(''); return { ok: true }; });
  on('POST', '/api/v1/password', { anyState: true, session: true }, async c => {
    const r = await auth.changePassword(c.s.user.id, c.body.current, c.body.next, c.body.again, c.ip, c.req.headers['user-agent']);
    if (!r.ok) return { code: 400, error: r.problems.join(' '), problems: r.problems };
    hub.closeUser(c.s.user.id);
    c.headers['Set-Cookie'] = setCookie(r.token);
    return me(auth.session(r.token));
  });
  on('POST', '/api/v1/sessions/revoke-others', { session: true }, c => ({ ok: true, ended: auth.logoutOthers(c.s.user.id, c.s.sid) }));
  on('PUT', '/api/v1/prefs', {}, c => {
    const p = { ...c.s.user.prefs };
    for (const k of Object.keys(PREFS)) if (typeof c.body[k] === 'boolean') p[k] = c.body[k];
    db.prepare('UPDATE users SET prefs = ? WHERE id = ?').run(JSON.stringify(p), c.s.user.id);
    hub.send(c.s.user.id, 'prefs', { ...PREFS, ...p });
    return { ok: true, prefs: p };
  });

  /* ---------- Start data and events ---------- */
  // "startedAt" tells the browser that the server process is a new one.
  const system = () => ({ server: SERVER_VERSION, api: API_VERSION, build: build(), startedAt: started });
  // "worlds" lets the top bar show the installed worlds and the newest one. Each user can read it. Only an administrator can activate a world.
  on('GET', '/api/v1/bootstrap', {}, c => ({ ...me(c.s), active: worlds.active(), worlds: worlds.list(), options: options(db), agents: agents.list(), loop: loop.state(), chat: chat.status(c.s.user.id), system: { ...system(), stale: isAdmin(c) && stale(), canRestart: isAdmin(c) && !!cfg.restart } }));
  // The stream also works with an API key: "node tools/session.js watch" reads the events "job", "job.tool", "change" and "world".
  // The first event, "hello", gives the state of the jobs at the time of the connection.
  // An administrator also gets "stale" in "hello", and the event "system" when the files of the server become newer than the process.
  // Thus the notice "Restart needed" in the top bar shows with no reload of the page.
  const adminStreams = new Set();
  let wasStale = false;
  setInterval(() => {
    if (!adminStreams.size) return;
    const now = stale();
    if (now === wasStale) return;
    wasStale = now;
    for (const res of adminStreams) res.write(`event: system\ndata: ${JSON.stringify({ stale: now, canRestart: !!cfg.restart })}\n\n`);
  }, cfg.staleMs || 5000).unref();
  on('GET', '/api/v1/events', { raw: true }, c => {
    c.res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    c.res.write(`retry: 2000\nevent: hello\ndata: ${JSON.stringify({ ...system(), active: worlds.active(), chat: chat.status(c.s.user.id), ...(isAdmin(c) ? { stale: stale(), canRestart: !!cfg.restart } : {}) })}\n\n`);
    if (isAdmin(c)) { adminStreams.add(c.res); c.res.on('close', () => adminStreams.delete(c.res)); }
    hub.add(c.s.user.id, c.res);
  });

  /* ---------- Runs ---------- */
  on('GET', '/api/v1/run', {}, c => { const run = runs.latest(c.s.user.id); return { run, change: run ? changes.forRun(run.id) : null, active: worlds.active(), runs: runs.count(c.s.user.id) }; });
  on('POST', '/api/v1/runs', {}, c => { changes.closeDrafts(c.s.user.id); return { ok: true, run: runs.start(c.s.user.id) }; });
  on('POST', '/api/v1/runs/:id/end', {}, c => runs.end(c.s.user.id, +c.params.id, c.body));
  // The input record of a run, in parts (public/telemetry.js). Only the owner of the run adds a part, during the run or just after its end.
  on('POST', '/api/v1/runs/:id/telemetry', {}, c => telemetry.add(c.s.user.id, +c.params.id, c.body));
  // The records, for an administrator, also with an API key (tools/replay.js). A user who is not an administrator reads no record, also not an own one.
  on('GET', '/api/v1/admin/runs', admin, c => ({ runs: telemetry.list({ limit: c.url.searchParams.get('limit'), user: c.url.searchParams.get('user') || '' }) }));
  on('GET', '/api/v1/admin/runs/:id', admin, c => telemetry.get(+c.params.id) || { code: 404, error: 'There is no run with this number.' });

  /* ---------- Changes ---------- */
  const none = { code: 404, error: 'Not found.' };
  const mine = c => changes.owner(+c.params.id) === c.s.user.id;
  const act = r => (r.error ? { code: 409, error: r.error } : r);
  on('GET', '/api/v1/changes', {}, () => ({ changes: changes.list() }));
  on('POST', '/api/v1/changes/:id/propose', {}, c => (mine(c) ? act(changes.propose(c.s.user.id, +c.params.id, c.body.text)) : none));
  on('POST', '/api/v1/changes/:id/suggest', {}, c => (mine(c) ? act(changes.suggest(c.s.user.id, +c.params.id, c.body.agents, c.body.guide)) : none));
  on('POST', '/api/v1/changes/:id/use', {}, c => (mine(c) ? act(changes.use(c.s.user.id, +c.params.id, c.body.index)) : none));
  on('POST', '/api/v1/changes/:id/waive', {}, c => (mine(c) || (isAdmin(c) && changes.owner(+c.params.id)) ? act(changes.waive(c.s.user.id, +c.params.id)) : none));
  on('POST', '/api/v1/changes/:id/implement', admin, c => (changes.owner(+c.params.id) ? act(changes.implement(c.s.user.id, +c.params.id)) : none));
  on('POST', '/api/v1/changes/:id/resolve', admin, c => (changes.owner(+c.params.id) ? act(changes.resolve(c.s.user.id, +c.params.id, c.body.note)) : none));

  /* ---------- World: the design record ---------- */
  on('GET', '/api/v1/world', {}, () => {
    const a = worlds.active();
    const evo = path.join(ROOT, 'docs', 'EVOLUTION.md');
    return { active: a, notes: worlds.notes(a.world), worlds: worlds.list(), evolution: fs.existsSync(evo) ? fs.readFileSync(evo, 'utf8') : '', changes: changes.list(), options: options(db) };
  });

  /* ---------- Chat with Claude Code (administrator only: it can read and change the code) ---------- */
  on('GET', '/api/v1/chat', admin, c => ({ messages: chat.history(c.s.user.id), status: chat.status(c.s.user.id) }));
  on('POST', '/api/v1/chat', admin, c => {
    const text = String(c.body.text || '').trim().slice(0, 8000);
    if (!text) return { code: 400, error: 'Write a message first.' };
    chat.run(c.s.user.id, { kind: 'chat', text, write: c.body.write === true });
    return { ok: true, status: chat.status(c.s.user.id) };
  });
  on('POST', '/api/v1/chat/stop', admin, c => ({ ok: chat.stop(c.s.user.id) }));
  on('POST', '/api/v1/chat/new', admin, c => { chat.newConversation(c.s.user.id); return { ok: true }; });

  /* ---------- The sessions of the implementor (administrator, also with an API key) ---------- */
  // An orchestrator session (Claude Code in a terminal) lists the sessions, sends a message to one by its name, and reads the answer.
  // Each session is a conversation of Claude Code that the server starts and continues. One job runs at a time, for all sessions.
  const sessionOf = c => chat.session(c.s.user.id, decodeURIComponent(c.params.name));
  const noSession = () => ({ code: 404, error: 'There is no session with this name. The command "list" shows the names.' });
  on('GET', '/api/v1/agent-sessions', admin, c => ({ sessions: chat.sessions(c.s.user.id), status: chat.status(c.s.user.id) }));
  const fine = r => (r.error && !r.code ? { code: 400, ...r } : r);
  on('POST', '/api/v1/agent-sessions', admin, c => fine(chat.create(c.s.user.id, c.body.label)));
  on('GET', '/api/v1/agent-sessions/:name', admin, c => {
    const row = sessionOf(c);
    if (!row) return noSession();
    const limit = Math.max(1, Math.min(200, +c.url.searchParams.get('limit') || 20));
    return { session: chat.info(row), messages: chat.history(c.s.user.id, limit, row) };
  });
  on('POST', '/api/v1/agent-sessions/:name/messages', admin, c => {
    const row = sessionOf(c);
    if (!row) return noSession();
    const text = String(c.body.text || '').trim().slice(0, 20000);
    if (!text) return { code: 400, error: 'Write a message first.' };
    // The implementor must know that the message is not from the Chat tab. The key belongs to an administrator, so the message has the same weight.
    const via = c.s.key ? c.s.key.name : null;
    const lead = via ? `[This message comes from an orchestrator session: Claude Code in a terminal, with the API key "${via}" of the administrator ${c.s.user.username}.]\n\n` : '';
    const job = chat.add(c.s.user.id, { kind: 'chat', text: lead + text, show: text, write: c.body.write === true, session: row, via });
    return { ok: true, job: job.id, session: row.name };
  });
  on('POST', '/api/v1/agent-sessions/:name/reset', admin, c => fine(chat.reset(c.s.user.id, decodeURIComponent(c.params.name))));
  on('DELETE', '/api/v1/agent-sessions/:name', admin, c => fine(chat.remove(c.s.user.id, decodeURIComponent(c.params.name))));
  on('GET', '/api/v1/jobs/:id', admin, c => { const job = chat.job(c.s.user.id, +c.params.id); return job ? { job } : { code: 404, error: 'There is no job with this number.' }; });

  /* ---------- The autonomous improvement (server/loop.js) ---------- */
  // Each user reads the state. Only an administrator, also with an API key, controls the loop and gives feedback.
  const loopAct = r => (r.ok ? r : { code: r.code || 400, error: r.error });
  on('GET', '/api/v1/loop', {}, () => ({ loop: loop.state() }));
  on('POST', '/api/v1/admin/loop/start', admin, c => loopAct(loop.start(c.s.user.id, c.body.limit)));
  on('POST', '/api/v1/admin/loop/pause', admin, c => loopAct(loop.pause(c.s.user.id)));
  on('POST', '/api/v1/admin/loop/resume', admin, c => loopAct(loop.resume(c.s.user.id)));
  on('POST', '/api/v1/admin/loop/stop', admin, c => loopAct(loop.stop(c.s.user.id)));
  on('POST', '/api/v1/admin/loop/feedback', admin, c => loopAct(loop.addFeedback(c.s.user.id, c.body.text, c.body.keep)));
  on('DELETE', '/api/v1/admin/loop/feedback/:id', admin, c => loopAct(loop.removeFeedback(c.s.user.id, +c.params.id)));

  /* ---------- Administration ---------- */
  on('GET', '/api/v1/admin', admin, () => ({
    options: options(db), agents: agents.list(), worlds: worlds.list(), active: worlds.active().world, previous: getSetting(db, 'previous_world'), brief: changes.briefState(),
    users: auth.listUsers(), system: systemInfo(),
    audit: db.prepare('SELECT a.at, a.action, a.detail, a.ip, u.username FROM audit a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 60').all(),
    jobs: db.prepare('SELECT id, kind, state, change_id, error, created_at, ended_at FROM jobs ORDER BY id DESC LIMIT 20').all(),
  }));
  on('PUT', '/api/v1/admin/options', admin, c => {
    const r = changes.setOptions(c.body);
    if (!r.ok) return { code: 400, error: r.error };
    audit(db, c.s.user.id, 'options.set', JSON.stringify(r.options), c.ip);
    return r;
  });
  // The advisor brief: an administrator starts a compaction, also with an API key. Claude Code does it as a job.
  on('GET', '/api/v1/admin/brief', admin, () => ({ brief: changes.briefState() }));
  on('POST', '/api/v1/admin/brief/compact', admin, c => { const r = changes.compactBrief(c.s.user.id); return r.ok ? r : { code: r.code || 400, error: r.error }; });
  on('POST', '/api/v1/admin/agents/:id/test', admin, async c => {
    const r = await agents.ask(c.params.id, 'This is a connection test. Reply with the one word: ok', { timeoutSec: 90 });
    audit(db, c.s.user.id, 'agent.test', `${c.params.id}: ${r.ok ? 'ok' : r.error}`, c.ip);
    return { ok: r.ok, text: r.text.slice(0, 300), error: r.error, ms: r.ms };
  });
  // A running job of the implementor asks an advisor for text (tools/ask.js). The job has no session: its token is the proof.
  // The advisor runs as for a suggestion: no code tools, in an empty directory. An advisor that the administrator turned off gives no answer.
  on('POST', '/api/v1/job/ask', { open: true }, async c => {
    if (!/^(::ffff:)?127\.|^::1$/.test(c.ip)) return { code: 403, error: 'Only a job on this computer can do this.' };
    const job = chat.jobFor(c.body.token);
    if (!job) return { code: 403, error: 'No job runs with this token.' };
    const list = changes.advisors();
    const who = list.find(a => a.id === c.body.agent);
    if (!who) return { code: 400, error: `This advisor is not known, or it is off. The advisors are: ${list.map(a => a.id).join(', ') || 'none'}.` };
    const prompt = typeof c.body.prompt === 'string' ? c.body.prompt.trim() : '';
    if (prompt.length < 10 || prompt.length > 20000) return { code: 400, error: 'The prompt must have 10 to 20000 characters.' };
    if (job.asks >= ASKS_PER_JOB) return { code: 429, error: `One job can ask the advisors ${ASKS_PER_JOB} times.` };
    job.asks++;
    hub.send(job.userId, 'chat.tool', { job: job.id, note: `Ask ${who.name}` });
    // With no such start, an advisor can try to run a command or to write a file. It has no permission for that, and then it gives no text.
    const lead = 'You give text for the game Amendment 3D, a first-person 3D world in a web browser. Claude Code, the programmer of the game, sends this request and puts your answer in the game. '
      + 'Give the text only, with no introduction.\n\nThe request:\n\n';
    const r = await agents.ask(who.id, lead + prompt, { timeoutSec: 240, task: 'write' });
    audit(db, job.userId, 'job.ask', `job ${job.id}, ${who.id}: ${r.ok ? `${r.text.length} characters` : r.error}`, c.ip);
    return r.ok ? { ok: true, agent: who.id, text: r.text.slice(0, 60000), ms: r.ms } : { code: 502, error: `${who.name} gave no text: ${r.error}` };
  });
  on('POST', '/api/v1/admin/worlds/:n/activate', admin, async c => {
    const r = await worlds.activate(+c.params.n, c.s.user.id, c.ip);
    if (r.ok) hub.all('world', { active: +c.params.n, reload: false });
    return r.ok ? r : { code: 409, error: r.error, gate: r.gate };
  });
  // An administrator restarts the server from the browser. The supervisor (server/start.js) starts the new process.
  // The sessions are in the database, so each browser stays signed in.
  on('POST', '/api/v1/admin/restart', { admin: true, session: true }, c => {
    if (!cfg.restart) return { code: 409, error: 'This server cannot restart itself. Stop it, and start it with "npm start".' };
    if (chat.current || chat.queue.length) return { code: 409, error: 'Claude Code works on a job. Wait for the end of the job, or stop it in the Chat tab.' };
    if (agents.busy) return { code: 409, error: 'An advisor works on an answer. Wait for the answer.' };
    audit(db, c.s.user.id, 'server.restart', `from server ${SERVER_VERSION}, build ${build() || 'unknown'}`, c.ip);
    hub.all('notice', { text: 'The server restarts now.' });
    setTimeout(cfg.restart, 300);
    return { ok: true, system: system() };
  });
  on('POST', '/api/v1/admin/backup', admin, c => { const f = backup(db, cfg.dataDir, 'manual'); audit(db, c.s.user.id, 'backup', path.basename(f), c.ip); return { ok: true, file: path.basename(f) }; });
  // A new account has its user name as the first password. The first sign-in forces a change.
  on('POST', '/api/v1/admin/users', { admin: true, session: true }, async c => {
    const r = await auth.createUser(c.body.username, c.body.admin === true ? ['user', 'admin'] : ['user']);
    if (!r.ok) return { code: 400, error: r.error };
    audit(db, c.s.user.id, 'user.create', `${r.username}${c.body.admin === true ? ' (admin)' : ''}`, c.ip);
    return { ok: true, users: auth.listUsers() };
  });
  on('POST', '/api/v1/admin/users/:id/reset', { admin: true, session: true }, async c => {
    if (+c.params.id === c.s.user.id) return { code: 400, error: 'Change your own password in the section Account.' };
    const r = await auth.resetUser(+c.params.id);
    if (!r.ok) return { code: 404, error: r.error };
    hub.closeUser(+c.params.id);
    audit(db, c.s.user.id, 'user.reset', r.username, c.ip);
    return { ok: true };
  });

  /* ---------- API keys (browser session only: a key cannot make, show or revoke a key) ---------- */
  const keyAdmin = { admin: true, session: true };
  on('GET', '/api/v1/admin/keys', keyAdmin, c => ({ keys: auth.listKeys(c.s.user.id) }));
  // The answers to "create" and "regenerate" are the only answers that hold a full key.
  on('POST', '/api/v1/admin/keys', keyAdmin, c => { const r = auth.createKey(c.s.user.id, c.body.name, c.ip); return r.error ? { code: 400, error: r.error } : r; });
  on('POST', '/api/v1/admin/keys/:id/revoke', keyAdmin, c => auth.revokeKey(c.s.user.id, +c.params.id, c.ip));
  on('POST', '/api/v1/admin/keys/:id/regenerate', keyAdmin, c => auth.regenerateKey(c.s.user.id, +c.params.id, c.ip));

  const server = http.createServer(async (req, res) => {
    const ip = req.socket.remoteAddress || '';
    try {
      // A request for another host name is refused. This stops DNS rebinding from a web page.
      const host = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
      if (!hostsOk.has(host)) return json(res, 421, { error: 'This host name is not allowed. Add it to A3D_ALLOWED_HOSTS.' });
      const url = new URL(req.url, 'http://x');
      const p = url.pathname;
      if (!p.startsWith('/api/')) {
        if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
        const ws = p.match(/^\/worlds\/(\d+)\/(.+)$/);
        if (ws) {
          const s = auth.session(cookieOf(req));
          if (!s || s.user.mustChange) return json(res, 401, { error: 'Sign in first.' });
          const file = worlds.publicFile(ws[1], ws[2]);
          return file ? sendFile(res, file, 'no-cache') : json(res, 404, { error: 'Not found.' });
        }
        // Libraries that all worlds share. They do not change, so the browser keeps them.
        const vd = p.match(/^\/vendor\/([\w.-]+\.js)$/);
        if (vd) return sendFile(res, path.join(PUBLIC, 'vendor', vd[1]), 'public, max-age=604800');
        const rel = p === '/' ? 'index.html' : p.slice(1);
        if (!/^[\w.-]+$/.test(rel)) return json(res, 404, { error: 'Not found.' });
        return sendFile(res, path.join(PUBLIC, rel), 'no-cache');
      }
      const route = routes.find(r => r.method === req.method && r.re.test(p));
      if (!route) return json(res, 404, { error: 'Not found.' });
      const c = { req, res, ip, url, params: p.match(route.re).groups || {}, headers: {}, body: {}, s: null };
      const mutates = req.method !== 'GET';
      // A command line tool sends "Authorization: Bearer <API key>". Such a request has no cookie, no CSRF token and no origin check.
      const bearer = route.opts.open ? null : String(req.headers.authorization || '').match(/^Bearer\s+(\S+)$/i);
      if (mutates) {
        // The browser sends Origin on each request that changes data. It must be this service.
        const origin = req.headers.origin;
        if (!bearer && origin && new URL(origin).host.toLowerCase() !== String(req.headers.host).toLowerCase()) return json(res, 403, { error: 'Cross-site request refused.' });
        if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Send JSON.' });
        c.body = await body(req);
      }
      if (!route.opts.open) {
        if (bearer) {
          // Wrong keys from one address are limited as wrong passwords are.
          const wait = auth.limited(`key|${ip}`);
          if (wait) return json(res, 429, { error: `Too many attempts. Wait ${wait} seconds.` });
          c.s = auth.keySession(bearer[1]);
          if (!c.s) { auth.fail(`key|${ip}`); audit(db, null, 'apikey.fail', '', ip); return json(res, 401, { error: 'The API key is not valid.' }); }
          auth.fails.delete(`key|${ip}`);
          if (route.opts.session) return json(res, 403, { error: 'An API key cannot do this. Use the browser.' });
          if (c.s.user.mustChange) return json(res, 403, { error: 'Change your password first.', code: 'password_change_required' });
        } else {
          c.s = auth.session(cookieOf(req));
          if (!c.s) return json(res, 401, { error: 'Sign in first.' });
          if (mutates && req.headers['x-csrf-token'] !== c.s.csrf) return json(res, 403, { error: 'The session token is not valid. Load the page again.' });
        }
        if (c.s.user.mustChange && !route.opts.anyState) return json(res, 403, { error: 'Change your password first.', code: 'password_change_required' });
        if (route.opts.admin && !c.s.user.roles.includes('admin')) return json(res, 403, { error: 'Only an administrator can do this.' });
      }
      const out = await route.fn(c);
      if (route.opts.raw) return;
      const code = out && out.error && out.code ? out.code : 200;
      // The activity log shows each change that a key made.
      if (c.s && c.s.key && mutates && !(out && out.error)) audit(db, c.s.user.id, 'apikey.use', `key "${c.s.key.name}" (${c.s.key.prefix}): ${req.method} ${p}`, ip);
      if (out && out.code && out.error) delete out.code;
      json(res, code, out ?? { ok: true }, c.headers);
    } catch (err) {
      if (err.code === 413 || err.code === 400) return json(res, err.code, { error: err.message });
      console.error('[http]', req.method, req.url, err);
      if (!res.headersSent) json(res, 500, { error: 'The server has an internal error. See the server log.' });
    }
  });
  server.headersTimeout = 15e3;
  chat.url = () => { const at = server.address(); return `http://127.0.0.1:${at && at.port ? at.port : cfg.port}`; };
  return { server, cfg, db, auth, runs, telemetry, worlds, agents, chat, changes, loop, hub };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = await createApp();
  const { cfg } = app;
  app.server.listen(cfg.port, cfg.host, () => {
    const w = app.worlds.active();
    console.log(`Amendment 3D ${SERVER_VERSION} listens on http://${cfg.host === '0.0.0.0' || cfg.host === '127.0.0.1' ? 'localhost' : cfg.host}:${cfg.port}  (world ${w.world}, version ${w.version}, data in ${cfg.dataDir})`);
    if (!['127.0.0.1', 'localhost', '::1'].includes(cfg.host)) console.log(`In the local network: ${Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => `http://${i.address}:${app.server.address().port}`).join(', ') || 'no address found'}`);
    if (cfg.host !== '127.0.0.1' && cfg.host !== 'localhost') console.log('WARNING: the service is open to the network and uses plain HTTP. Use a private network or an HTTPS proxy, and set A3D_SECURE_COOKIE=1 behind HTTPS.');
  });
  const stop = (code = 0) => { app.server.close(); app.server.closeAllConnections(); try { app.db.close(); } catch { /* closed */ } process.exit(code); };
  // The supervisor (server/start.js) starts the server again when it ends with the code 75.
  if (process.env.A3D_SUPERVISED) cfg.restart = () => stop(75);
  process.on('SIGINT', () => stop(0)); process.on('SIGTERM', () => stop(0));
}
