// The input record of a run (telemetry). The shell in the browser, the server and the tools import this module.
// It has no DOM and no Node API, so the browser and Node can both use it.
//
// The record holds the play only: the input of each step, the time of each step, and the events that the step returned.
// It holds nothing about the device, the browser or the person. With the seed of the run, it is sufficient to play the run
// again in Node: S = create(seed), then step(S, input[i], dt[i]) for each step i, in order (tools/replay.js).
//
// FORMAT VERSION 1
// A record is a list of parts. The shell sends each part to the server in one request. A part is one JSON object:
//   { "v": 1, "first": 600, "steps": 300, "dt": <column>, "in": { "f": <column>, "s": <column>, ... }, "ev": [[612, { "t": "near", "id": "journal" }]] }
//   v      The format version: 1.
//   first  The index of the first step of the part. The parts follow each other with no gap: first(k + 1) = first(k) + steps(k).
//   steps  The number of steps in the part. Only the last part of a record can have 0 steps.
//   dt     A column: the dt of each step, exactly as the view gave it to step().
//   in     One column for each field of the input objects. The names come from the inputs. World 8 has f, s, turn, dyaw, dpitch, run, use, aspect.
//   ev     The events that step() returned, each with the index of its step: [index, event]. The order is the order of step().
// A column has one value for each step of the part. It has one of two forms. The encoder writes the shorter form.
//   A list of entries. An entry is the value of one step, or a run [value, count] for "count" steps with the same value
//   (count is 2 or more). Example: [0, [1, 3], 0.5] is 0, 1, 1, 1, 0.5. A field that seldom changes (f, s, turn, run, use, aspect) takes little space.
//   A dictionary { "values": [...], "index": "..." } for a column with 64 different values at most. "index" has one character
//   for each step. The character is a position in DIGITS, and that position in "values" is the value of the step.
//   Example: { "values": [0.0166, 0.0167], "index": "0110" } is 0.0166, 0.0167, 0.0167, 0.0166.
//   A browser gives few different dt values (the frame times have steps of 0.1 ms), so dt takes about one character for each step.
// A value is a number, a boolean, a text of 200 characters at most, or null.
// A JSON number gives back the same double, so the record is exact. The record rounds no value.
// A value of another kind (NaN, Infinity, an object), and a field that is missing in a step, become null. -0 becomes 0, as in JSON.
// A replay gives an input object with no field for a null value. The step() functions of the worlds treat a missing field and null the same way.

export const FORMAT = 1;
// The maximum length of one part as JSON text. The server refuses a request body of more than 65536 characters.
export const PART_CHARS = 48000;
// The maximum length of all parts of one run, as JSON text: 4 MB. A run of 5 minutes needs much less.
export const RECORD_CHARS = 4 * 1024 * 1024;
// Limits for a part that the server accepts.
const MAX_STEPS = 100000, MAX_FIELDS = 32, MAX_TEXT = 200;
const FIELD = /^[A-Za-z_]\w{0,31}$/;

// A value as the record stores it.
const clean = v => (typeof v === 'number' ? (Number.isFinite(v) ? v + 0 : null) : typeof v === 'boolean' ? v : typeof v === 'string' ? v.slice(0, MAX_TEXT) : null);

// The characters of the index of a dictionary column, in the order of their positions.
export const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const permitted = v => v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= MAX_TEXT);

// A list of values as a column, in the shorter of the two forms.
export function encodeColumn(values) {
  const list = [];
  for (let i = 0; i < values.length;) {
    let k = i + 1;
    while (k < values.length && values[k] === values[i]) k++;
    list.push(k - i > 1 ? [values[i], k - i] : values[i]);
    i = k;
  }
  const seen = new Map();
  for (const v of values) { if (!seen.has(v)) { if (seen.size === DIGITS.length) return list; seen.set(v, seen.size); } }
  const dict = { values: [...seen.keys()], index: values.map(v => DIGITS[seen.get(v)]).join('') };
  return JSON.stringify(dict).length < JSON.stringify(list).length ? dict : list;
}

// A column as a list of n values. It throws an error when the column does not have n valid values.
export function decodeColumn(col, n) {
  if (col && typeof col === 'object' && !Array.isArray(col)) {
    const { values, index } = col;
    if (!Array.isArray(values) || values.length > DIGITS.length || typeof index !== 'string' || Object.keys(col).length !== 2) throw new Error('A dictionary column is not { values, index }.');
    if (!values.every(permitted)) throw new Error('A column has a value that is not permitted.');
    if (index.length !== n) throw new Error(`A column has ${index.length} values, not ${n}.`);
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      const k = DIGITS.indexOf(index[i]);
      if (k < 0 || k >= values.length) throw new Error('The index of a dictionary column has a character that is not valid.');
      out[i] = values[k];
    }
    return out;
  }
  if (!Array.isArray(col)) throw new Error('A column is not a list or a dictionary.');
  const out = [];
  for (const e of col) {
    const run = Array.isArray(e);
    const v = run ? e[0] : e, count = run ? e[1] : 1;
    if (run && (e.length !== 2 || !Number.isInteger(count) || count < 2)) throw new Error('A run in a column is not [value, count].');
    if (!permitted(v)) throw new Error('A column has a value that is not permitted.');
    if (out.length + count > n) throw new Error(`A column has more than ${n} values.`);
    for (let k = 0; k < count; k++) out.push(v);
  }
  if (out.length !== n) throw new Error(`A column has ${out.length} values, not ${n}.`);
  return out;
}

