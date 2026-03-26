import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptsDir, '..');
const command = process.platform === 'win32' ? 'corepack' : 'corepack';
const args = ['pnpm', ...process.argv.slice(2)];

const child = spawn(command, args, {
  cwd: repoRoot,
  env: {
    ...process.env,
    COREPACK_HOME: path.join(repoRoot, '.corepack'),
  },
  shell: process.platform === 'win32',
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error(error);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});
