// Worlds are dynamic assets. Each directory worlds/<n>/ holds one world: its definition, its simulation and its view.
// The server core does not change when a world is added.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT } from './config.js';
import { getSetting, setSetting, audit } from './db.js';

const DIR = path.join(ROOT, 'worlds');
// Files that the browser may read.
const PUBLIC = /^(view\.js|view\.css|core\.js|notes\.json|manifest\.json|[\w-]+\.js|assets\/[\w.-]+\.(png|svg|jpg|webp|woff2|mp3|ogg|json|css|js|glb))$/;
const EVOLUTION = path.join(ROOT, 'docs', 'EVOLUTION.md');

// Makes a text short: at most about "max" characters, cut at the end of a sentence when possible.
export function shorten(text, max = 300) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const head = s.slice(0, max + 1);
  let cut = -1;
  for (const m of head.matchAll(/[.!?](?=\s)/g)) cut = m.index;
  if (cut >= max / 3) return head.slice(0, cut + 1);
  const space = head.lastIndexOf(' ', max - 1);
  return (space > max / 3 ? head.slice(0, space) : head.slice(0, max - 1)).replace(/[\s,;:]+$/, '') + '…';
}

// Reads the table "Version history" of docs/EVOLUTION.md. For each world, the "Content" cell of the first row of that world tells what the world brought.
// The result maps a world number to a short text. A missing or malformed document gives an empty map. This function never throws.
export function historyChanges(md) {
  const out = new Map();
  try {
    const lines = String(md || '').replace(/\r/g, '').split('\n');
    const start = lines.findIndex(l => /^#{1,6}\s+version history\s*$/i.test(l.trim()));
    if (start < 0) return out;
    const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    let cols = null;
    for (const l of lines.slice(start + 1)) {
      if (/^#{1,6}\s/.test(l.trim())) break;
      if (!/^\s*\|.*\|\s*$/.test(l)) { if (cols) break; continue; }
      const row = cells(l);
      if (row.every(c => /^:?-*:?$/.test(c))) continue;
      if (!cols) {
        const find = re => row.findIndex(c => re.test(c));
        cols = { world: find(/^world$/i), content: find(/^content$/i) };
        if (cols.world < 0) cols.world = 1;
        if (cols.content < 0) cols.content = row.length - 1;
        continue;
      }
      const n = Number.parseInt(row[cols.world], 10), text = row[cols.content] || '';
      if (!Number.isInteger(n) || out.has(n) || !text) continue;
      // "Change 4: ..." and "Issue 1: ..." name the request. The summary keeps the content only.
      const plain = text.replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/^(change|issue)\s+\d+\s*:\s*/i, '');
      if (plain) out.set(n, shorten(plain[0].toUpperCase() + plain.slice(1)));
    }
  } catch { /* a malformed document gives no summary */ }
  return out;
}

export class Worlds {
  constructor(db) { this.db = db; this.history = { at: -1, map: new Map() }; }

  // The summaries from the version history. The server reads the document again only when it changed.
  changes() {
    try {
      const at = fs.existsSync(EVOLUTION) ? fs.statSync(EVOLUTION).mtimeMs : 0;
      if (at !== this.history.at) this.history = { at, map: at ? historyChanges(fs.readFileSync(EVOLUTION, 'utf8')) : new Map() };
    } catch { this.history = { at: -1, map: new Map() }; }
    return this.history.map;
  }

  // Each world has "change": a short text about what the world brought. The source is the field "change" of the manifest,
  // else the version history in docs/EVOLUTION.md, else the title.
  list() {
    if (!fs.existsSync(DIR)) return [];
    const out = [];
    const history = this.changes();
    for (const name of fs.readdirSync(DIR)) {
      if (!/^\d+$/.test(name)) continue;
      try {
        const m = JSON.parse(fs.readFileSync(path.join(DIR, name, 'manifest.json'), 'utf8'));
        if (m.world !== +name) continue;
        const title = String(m.title || '');
        const own = typeof m.change === 'string' ? shorten(m.change) : '';
        out.push({ world: m.world, version: String(m.version), title, change: own || history.get(m.world) || title });
      } catch { /* a directory with no valid manifest is not a world */ }
    }
    return out.sort((a, b) => a.world - b.world);
  }

  active() {
    const all = this.list();
    const want = getSetting(this.db, 'active_world');
    const hit = all.find(r => r.world === want);
    if (hit) return hit;
    if (!all.length) throw new Error('No world is installed in worlds/.');
    // The first start takes the newest world.
    const last = all[all.length - 1];
    setSetting(this.db, 'active_world', last.world);
    return last;
  }

  notes(n) { return JSON.parse(fs.readFileSync(path.join(DIR, String(n), 'notes.json'), 'utf8')); }

  // The path of a file that the browser may read, or null.
  publicFile(n, rel) {
    if (!/^\d+$/.test(String(n)) || !PUBLIC.test(rel)) return null;
    const file = path.join(DIR, String(n), rel);
    return file.startsWith(DIR + path.sep) && fs.existsSync(file) ? file : null;
  }

  // The gate: a child process checks the world. A crash or an endless loop cannot stop the server.
  gate(n) {
    return new Promise(done => {
      const child = spawn(process.execPath, [path.join(ROOT, 'tools', 'check.js'), String(n), '200', '--json'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '', err = '';
      const timer = setTimeout(() => child.kill('SIGKILL'), 120e3);
      child.stdout.on('data', d => { out += d; });
      child.stderr.on('data', d => { err += d; });
      child.on('close', code => {
        clearTimeout(timer);
        let report = null;
        try { report = JSON.parse(out.trim().split('\n').pop()); } catch { /* no report */ }
        const faults = report && report.errors && report.errors.length ? report.errors.join(' ') : '';
        done({ ok: code === 0 && !!report && report.ok === true, report, error: code === 0 ? '' : (faults || err.trim().slice(-1500) || `The check ended with code ${code}.`) });
      });
      child.on('error', e => { clearTimeout(timer); done({ ok: false, report: null, error: e.message }); });
    });
  }

  async activate(n, userId, ip) {
    if (!this.list().some(r => r.world === n)) return { ok: false, error: `World ${n} is not installed.` };
    const gate = await this.gate(n);
    if (!gate.ok) { audit(this.db, userId, 'world.gate.fail', `world ${n}: ${gate.error || JSON.stringify(gate.report)}`, ip); return { ok: false, error: 'The gate failed.', gate }; }
    const before = this.active().world;
    if (before !== n) setSetting(this.db, 'previous_world', before);
    setSetting(this.db, 'active_world', n);
    audit(this.db, userId, 'world.activate', `world ${before} -> ${n}`, ip);
    return { ok: true, gate, before };
  }
}
