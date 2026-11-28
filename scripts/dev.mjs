
import { spawn } from 'node:child_process';
import path from 'node:path';

const rawArgs = process.argv.slice(2);

let port = '3000';
let hostname = '0.0.0.0';

const passthrough = [];

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];

  if (arg === '--host' || arg === '-H' || arg === '--hostname') {
    const next = rawArgs[i + 1];

    if (next && !next.startsWith('-')) {
      hostname = next;
      i += 1;
    }
  } else if (arg.startsWith('--host=')) {
    hostname = arg.slice('--host='.length).trim();
  } else if (arg.startsWith('--hostname=')) {
    hostname = arg.slice('--hostname='.length).trim();
  } else if (arg === '--port' || arg === '-p') {
    const next = rawArgs[i + 1];

    if (next && !next.startsWith('-')) {
      port = next;
      i += 1;
    }
  } else if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length).trim();
  } else {
    passthrough.push(arg);
  }
}

// مسیر مستقیم فایل اجرایی Next.js
const nextBin = path.resolve(
  process.cwd(),
  'node_modules',
  'next',
  'dist',
  'bin',
  'next'
);

const child = spawn(
  process.execPath,
  [nextBin, 'dev', '-p', port, '-H', hostname, ...passthrough],
  {
    stdio: 'inherit',
    env: process.env,
    cwd: process.cwd(),
  }
);

child.on('error', (error) => {
  console.error('Failed to start Next.js:', error);
  process.exit(1);
});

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
