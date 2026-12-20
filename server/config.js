// Configuration. Order: defaults, then data/config.json, then environment variables.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SERVER_VERSION = '1.7.0';
export const API_VERSION = 1;

const defaults = {
  host: '127.0.0.1', // loopback only. Set A3D_HOST=0.0.0.0 to open the service to the network.
  port: 8800,
  dataDir: path.join(ROOT, 'data'),
  allowedHosts: [], // more Host header names, for example a Tailscale name
  secureCookie: false, // set to true behind HTTPS
  sessionIdleDays: 7,
  sessionMaxDays: 30,
  firstUser: '', // the name of the first account. Empty: the user name of the operating system.
  // Agents. Each agent is a command line on this computer. An advisor gets one prompt and gives one answer.
  // prompt: "stdin" sends the prompt on standard input. "arg" adds it as the last argument.
  // output: "claude-json" reads the "result" field of one JSON object. "agy-json" reads the "response" field. "text" takes the output as text.
  // The Amendment project tested these command lines by hand on 2026-12-19: claude 2.1.321, agy 1.6.1, hermes 0.23.
  // agy: at its default effort, an open suggestion takes about 2 minutes. With "--effort low" it takes about 10 seconds.
  // "tasks" gives an agent other arguments for one kind of work.
  // hermes: "-t ''" gives the agent no tools. "--safe-mode" is not possible, because it needs an explicit model.
  agents: {
    claude: { name: 'Claude', label: 'Claude Code', cmd: 'claude', args: ['-p', '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence'], prompt: 'stdin', output: 'claude-json', roles: ['advisor'] },
    agy: { name: 'Antigravity', label: 'Antigravity (agy)', cmd: 'agy', args: ['--output-format', 'json', '--mode', 'plan', '-p'], tasks: { suggest: { args: ['--output-format', 'json', '--mode', 'plan', '--effort', 'low', '-p'] } }, prompt: 'arg', output: 'agy-json', roles: ['advisor'] },
    hermes: { name: 'Hermes', label: 'Hermes', cmd: 'hermes', args: ['--ignore-rules', '-t', '', '-z'], prompt: 'arg', output: 'text', roles: ['advisor'] },
  },
  // The implementor changes code. Only Claude Code has this role.
  implementor: {
    cmd: 'claude',
    readTools: 'Read,Glob,Grep',
    writeTools: 'Read,Glob,Grep,Edit,Write,Bash',
    allowed: ['Read', 'Glob', 'Grep', 'Edit', 'Write', 'Bash(node tools/check.js:*)', 'Bash(node tools/ask.js:*)', 'Bash(node tools/brief.js:*)', 'Bash(python3 wiki/tools/reindex.py:*)', 'Bash(node --check:*)', 'Bash(node --test:*)', 'Bash(npm test:*)', 'Bash(npm run check:*)', 'Bash(git status:*)', 'Bash(git diff:*)', 'Bash(git log:*)', 'Bash(git add:*)', 'Bash(git commit:*)', 'Bash(ls:*)', 'Bash(mkdir:*)', 'Bash(cp -r worlds/:*)', 'Bash(cp -R worlds/:*)'],
    timeoutMin: 45,
  },
  agentTimeoutSec: 120,
};

const NETWORK = ['A3D_HOST', 'A3D_PORT', 'A3D_ALLOWED_HOSTS', 'A3D_SECURE_COOKIE'];
export function localEnv(file = path.join(ROOT, '.env')) {
  const out = {};
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { return out; }
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && NETWORK.includes(m[1])) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

export function loadConfig() {
  const cfg = structuredClone(defaults);
  if (process.env.A3D_DATA) cfg.dataDir = path.resolve(process.env.A3D_DATA);
  const file = path.join(cfg.dataDir, 'config.json');
  if (fs.existsSync(file)) {
    const extra = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const k of Object.keys(extra)) {
      if (k === 'agents') Object.assign(cfg.agents, extra.agents);
      else if (k === 'implementor') Object.assign(cfg.implementor, extra.implementor);
      else cfg[k] = extra[k];
    }
  }
  // The file .env in the repository can hold the four network variables. It is not in git. A variable of the process wins.
  // The server reads no other name from the file: an API key in it must not get into the environment of the server and its jobs.
  const env = { ...localEnv(), ...process.env };
  if (env.A3D_HOST) cfg.host = env.A3D_HOST;
  if (env.A3D_PORT) cfg.port = +env.A3D_PORT;
  if (env.A3D_ALLOWED_HOSTS) cfg.allowedHosts = env.A3D_ALLOWED_HOSTS.split(',').map(s => s.trim()).filter(Boolean);
  if (env.A3D_SECURE_COOKIE) cfg.secureCookie = env.A3D_SECURE_COOKIE === '1';
  if (process.env.A3D_ADMIN) cfg.firstUser = process.env.A3D_ADMIN;
  return cfg;
}
