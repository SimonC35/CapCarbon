import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// Load from monorepo root .env (5 levels up: config/ → shared/ → src/ → api/ → apps/ → root)
config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../.env') });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  nodeEnv: optionalEnv('NODE_ENV', 'development') as 'development' | 'production' | 'test',
  port: parseInt(optionalEnv('API_PORT', '3001'), 10),
  databaseUrl: requireEnv('DATABASE_URL'),
  corsOrigins: optionalEnv('CORS_ORIGINS', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim()),
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpiresIn: optionalEnv('JWT_EXPIRES_IN', '7d'),
  baseCarboneApiUrl: optionalEnv(
    'BASE_CARBONE_API_URL',
    'https://data.ademe.fr/data-fair/api/v1/datasets/base-carboneademe',
  ),
  baseCarboneCacheTtlMs: parseInt(optionalEnv('BASE_CARBONE_CACHE_TTL_MS', '3600000'), 10),
} as const;
