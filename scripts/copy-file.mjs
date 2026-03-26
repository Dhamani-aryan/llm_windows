import { chmodSync, copyFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const executable = args.includes('--executable');
const filteredArgs = args.filter((arg) => arg !== '--executable');

if (filteredArgs.length !== 2) {
  console.error('Usage: node scripts/copy-file.mjs [--executable] <source> <destination>');
  process.exit(1);
}

const [source, destination] = filteredArgs;
const resolvedDestination = path.resolve(process.cwd(), destination);

mkdirSync(path.dirname(resolvedDestination), { recursive: true });
copyFileSync(path.resolve(process.cwd(), source), resolvedDestination);

if (executable && process.platform !== 'win32') {
  chmodSync(resolvedDestination, 0o755);
}
