// The supervisor. "npm start" runs this file. It starts the server (server/index.js) as a child process.
// When the server ends with the code 75, an administrator asked for a restart in the browser: the supervisor starts the server again.
// Each other end of the server ends the supervisor with the same code. Ctrl+C stops both.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RESTART_CODE = 75;
const main = path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.js');
let child = null, stopping = false, starts = [];

function run() {
  child = spawn(process.execPath, [...process.execArgv, main, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, A3D_SUPERVISED: '1' } });
  child.on('exit', (code, signal) => {
    child = null;
    if (stopping || code !== RESTART_CODE) process.exit(code ?? (signal ? 1 : 0));
    // A server that fails directly after each start must not start again without end.
    const now = Date.now();
    starts = starts.filter(t => now - t < 60000);
    if (starts.length >= 5) { console.error('[start] the server restarted 5 times in one minute. The supervisor stops.'); process.exit(1); }
    starts.push(now);
    console.log('[start] the server restarts.');
    run();
  });
}
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { stopping = true; if (child) child.kill(sig); else process.exit(0); });
run();
