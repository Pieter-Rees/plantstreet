import { pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { getPostgresPort, getRootDir, loadRootEnv, readEnvFile } from './env.mjs';

const rootDir = getRootDir();
const composeFile = 'infra/docker-compose.yml';

const appProfiles = {
  all: ['@plantstreet/api', '@plantstreet/web', '@plantstreet/seller', '@plantstreet/mobile'],
  apps: ['@plantstreet/api', '@plantstreet/web', '@plantstreet/seller'],
  web: ['@plantstreet/api', '@plantstreet/web'],
  seller: ['@plantstreet/api', '@plantstreet/seller'],
  api: ['@plantstreet/api'],
  mobile: ['@plantstreet/api', '@plantstreet/mobile'],
};

function printUsage() {
  console.log(`
Plantstreet local dev

Usage:
  pnpm dev                 Start infra + DB setup + API + web + seller
  pnpm dev:all             Same as dev, plus Expo mobile
  pnpm dev:web             Infra + DB setup + API + buyer web
  pnpm dev:seller          Infra + DB setup + API + seller hub
  pnpm dev:api             Infra + DB setup + API only
  pnpm dev:mobile          Infra + DB setup + API + Expo mobile
  pnpm dev:infra           Docker services only (Postgres, Redis, LiveKit)
  pnpm dev:infra:down      Stop Docker services
  pnpm dev:db              Run generate + migrate + seed only

Flags:
  --skip-db                Skip migrate/seed (infra still starts)
  --no-infra               Skip docker compose up (use existing services)

URLs:
  Buyer web   http://localhost:3000
  Seller hub  http://localhost:3002
  API         http://localhost:3001
  Expo        http://localhost:8081
`);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, ...options.env },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function runInfra({ detach = true } = {}) {
  const envFile = readEnvFile();
  run(
    'docker',
    ['compose', '-f', composeFile, 'up', ...(detach ? ['-d'] : []), 'postgres', 'redis', 'livekit'],
    { env: envFile },
  );
}

function runInfraDown() {
  run('docker', ['compose', '-f', composeFile, 'down']);
}

function waitForInfra() {
  const postgresPort = getPostgresPort();
  console.log(`Waiting for Postgres (:${postgresPort}), Redis (:6379), LiveKit (:7880)...`);
  run('pnpm', [
    'exec',
    'wait-on',
    `tcp:127.0.0.1:${postgresPort}`,
    'tcp:127.0.0.1:6379',
    'tcp:127.0.0.1:7880',
  ]);
}

function runDbSetup() {
  run('pnpm', ['db:generate']);
  run('pnpm', ['db:migrate:deploy']);
  run('pnpm', ['db:seed']);
}

function runApps(profileName) {
  const filters = appProfiles[profileName];
  if (!filters) {
    throw new Error(`Unknown profile: ${profileName}`);
  }

  const args = ['turbo', 'run', 'dev', ...filters.flatMap((filter) => ['--filter', filter])];
  console.log(`Starting apps: ${filters.join(', ')}`);

  const child = spawn('pnpm', args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  });

  child.on('exit', (code) => process.exit(code ?? 0));
}

function parseArgs(argv) {
  const positional = [];
  let skipDb = false;
  let noInfra = false;

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }
    if (arg === '--skip-db') {
      skipDb = true;
      continue;
    }
    if (arg === '--no-infra') {
      noInfra = true;
      continue;
    }
    positional.push(arg);
  }

  return { profile: positional[0] ?? 'apps', skipDb, noInfra };
}

export function main(argv = process.argv.slice(2)) {
  if (argv[0] === 'infra:down') {
    runInfraDown();
    return;
  }

  if (argv[0] === 'db') {
    loadRootEnv();
    runDbSetup();
    return;
  }

  if (argv[0] === 'infra') {
    loadRootEnv();
    runInfra();
    waitForInfra();
    console.log('Infrastructure is ready.');
    return;
  }

  const parsed = parseArgs(argv);
  if (parsed.help) {
    printUsage();
    return;
  }

  loadRootEnv();

  if (!parsed.noInfra) {
    runInfra();
    waitForInfra();
  }

  if (!parsed.skipDb) {
    runDbSetup();
  }

  if (parsed.profile === 'infra') {
    console.log('Infrastructure is ready.');
    return;
  }

  runApps(parsed.profile);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
