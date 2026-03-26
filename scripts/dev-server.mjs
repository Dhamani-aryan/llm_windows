import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const tscCommand = isWindows ? 'tsc.cmd' : 'tsc';
const children = new Set();
let shuttingDown = false;

const spawnOptions = (overrides = {}) => ({
  shell: isWindows,
  stdio: 'inherit',
  ...overrides,
});

const track = (child) => {
  children.add(child);
  child.on('exit', () => {
    children.delete(child);
  });
  return child;
};

const terminate = (child) => {
  if (!child || child.killed) {
    return;
  }

  if (isWindows) {
    const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
      stdio: 'ignore',
    });
    killer.on('error', () => {
      child.kill();
    });
    return;
  }

  child.kill('SIGTERM');
};

const shutdown = (code = 0) => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  for (const child of children) {
    terminate(child);
  }

  setTimeout(() => process.exit(code), 150).unref();
};

const initialBuild = track(spawn(tscCommand, [], spawnOptions()));

initialBuild.on('error', (error) => {
  console.error(error);
  shutdown(1);
});

initialBuild.on('exit', (code) => {
  if (code !== 0) {
    shutdown(code ?? 1);
    return;
  }

  const watchProcess = track(
    spawn(tscCommand, ['--watch', '--preserveWatchOutput'], spawnOptions()),
  );
  const nodeProcess = track(
    spawn(
      process.execPath,
      [isWindows ? 'dist/server.js' : '--watch', ...(isWindows ? [] : ['dist/server.js'])],
      spawnOptions({ shell: false }),
    ),
  );

  watchProcess.on('error', (error) => {
    console.error(error);
    shutdown(1);
  });

  nodeProcess.on('error', (error) => {
    console.error(error);
    shutdown(1);
  });

  watchProcess.on('exit', (watchCode) => {
    if (!shuttingDown && watchCode !== 0) {
      shutdown(watchCode ?? 1);
    }
  });

  nodeProcess.on('exit', (nodeCode) => {
    if (!shuttingDown && nodeCode !== null) {
      shutdown(nodeCode);
    }
  });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => shutdown(0));
}
