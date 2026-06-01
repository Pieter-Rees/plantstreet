import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function getRootDir() {
  return rootDir;
}

export function ensureEnvFile() {
  const envPath = resolve(rootDir, '.env');
  if (existsSync(envPath)) {
    return envPath;
  }

  const examplePath = resolve(rootDir, '.env.example');
  if (!existsSync(examplePath)) {
    throw new Error('Missing .env and .env.example — create .env before starting the stack.');
  }

  copyFileSync(examplePath, envPath);
  console.log('Created .env from .env.example');
  return envPath;
}

export function loadRootEnv() {
  const envPath = ensureEnvFile();
  dotenv.config({ path: envPath, override: false });
  return envPath;
}

export function getPostgresPort() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return process.env.POSTGRES_PORT ?? '5433';
  }

  try {
    const url = new URL(databaseUrl);
    return url.port || '5432';
  } catch {
    return process.env.POSTGRES_PORT ?? '5433';
  }
}

export function readEnvFile(envPath = resolve(rootDir, '.env')) {
  if (!existsSync(envPath)) {
    return {};
  }

  return dotenv.parse(readFileSync(envPath));
}
