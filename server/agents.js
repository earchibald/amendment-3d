// Agents. An agent with the role "advisor" gives input on a change. It never changes code.
// An agent is a command line on this computer. The server sends one prompt and reads one answer.
// The answer is data. The server validates it and never runs it.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function extractJson(text) {
  const s = String(text || '');
  for (let i = s.indexOf('{'); i >= 0; i = s.indexOf('{', i + 1)) {
    let depth = 0, str = false, esc = false;
    for (let j = i; j < s.length; j++) {
      const c = s[j];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
      if (c === '"') str = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) {
        try { return JSON.parse(s.slice(i, j + 1)); } catch { break; }
      }
    }
  }
  return null;
}

// The start of each prompt. An advisor has no tools. With no such start, agy can try to run a command, and then it gives no text.
const TEXT_ONLY = 'Give your full answer as text in this reply. You have no tools here: do not run a command, do not read or write a file, do not search, and do not make a plan.\n\n';

export class Agents {
  constructor(cfg) {
    this.cfg = cfg;
    // Agents with no code tools run in an empty directory outside the repository.
    // A directory in the repository gives them CLAUDE.md, which is for the implementor only.
    this.sandbox = cfg.agentSandbox || path.join(os.tmpdir(), 'amendment-3d-agent-sandbox');
    fs.mkdirSync(this.sandbox, { recursive: true });
    this.busy = 0;
  }

  list() {
    return Object.entries(this.cfg.agents).map(([id, a]) => ({ id, name: a.name || a.label || id, label: a.label || id, roles: a.roles || [] }));
  }
  has(id, role) { const a = this.cfg.agents[id]; return !!a && (a.roles || []).includes(role); }

  // Sends one prompt to an agent. Resolves to { ok, text, error, ms }. "tool" is true when the agent tried to use a tool.
  // "task" names the kind of work. An agent can have other arguments for a task: tasks: { <task>: { args: [...] } }.
  // An advisor that tries to use a tool gives no text. It gets one more attempt, with a start that asks for text only.
  async ask(id, prompt, opts = {}) {
    const r = await this.once(id, TEXT_ONLY + prompt, opts);
    if (r.ok || !r.tool) return r;
    const again = await this.once(id, TEXT_ONLY + 'Your last answer was empty, because you tried to use a tool. You have no tools here. Write the answer directly.\n\n' + prompt, opts);
    return { ...again, ms: r.ms + again.ms };
  }

  once(id, prompt, { timeoutSec, task } = {}) {
    const a = this.cfg.agents[id];
    if (!a) return Promise.resolve({ ok: false, text: '', error: `Unknown agent: ${id}` });
    const args = [...((a.tasks && a.tasks[task] && a.tasks[task].args) || a.args)];
    if (a.prompt === 'arg') args.push(prompt);
    const t0 = Date.now();
    return new Promise(done => {
      let out = '', err = '', over = false;
      const finish = r => { if (over) return; over = true; clearTimeout(timer); this.busy--; done({ ...r, ms: Date.now() - t0 }); };
      this.busy++;
      let child;
      try { child = spawn(a.cmd, args, { cwd: this.sandbox, stdio: ['pipe', 'pipe', 'pipe'], env: process.env }); }
      catch (e) { return finish({ ok: false, text: '', error: e.message }); }
      const timer = setTimeout(() => { child.kill('SIGKILL'); finish({ ok: false, text: '', error: `No answer in ${timeoutSec || this.cfg.agentTimeoutSec} seconds.` }); }, (timeoutSec || this.cfg.agentTimeoutSec) * 1000);
      child.on('error', e => finish({ ok: false, text: '', error: e.code === 'ENOENT' ? `The command "${a.cmd}" is not installed on this computer.` : e.message }));
      child.stdout.on('data', d => { if (out.length < 2e6) out += d; });
      child.stderr.on('data', d => { if (err.length < 2e5) err += d; });
      child.on('close', code => {
        let text = out.trim();
        // A wrapper type names the field that holds the answer, and how the wrapper reports an error.
        const wrap = { 'claude-json': ['result', j => j.is_error], 'agy-json': ['response', j => j.status !== 'SUCCESS'] }[a.output];
        if (wrap) {
          const j = extractJson(text);
          // agy in plan mode refuses each tool. An answer with a refused tool and no text needs a prompt that asks for text only.
          if (j && j[wrap[0]] === '' && Array.isArray(j.denied_actions) && j.denied_actions.length) return finish({ ok: false, text: '', tool: true, error: `The agent tried to use a tool (${j.denied_actions.map(d => d.display_name || d.action).join(', ')}) and gave no text. Ask for text only.` });
          if (j && typeof j[wrap[0]] === 'string') { if (wrap[1](j)) return finish({ ok: false, text: '', error: String(j[wrap[0]] || j.error || `The agent reported the status ${j.status}.`).slice(0, 500) }); text = j[wrap[0]].trim(); }
        }
        if (code !== 0 && !text) return finish({ ok: false, text: '', error: (err.trim() || `The command ended with code ${code}.`).slice(-500) });
        finish({ ok: !!text, text, error: text ? '' : 'The agent gave an empty answer.' });
      });
      child.stdin.on('error', () => {});
      if (a.prompt === 'stdin') child.stdin.end(prompt); else child.stdin.end();
    });
  }

  // Asks an agent for one JSON object. An answer with no JSON object gets one more attempt.
  // On a failure, "raw" holds the start of the answer, for the record.
  async askJson(id, prompt, opts) {
    let r;
    for (let n = 0; n < 2; n++) {
      r = await this.ask(id, n ? prompt + '\n\nYour last answer held no JSON object. Reply with the JSON object only.' : prompt, opts);
      if (!r.ok) return { ...r, json: null };
      const json = extractJson(r.text);
      if (json) return { ...r, json };
    }
    return { ...r, ok: false, json: null, raw: r.text.slice(0, 300), error: 'The answer of the agent holds no JSON object.' };
  }
}
