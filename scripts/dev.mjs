import { spawn } from 'node:child_process';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
let port = '3000';
let hostname = '0.0.0.0';
const passthrough = [];

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];
  if (arg === '--host') {
    const next = rawArgs[i + 1];
    if (next && !next.startsWith('-')) {
      hostname = next;
      i += 1;
    }
  } else if (arg.startsWith('--host=')) {
    const val = arg.slice('--host='.length).trim();
    if (val) hostname = val;
  } else if (arg === '--port' || arg === '-p') {
    const next = rawArgs[i + 1];
    if (next && !next.startsWith('-')) {
      port = next;
      i += 1;
    }
  } else if (arg.startsWith('--port=')) {
    const val = arg.slice('--port='.length).trim();
    if (val) port = val;
  } else if (arg === '-H' || arg === '--hostname') {
    const next = rawArgs[i + 1];
    if (next && !next.startsWith('-')) {
      hostname = next;
      i += 1;
    }
  } else if (arg.startsWith('--hostname=')) {
    const val = arg.slice('--hostname='.length).trim();
    if (val) hostname = val;
  } else {
    passthrough.push(arg);
  }
}

const nextBin = path.resolve(process.cwd(), 'node_modules', '.bin', 'next');
const child = spawn(
  nextBin,
  ['dev', '-p', port, '-H', hostname, ...passthrough],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
