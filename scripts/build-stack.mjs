import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptsDir, '..');

const stacks = {
  server: [
    '@ank1015/llm-types',
    '@ank1015/llm-app-contracts',
    '@ank1015/llm-sdk-adapters',
    '@ank1015/llm-core',
    '@ank1015/llm-sdk',
    '@ank1015/llm-agents',
  ],
  'web-app': [
    '@ank1015/llm-types',
    '@ank1015/llm-app-contracts',
    '@ank1015/llm-core',
  ],
};

const target = process.argv[2];
const packages = stacks[target];

if (!packages) {
  console.error(`Unknown build stack: ${target}`);
  process.exit(1);
}

for (const packageName of packages) {
  const result = spawnSync(
    process.execPath,
    [path.join(scriptsDir, 'pnpm.mjs'), '--filter', packageName, 'build'],
    {
      cwd: repoRoot,
      stdio: 'inherit',
    },
  );

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
