import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const cwd = process.cwd();
const patterns = process.argv.slice(2);

const escapeRegex = (value) => value.replace(/[|\\{}()[\]^$+?.]/g, '\\$&');

const expandPattern = (pattern) => {
  if (!pattern.includes('*')) {
    return [pattern];
  }

  const matcher = new RegExp(
    `^${pattern.split('*').map(escapeRegex).join('.*')}$`,
  );

  return readdirSync(cwd).filter((entry) => matcher.test(entry));
};

for (const pattern of patterns) {
  for (const match of expandPattern(pattern)) {
    rmSync(path.resolve(cwd, match), { force: true, recursive: true });
  }
}
