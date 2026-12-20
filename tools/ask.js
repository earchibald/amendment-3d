#!/usr/bin/env node
// Asks an advisor (claude, agy, hermes) for text, from a job of the implementor. Usage:
//   node tools/ask.js <advisor> "<prompt>"
//   node tools/ask.js <advisor> --file <path of a text file with the prompt>
//   node tools/ask.js <advisor> < prompt.txt
// The tool sends the request to the server on HTTP. The server runs the advisor with no code tools, in an empty directory,
// and writes an audit row. The tool prints the answer of the advisor and nothing else.
// The server gives each job a token in the environment variable A3D_JOB_TOKEN. The token stops with the job.
// Thus this tool works only in a job that the server started (the Chat tab or a change in the queue).
// An answer can take 4 minutes. Give the command a time limit of 5 minutes.
import fs from 'node:fs';

const USAGE = 'Usage:\n  node tools/ask.js <advisor> "<prompt>"\n  node tools/ask.js <advisor> --file <path>\n  node tools/ask.js <advisor> < prompt.txt\nThe advisors are claude, agy and hermes, unless the administrator turned one off.';
const fail = text => { console.error(text); process.exit(1); };

const [agent, ...rest] = process.argv.slice(2);
if (!agent || agent.startsWith('-')) fail(USAGE);
let prompt = '';
try {
  if (rest[0] === '--file') prompt = fs.readFileSync(rest[1] || '', 'utf8');
  else if (rest.length) prompt = rest.join(' ');
  else if (!process.stdin.isTTY) prompt = fs.readFileSync(0, 'utf8');
} catch (err) { fail(`The prompt is not readable: ${err.message}`); }
if (!prompt.trim()) fail(USAGE);

const token = process.env.A3D_JOB_TOKEN;
if (!token) fail('The environment variable A3D_JOB_TOKEN is not set. This tool works only in a job that the Amendment 3D server started.');
const base = (process.env.A3D_URL || 'http://127.0.0.1:8800').replace(/\/+$/, '');

let res, out = {};
try {
  res = await fetch(base + '/api/v1/job/ask', {
    method: 'POST', signal: AbortSignal.timeout(280000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, agent, prompt }),
  });
  try { out = await res.json(); } catch { /* no JSON body */ }
} catch (err) {
  fail(`The server at ${base} gave no answer (${err.name === 'TimeoutError' ? 'no answer in 280 seconds' : (err.cause && err.cause.code) || err.message}).`);
}
if (!res.ok || out.error || typeof out.text !== 'string') fail(`Error: ${out.error || `status ${res.status}`}`);
console.log(out.text);
