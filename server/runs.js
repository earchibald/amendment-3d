// Runs. A run is one visit to the world. The simulation of a run is in the browser, because the world has no secret.
// The server stores which world a run used, when the run started and how it ended.
import crypto from 'node:crypto';
import { audit } from './db.js';

const num = (v, max) => (Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0);

export class Runs {
  constructor({ db, worlds }) { this.db = db; this.worlds = worlds; this.onOver = null; }

  shape(r) {
    return r ? { id: r.id, number: r.number, world: r.world, seed: r.seed, status: r.status, reason: r.reason, summary: JSON.parse(r.summary), createdAt: r.created_at, endedAt: r.ended_at } : null;
  }
  get(id) { return this.shape(this.db.prepare('SELECT * FROM runs WHERE id = ?').get(id)); }
  latest(userId) { return this.shape(this.db.prepare('SELECT * FROM runs WHERE user_id = ? ORDER BY id DESC LIMIT 1').get(userId)); }
  list(userId, limit = 30) { return this.db.prepare('SELECT * FROM runs WHERE user_id = ? ORDER BY id DESC LIMIT ?').all(userId, limit).map(r => this.shape(r)); }
  count(userId) { return this.db.prepare("SELECT COUNT(*) AS n FROM runs WHERE user_id = ? AND status = 'over'").get(userId).n; }

  // Starts a run in the active world. A run that did not end becomes "abandoned".
  start(userId) {
    this.db.prepare("UPDATE runs SET status = 'abandoned', ended_at = ? WHERE user_id = ? AND status = 'active'").run(Date.now(), userId);
    const world = this.worlds.active().world;
    const number = this.db.prepare('SELECT COALESCE(MAX(number), 0) + 1 AS n FROM runs WHERE user_id = ?').get(userId).n;
    const seed = crypto.randomInt(1, 2 ** 31 - 1);
    const id = Number(this.db.prepare('INSERT INTO runs (user_id, number, world, seed, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(userId, number, world, seed, 'active', Date.now()).lastInsertRowid);
    return this.get(id);
  }

  // Ends a run. The browser reports the ending. The report is a record only: it gives no reward and decides nothing.
  end(userId, id, body) {
    const r = this.db.prepare('SELECT * FROM runs WHERE id = ? AND user_id = ?').get(id, userId);
    if (!r) return { code: 404, error: 'Not found.' };
    if (r.status !== 'active') return { code: 409, error: 'This run is not active.' };
    const reason = String(body.reason || '').replace(/[^\w-]/g, '').slice(0, 40) || 'exit';
    const summary = { seconds: +num(body.seconds, 1e6).toFixed(2), metres: +num(body.metres, 1e6).toFixed(2) };
    this.db.prepare("UPDATE runs SET status = 'over', reason = ?, summary = ?, ended_at = ? WHERE id = ?").run(reason, JSON.stringify(summary), Date.now(), id);
    audit(this.db, userId, 'run.end', `run ${r.number} in world ${r.world}: ${reason}, ${summary.seconds} s, ${summary.metres} m`);
    const run = this.get(id);
    return { ok: true, run, change: this.onOver ? this.onOver(userId, run) : null };
  }
}
