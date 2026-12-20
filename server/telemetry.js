// The input records of the runs (telemetry). The browser sends a record in parts during the run and at its end.
// The format of a part is in public/telemetry.js. The server checks each part and stores it as it is.
// A record is a record only: it decides nothing about the run.
import { FORMAT, RECORD_CHARS, checkPart } from '../public/telemetry.js';

// After its end, a run accepts parts for this time. The last part can arrive after the report of the end.
export const GRACE_MS = 120e3;

const COLS = 'r.*, u.username, t.format AS t_format, t.version AS t_version, t.state AS t_state, t.parts AS t_parts, t.steps AS t_steps, t.bytes AS t_bytes, t.updated_at AS t_updated';
const FROM = 'FROM runs r JOIN users u ON u.id = r.user_id LEFT JOIN run_telemetry t ON t.run_id = r.id';

export class Telemetry {
  // "cap" is the size limit of one record. A test can set a smaller value.
  constructor({ db, worlds }) { this.db = db; this.worlds = worlds; this.cap = RECORD_CHARS; }

  header(runId) { return this.db.prepare('SELECT * FROM run_telemetry WHERE run_id = ?').get(runId) || null; }

  // Adds one part to the record of a run. body: { seq, final, part }. Only the owner of the run can add a part.
  add(userId, runId, body) {
    const run = this.db.prepare('SELECT * FROM runs WHERE id = ? AND user_id = ?').get(runId, userId);
    if (!run) return { code: 404, error: 'Not found.' };
    if (run.status === 'abandoned') return { code: 409, error: 'This run was abandoned. Its record is closed.' };
    if (run.status === 'over' && Date.now() - (run.ended_at || 0) > GRACE_MS) return { code: 409, error: `This run ended more than ${GRACE_MS / 1000} seconds ago. Its record is closed.` };
    const seq = body.seq, part = body.part, final = body.final === true;
    if (!Number.isInteger(seq) || seq < 0) return { code: 400, error: 'The sequence number "seq" must be an integer from 0.' };
    const fault = checkPart(part);
    if (fault) return { code: 400, error: `The part is not valid: ${fault}` };
    const text = JSON.stringify(part);
    let h = this.header(runId);
    if (h && seq < h.parts) {
      // A repeated part: the browser did not get the answer, and it sent the part again. The same data is not an error.
      const old = this.db.prepare('SELECT data FROM run_telemetry_parts WHERE run_id = ? AND seq = ?').get(runId, seq);
      return old && old.data === text ? { ok: true, duplicate: true, ...this.state(h) } : { code: 409, error: `The part ${seq} is already stored, with other data.` };
    }
    if (h && h.state === 'complete') return { code: 409, error: 'The record of this run is complete.' };
    if (h && h.state === 'capped') return { code: 413, error: this.capText() };
    const expected = h ? h.parts : 0;
    if (seq !== expected) return { code: 409, error: `A part is missing. The server expects the part ${expected}, not ${seq}.`, expected };
    if (part.first !== (h ? h.steps : 0)) return { code: 409, error: `The part starts at the step ${part.first}, but the record has ${h ? h.steps : 0} steps.` };
    if (part.steps === 0 && !final) return { code: 400, error: 'Only the last part can have no steps.' };
    const now = Date.now();
    if ((h ? h.bytes : 0) + text.length > this.cap) {
      if (h) this.db.prepare("UPDATE run_telemetry SET state = 'capped', updated_at = ? WHERE run_id = ?").run(now, runId);
      return { code: 413, error: this.capText() };
    }
    this.db.prepare('BEGIN').run();
    try {
      if (!h) {
        const w = this.worlds.list().find(x => x.world === run.world);
        this.db.prepare('INSERT INTO run_telemetry (run_id, world, version, seed, format, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(runId, run.world, w ? w.version : '', run.seed, FORMAT, now, now);
      }
      this.db.prepare('INSERT INTO run_telemetry_parts (run_id, seq, first, steps, data, at) VALUES (?, ?, ?, ?, ?, ?)').run(runId, seq, part.first, part.steps, text, now);
      this.db.prepare('UPDATE run_telemetry SET parts = parts + 1, steps = steps + ?, bytes = bytes + ?, state = ?, updated_at = ? WHERE run_id = ?').run(part.steps, text.length, final ? 'complete' : 'open', now, runId);
      this.db.prepare('COMMIT').run();
    } catch (err) {
      this.db.prepare('ROLLBACK').run();
      throw err;
    }
    h = this.header(runId);
    return { ok: true, ...this.state(h) };
  }

  capText() { return `The record of this run reached the limit of ${+(this.cap / 1048576).toFixed(2)} MB. The server keeps the parts that it has, and it takes no more parts for this run.`; }
  state(h) { return { parts: h.parts, steps: h.steps, bytes: h.bytes, state: h.state }; }

  shape(r) {
    return {
      id: r.id, user: r.username, number: r.number, world: r.world, seed: r.seed, status: r.status, reason: r.reason, summary: JSON.parse(r.summary || '{}'), createdAt: r.created_at, endedAt: r.ended_at,
      record: r.t_format === null || r.t_format === undefined ? null : { format: r.t_format, version: r.t_version, state: r.t_state, parts: r.t_parts, steps: r.t_steps, bytes: r.t_bytes, updatedAt: r.t_updated },
    };
  }

  // The runs, newest first, with the facts of their records. "user" limits the list to one user name.
  list({ limit = 50, user = '' } = {}) {
    const n = Math.max(1, Math.min(500, +limit || 50));
    const sql = `SELECT ${COLS} ${FROM} ${user ? 'WHERE u.username = ?' : ''} ORDER BY r.id DESC LIMIT ?`;
    return this.db.prepare(sql).all(...(user ? [String(user), n] : [n])).map(r => this.shape(r));
  }

  // One run, with its record, or null. "record.data" is the list of the parts, in order.
  get(runId) {
    const r = this.db.prepare(`SELECT ${COLS} ${FROM} WHERE r.id = ?`).get(runId);
    if (!r) return null;
    const run = this.shape(r);
    if (run.record) run.record.data = this.db.prepare('SELECT data FROM run_telemetry_parts WHERE run_id = ? ORDER BY seq').all(runId).map(p => JSON.parse(p.data));
    return run;
  }
}