// One part from a list of steps. Each step is { input, dt, events }, with clean values.
export function encodePart(first, steps) {
  const names = [];
  for (const s of steps) for (const k of Object.keys(s.input)) if (!names.includes(k)) names.push(k);
  const cols = {};
  for (const k of names) cols[k] = encodeColumn(steps.map(s => (k in s.input ? s.input[k] : null)));
  const ev = [];
  steps.forEach((s, i) => { for (const e of s.events) ev.push([first + i, e]); });
  return { v: FORMAT, first, steps: steps.length, dt: encodeColumn(steps.map(s => s.dt)), in: cols, ev };
}

// A part as plain lists: { first, steps, dt: [...], inputs: [...], events: [[index, event], ...] }. It throws an error for a part that is not valid.
export function decodePart(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('The part is not an object.');
  if (p.v !== FORMAT) throw new Error(`The part has the format ${JSON.stringify(p.v)}. This version reads the format ${FORMAT} only.`);
  if (!Number.isInteger(p.first) || p.first < 0) throw new Error('The value "first" of the part is not valid.');
  if (!Number.isInteger(p.steps) || p.steps < 0 || p.steps > MAX_STEPS) throw new Error(`The value "steps" of the part must be from 0 to ${MAX_STEPS}.`);
  const n = p.steps, dt = decodeColumn(p.dt, n);
  if (dt.some(v => v !== null && typeof v !== 'number')) throw new Error('A dt is not a number.');
  if (!p.in || typeof p.in !== 'object' || Array.isArray(p.in)) throw new Error('The inputs of the part are not an object.');
  const names = Object.keys(p.in);
  if (names.length > MAX_FIELDS) throw new Error(`An input has more than ${MAX_FIELDS} fields.`);
  const inputs = Array.from({ length: n }, () => ({}));
  for (const k of names) {
    if (!FIELD.test(k)) throw new Error('An input field has a name that is not permitted.');
    decodeColumn(p.in[k], n).forEach((v, i) => { if (v !== null) inputs[i][k] = v; });
  }
  if (!Array.isArray(p.ev)) throw new Error('The events of the part are not a list.');
  let last = p.first;
  for (const e of p.ev) {
    if (!Array.isArray(e) || e.length !== 2 || !Number.isInteger(e[0]) || e[0] < last || e[0] >= p.first + n) throw new Error('An event has no valid step index.');
    if (!e[1] || typeof e[1] !== 'object' || Array.isArray(e[1]) || typeof e[1].t !== 'string') throw new Error('An event is not an object with a type "t".');
    last = e[0];
  }
  return { first: p.first, steps: n, dt, inputs, events: p.ev };
}

// The text of the fault of a part, or an empty text for a valid part.
export function checkPart(p) {
  try { decodePart(p); return ''; } catch (err) { return err.message; }
}

// The full record from its parts, in order: { steps, dt: [...], inputs: [...], events: [[index, event], ...] }.
export function joinParts(parts) {
  const out = { steps: 0, dt: [], inputs: [], events: [] };
  for (const p of parts) {
    const d = decodePart(p);
    if (d.first !== out.steps) throw new Error(`A part starts at the step ${d.first}, but the parts before it end at the step ${out.steps}.`);
    out.steps += d.steps;
    for (let i = 0; i < d.steps; i++) { out.dt.push(d.dt[i]); out.inputs.push(d.inputs[i]); }
    out.events.push(...d.events);
  }
  return out;
}

// The recorder. The view calls step() one time for each call of step() in core.js. cut() gives the parts to send.
export class Recorder {
  constructor(maxChars = PART_CHARS) {
    this.max = maxChars;
    this.pending = []; // the steps that are not in a part yet
    this.total = 0; // the number of steps in all parts and in "pending"
    this.seq = 0; // the sequence number of the next part
    this.closed = false; // true after the last part
  }

  // Adds one step. The recorder copies the values, so a later change to the input object has no effect.
  step(input, dt, events) {
    if (this.closed) return;
    const inp = {};
    if (input && typeof input === 'object') for (const k of Object.keys(input)) if (FIELD.test(k) && Object.keys(inp).length < MAX_FIELDS) inp[k] = clean(input[k]);
    const ev = Array.isArray(events) ? events.filter(e => e && typeof e === 'object' && typeof e.t === 'string').map(e => JSON.parse(JSON.stringify(e))) : [];
    this.pending.push({ input: inp, dt: clean(dt), events: ev });
    this.total++;
  }

  // The parts for the pending steps: [{ seq, final, part }]. Each part as JSON has "max" characters at most, if one step fits.
  // With "final", the last part closes the record. A recorder that got no step gives no part: the run has no record.
  cut(final = false) {
    if (this.closed) return [];
    const out = [];
    const first = this.total - this.pending.length;
    const split = (from, to) => {
      const part = encodePart(first + from, this.pending.slice(from, to));
      if (to - from > 1 && JSON.stringify(part).length > this.max) { const mid = from + Math.floor((to - from) / 2); split(from, mid); split(mid, to); }
      else out.push({ seq: this.seq++, final: false, part });
    };
    if (this.pending.length) split(0, this.pending.length);
    else if (final && this.total) out.push({ seq: this.seq++, final: false, part: encodePart(this.total, []) });
    this.pending = [];
    if (final) { this.closed = true; if (out.length) out[out.length - 1].final = true; }
    return out;
  }
}
