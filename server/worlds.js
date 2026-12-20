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

export class Worlds {
  constructor(db) { this.db = db; }

  list() {
    if (!fs.existsSync(DIR)) return [];
    const out = [];
    for (const name of fs.readdirSync(DIR)) {
      if (!/^\d+$/.test(name)) continue;
      try {
        const m = JSON.parse(fs.readFileSync(path.join(DIR, name, 'manifest.json'), 'utf8'));
        if (m.world !== +name) continue;
        out.push({ world: m.world, version: String(m.version), title: String(m.title || '') });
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
