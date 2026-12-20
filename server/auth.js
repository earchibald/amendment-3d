// Accounts, passwords and sessions.
import crypto from 'node:crypto';
import os from 'node:os';
import { audit } from './db.js';

const N = 32768, R = 8, P = 1, KEYLEN = 32;
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw.normalize('NFKC'), salt, KEYLEN, { N, r: R, p: P, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt);
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`;
}
export async function verifyPassword(pw, stored) {
  const [alg, n, r, p, salt, key] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const want = Buffer.from(key, 'base64');
  const got = await new Promise((ok, no) => crypto.scrypt(pw.normalize('NFKC'), Buffer.from(salt, 'base64'), want.length, { N: +n, r: +r, p: +p, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));
  return crypto.timingSafeEqual(got, want);
}

export const PASSWORD_RULES = [
  'At least 12 characters.',
  'At least one letter and at least one character that is not a letter.',
  'Not your user name, and not a common password.',
  'Not the same as your current password.',
];
const COMMON = ['password', '123456', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou', 'amendment', 'adventurer', 'abc123', 'changeme'];
// Returns a list of problems. An empty list means that the password is acceptable.
export function passwordProblems(username, pw, current) {
  const out = [];
  if (typeof pw !== 'string') return ['Enter a password.'];
  if (pw.length < 12) out.push('Use at least 12 characters.');
  if (pw.length > 200) out.push('Use at most 200 characters.');
  if (!/\p{L}/u.test(pw) || !/[^\p{L}]/u.test(pw)) out.push('Use at least one letter and at least one character that is not a letter.');
  const low = pw.toLowerCase();
  if (username && low.includes(username.toLowerCase())) out.push('Do not put your user name in the password.');
  if (COMMON.some(c => low.replace(/[^a-z0-9]/g, '').replace(/\d+$/, '') === c || low === c)) out.push('This password is too common.');
  if (new Set(pw).size < 5) out.push('Use more different characters.');
  if (current !== undefined && pw === current) out.push('The new password must be different from the current password.');
  return out;
}

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const token = () => crypto.randomBytes(32).toString('base64url');
export const KEY_MARK = 'a3k_';

export class Auth {
  constructor(db, cfg) {
    this.db = db; this.cfg = cfg;
    this.fails = new Map(); // key -> { n, until }
    this.dummy = null;
  }

  // The first start creates the first account. Its name is the user name of the operating system, or the value of A3D_ADMIN.
  // Its password is the user name, and the first sign-in forces a change.
  async seed() {
    if (this.db.prepare('SELECT COUNT(*) AS n FROM users').get().n) return;
    let name = this.cfg.firstUser || '';
    if (!name) { try { name = os.userInfo().username; } catch { name = ''; } }
    name = String(name).toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 64) || 'adventurer';
    await this.createUser(name, ['user', 'admin']);
    audit(this.db, null, 'seed', `Created the first account: ${name}. A password change is required at the first sign-in.`);
    console.log(`[auth] created the first account "${name}". Its password is the user name. The first sign-in requires a new password.`);
  }

  // A new account has its user name as the password, and the first sign-in forces a change.
  async createUser(username, roles = ['user']) {
    const name = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{1,63}$/.test(name)) return { error: 'A user name has 2 to 64 characters: letters, digits, point, hyphen or underscore.' };
    if (this.db.prepare('SELECT 1 FROM users WHERE username = ?').get(name)) return { error: 'This user name exists.' };
    const id = Number(this.db.prepare('INSERT INTO users (username, pw_hash, roles, must_change, created_at) VALUES (?, ?, ?, 1, ?)').run(name, await hashPassword(name), roles.join(','), Date.now()).lastInsertRowid);
    return { ok: true, id, username: name };
  }
  // An administrator gives an account its first password again. All sessions of the account end.
  async resetUser(id) {
    const u = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!u) return { error: 'Not found.' };
    this.db.prepare('UPDATE users SET pw_hash = ?, must_change = 1 WHERE id = ?').run(await hashPassword(u.username), id);
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    return { ok: true, username: u.username };
  }
  listUsers() { return this.db.prepare('SELECT id, username, roles, must_change, created_at FROM users ORDER BY id').all().map(u => ({ id: u.id, username: u.username, roles: u.roles.split(','), mustChange: !!u.must_change, createdAt: u.created_at })); }

  limited(key) {
    const f = this.fails.get(key);
    return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0;
  }
  fail(key) {
    const f = this.fails.get(key) || { n: 0, until: 0 };
    f.n++;
    if (f.n >= 5) f.until = Date.now() + Math.min(15 * 60e3, 30e3 * 2 ** (f.n - 5));
    this.fails.set(key, f);
    if (this.fails.size > 5000) this.fails.clear();
  }

  async login(username, password, ip, ua) {
    const name = String(username || '').trim().toLowerCase().slice(0, 64);
    const key = `${ip}|${name}`;
    const wait = this.limited(key) || this.limited(`ip|${ip}`);
    if (wait) return { error: 'locked', wait };
    const user = this.db.prepare('SELECT * FROM users WHERE username = ?').get(name);
    if (!this.dummy) this.dummy = await hashPassword(token());
    // An unknown user costs the same time as a known user.
    const ok = await verifyPassword(String(password || '').slice(0, 300), user ? user.pw_hash : this.dummy).catch(() => false);
    if (!user || !ok) {
      this.fail(key); this.fail(`ip|${ip}`);
      audit(this.db, user ? user.id : null, 'login.fail', name, ip);
      return { error: 'invalid' };
    }
    this.fails.delete(key);
    audit(this.db, user.id, 'login', '', ip);
    return { user, ...this.open(user.id, ua) };
  }

  open(userId, ua) {
    const t = token(), csrf = token();
    this.db.prepare('INSERT INTO sessions (id, user_id, csrf, created_at, last_seen, ua) VALUES (?, ?, ?, ?, ?, ?)').run(sha(t), userId, csrf, Date.now(), Date.now(), String(ua || '').slice(0, 200));
    return { token: t, csrf };
  }

  // Finds the session of a cookie token. Old sessions are removed.
  session(t) {
    if (!t) return null;
    const s = this.db.prepare('SELECT s.*, u.username, u.roles, u.must_change, u.prefs FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?').get(sha(t));
    if (!s) return null;
    const now = Date.now(), day = 864e5;
    if (now - s.last_seen > this.cfg.sessionIdleDays * day || now - s.created_at > this.cfg.sessionMaxDays * day) {
      this.db.prepare('DELETE FROM sessions WHERE id = ?').run(s.id);
      return null;
    }
    if (now - s.last_seen > 60e3) this.db.prepare('UPDATE sessions SET last_seen = ? WHERE id = ?').run(now, s.id);
    return { sid: s.id, csrf: s.csrf, user: { id: s.user_id, username: s.username, roles: s.roles.split(','), mustChange: !!s.must_change, prefs: JSON.parse(s.prefs || '{}') } };
  }

  /* ---------- API keys ---------- */
  // A key is the marker "amk_" and 32 random bytes. The database holds its SHA-256 and its first 8 characters only.
  // The full key leaves the server one time, in the answer to the create or regenerate request. No later request can get it.
  keyShape(r) { return { id: r.id, name: r.name, prefix: r.prefix, createdAt: r.created_at, lastUsedAt: r.last_used_at, revokedAt: r.revoked_at }; }
  listKeys(userId) { return this.db.prepare('SELECT * FROM api_keys WHERE user_id = ? ORDER BY id DESC LIMIT 100').all(userId).map(r => this.keyShape(r)); }
  insertKey(userId, name) {
    const key = KEY_MARK + token();
    const id = Number(this.db.prepare('INSERT INTO api_keys (user_id, name, key_hash, prefix, created_at) VALUES (?, ?, ?, ?, ?)').run(userId, name, sha(key), key.slice(0, KEY_MARK.length + 4), Date.now()).lastInsertRowid);
    return { ok: true, key, item: this.keyShape(this.db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id)) };
  }
  createKey(userId, name, ip) {
    name = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!name) return { error: 'Give the key a name.' };
    if (this.db.prepare('SELECT COUNT(*) AS n FROM api_keys WHERE user_id = ? AND revoked_at IS NULL').get(userId).n >= 20) return { error: 'There are 20 active keys. Revoke a key first.' };
    const r = this.insertKey(userId, name);
    audit(this.db, userId, 'apikey.create', `key "${name}" (${r.item.prefix})`, ip);
    return r;
  }
  revokeKey(userId, id, ip) {
    const k = this.db.prepare('SELECT * FROM api_keys WHERE id = ? AND user_id = ?').get(id, userId);
    if (!k) return { code: 404, error: 'Not found.' };
    if (k.revoked_at) return { code: 409, error: 'This key is revoked.' };
    this.db.prepare('UPDATE api_keys SET revoked_at = ? WHERE id = ?').run(Date.now(), id);
    audit(this.db, userId, 'apikey.revoke', `key "${k.name}" (${k.prefix})`, ip);
    return { ok: true };
  }
  // One step: the old key stops, and a new key with the same name starts.
  regenerateKey(userId, id, ip) {
    const k = this.db.prepare('SELECT * FROM api_keys WHERE id = ? AND user_id = ?').get(id, userId);
    if (!k) return { code: 404, error: 'Not found.' };
    if (k.revoked_at) return { code: 409, error: 'This key is revoked. Create a new key.' };
    this.db.exec('BEGIN');
    try {
      this.db.prepare('UPDATE api_keys SET revoked_at = ? WHERE id = ?').run(Date.now(), id);
      const r = this.insertKey(userId, k.name);
      this.db.exec('COMMIT');
      audit(this.db, userId, 'apikey.regenerate', `key "${k.name}" (${k.prefix} -> ${r.item.prefix})`, ip);
      return r;
    } catch (err) { this.db.exec('ROLLBACK'); throw err; }
  }
  // Finds the user of an "Authorization: Bearer" key. The result has the form of a cookie session, with no session id and no CSRF token.
  keySession(key) {
    key = String(key || '');
    if (!key.startsWith(KEY_MARK) || key.length > 200) return null;
    const want = Buffer.from(sha(key), 'hex');
    let hit = null;
    // The prefix finds the candidates. The comparison of the hashes takes the same time for each candidate.
    for (const r of this.db.prepare('SELECT k.*, u.username, u.roles, u.must_change, u.prefs FROM api_keys k JOIN users u ON u.id = k.user_id WHERE k.prefix = ?').all(key.slice(0, KEY_MARK.length + 4))) {
      const have = Buffer.from(r.key_hash, 'hex');
      if (have.length === want.length && crypto.timingSafeEqual(have, want)) hit = r;
    }
    if (!hit || hit.revoked_at) return null;
    this.db.prepare('UPDATE api_keys SET last_used_at = ? WHERE id = ?').run(Date.now(), hit.id);
    return { sid: null, csrf: null, key: { id: hit.id, name: hit.name, prefix: hit.prefix }, user: { id: hit.user_id, username: hit.username, roles: hit.roles.split(','), mustChange: !!hit.must_change, prefs: JSON.parse(hit.prefs || '{}') } };
  }

  logout(sid) { this.db.prepare('DELETE FROM sessions WHERE id = ?').run(sid); }
  logoutOthers(userId, sid) { return this.db.prepare('DELETE FROM sessions WHERE user_id = ? AND id <> ?').run(userId, sid).changes; }

  // Changes the password, ends all other sessions and gives the current browser a new session.
  async changePassword(userId, current, next, again, ip, ua) {
    const user = this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const key = `pw|${userId}`;
    const wait = this.limited(key);
    if (wait) return { problems: [`Too many attempts. Wait ${wait} seconds.`] };
    if (!(await verifyPassword(String(current || ''), user.pw_hash).catch(() => false))) { this.fail(key); return { problems: ['The current password is not correct.'] }; }
    if (next !== again) return { problems: ['The two entries of the new password are not the same.'] };
    const problems = passwordProblems(user.username, next, current);
    if (problems.length) return { problems };
    this.db.prepare('UPDATE users SET pw_hash = ?, must_change = 0, pw_changed_at = ? WHERE id = ?').run(await hashPassword(next), Date.now(), userId);
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    audit(this.db, userId, 'password.change', '', ip);
    return { ok: true, ...this.open(userId, ua) };
  }
}
