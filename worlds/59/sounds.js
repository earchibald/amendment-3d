// The recorded sounds of the world (world 59). Each one is a sound file in ./assets/, made with ElevenLabs from a text.
// The table ./assets/sounds.json names each sound: its number of takes, its level, its loop points and the text that made it.
// The view asks for a sound by its name. While a file did not load, or when a device cannot decode it, the answer is "no",
// and the view makes the sound with the Web Audio API as before world 59. Thus a missing file never stops a run.
//   const rec = makeRecorded(import.meta.url);
//   rec.play(context, 'dull', node, { level: 1 })     one shot. Returns its nodes, or null.
//   rec.buffer(context, 'hum_loop')                    the buffer and the loop points for a loop that the view controls, or null.
export function makeRecorded(base) {
  const raw = new Map(), bufs = new Map(), last = new Map();
  let table = null, owner = null;
  const file = (name, k) => new URL(`./assets/snd-${name}-${k}.mp3`, base);
  const load = async () => {
    try {
      const r = await fetch(new URL('./assets/sounds.json', base), { credentials: 'same-origin' });
      if (!r.ok) return;
      const t = (await r.json()).sounds || {};
      table = t;
      await Promise.all(Object.entries(t).flatMap(([name, s]) => Array.from({ length: s.takes }, async (_, k) => {
        try { const f = await fetch(file(name, k + 1), { credentials: 'same-origin' }); if (f.ok) { raw.set(`${name}-${k + 1}`, await f.arrayBuffer()); early(); } } catch { /* the sound stays a made one */ }
      })));
    } catch { /* no table: each sound stays a made one */ }
  };
  load();
  // A buffer belongs to no context, so the files are decoded when they arrive, before the first sound of a run. A device with no such decoder waits for ready().
  let off = null;
  function early() {
    try { off = off || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100); decodeAll(off); } catch { /* ready() decodes later */ }
  }
  // Decodes each file that is here and not decoded. The view calls this each time it gets its context.
  function ready(a) { owner = a; decodeAll(a); }
  function decodeAll(a) {
    for (const [key, data] of raw) {
      if (bufs.has(key)) continue;
      bufs.set(key, null);
      try { a.decodeAudioData(data.slice(0), b => bufs.set(key, b), () => {}); } catch { /* this device cannot decode the file */ }
    }
  }
  // A take of a sound that is decoded: not the same one two times in a row, if the sound has more takes.
  function pick(a, name) {
    if (!table || !table[name]) return 0;
    ready(a);
    const have = [];
    for (let k = 1; k <= table[name].takes; k++) if (bufs.get(`${name}-${k}`)) have.push(k);
    if (!have.length) return 0;
    const other = have.length > 1 ? have.filter(k => k !== last.get(name)) : have;
    const k = other[Math.floor(Math.random() * other.length)];
    last.set(name, k);
    return k;
  }
  const has = (a, name) => { if (!table || !table[name]) return false; ready(a); for (let k = 1; k <= table[name].takes; k++) if (bufs.get(`${name}-${k}`)) return true; return false; };
  // One shot. "to" is the node that gets the sound. The options:
  //   level    a factor for the level of the table (default 1)
  //   rate     the speed, and thus the pitch (default 1). Without "exact", each shot also gets a small random change, so a sound that repeats is not a machine.
  //   lowpass  the frequency of a low-pass filter, for a sound that is far or behind
  //   pan      -1 (left) to 1 (right)
  //   after    seconds before the start
  //   seconds  the sound stops after this time, with a fade. A sound that is too short plays its middle again.
  //   take     a take number from pick(), to play the same take again
  // The chain is: source, filter, envelope, level, pan. The result has the nodes "lp", "g" (level) and "pan", so the view can move them while the sound plays.
  function play(a, name, to, o = {}) {
    try {
      const k = o.take || pick(a, name);
      if (!k) return null;
      const S = table[name], buf = bufs.get(`${name}-${k}`);
      if (!buf) return null;
      const t = a.currentTime + (o.after || 0), rate = (o.rate || 1) * (o.exact || S.exact ? 1 : 0.97 + Math.random() * 0.06);
      const src = a.createBufferSource(), env = a.createGain(), g = a.createGain();
      src.buffer = buf; src.playbackRate.value = rate;
      let head = src, lp = null, pan = null;
      if (Number.isFinite(o.lowpass) && o.lowpass > 0) { lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lowpass; head.connect(lp); head = lp; }
      head.connect(env).connect(g);
      g.gain.value = Math.max(0, S.level * (Number.isFinite(o.level) ? o.level : 1));
      if (Number.isFinite(o.pan) && typeof a.createStereoPanner === 'function') { pan = a.createStereoPanner(); pan.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(pan).connect(to); } else g.connect(to);
      const long = buf.duration / rate;
      if (o.seconds > 0) {
        const fade = Math.min(0.3, o.seconds / 4);
        if (o.seconds > long && long > 1.2) { src.loop = true; src.loopStart = 0.3; src.loopEnd = buf.duration - 0.3; }
        env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(1, t + Math.min(0.05, fade));
        env.gain.setValueAtTime(1, t + Math.max(0.05, o.seconds - fade)); env.gain.linearRampToValueAtTime(0.0001, t + o.seconds);
        src.start(t); src.stop(t + o.seconds + 0.05);
      } else src.start(t);
      return { src, lp, g, pan, level: S.level, until: t + (o.seconds > 0 ? o.seconds : long) };
    } catch { return null; }
  }
  // The buffer of a loop, with its loop points in seconds and its level. The file holds the start of the loop again after its end,
  // so the two loop points are in sound, and the padding of the MP3 format makes no gap.
  function buffer(a, name) {
    const k = pick(a, name);
    if (!k) return null;
    const S = table[name], buf = bufs.get(`${name}-${k}`);
    return buf ? { buf, level: S.level, loopStart: S.loop ? S.loop[0] : 0, loopEnd: S.loop ? S.loop[1] : buf.duration } : null;
  }
  return { ready, pick, has, play, buffer };
}
