import path from 'node:path';
import dotenv from 'dotenv';

const projectRoot = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(projectRoot, '.env'), quiet: true });

const PRODUCTION_ORIGIN = 'https://fairstack.ai';

const baseUrl = new URL(process.env.BASE_URL?.trim() || PRODUCTION_ORIGIN).origin;
const isProduction = baseUrl === PRODUCTION_ORIGIN;
const email = process.env.E2E_EMAIL?.trim() ?? '';
const password = process.env.E2E_PASSWORD ?? '';

export const env = {
  baseUrl,
  isProduction,
  email,
  password,
  /** Signed-in scenarios run only when both credentials are supplied. */
  hasCredentials: email !== '' && password !== '',
  /** Data-changing scenarios never run against production, whatever the flag says. */
  allowWrites: process.env.ALLOW_WRITES === 'true' && !isProduction,
  blockAnalytics: process.env.BLOCK_ANALYTICS !== 'false',
  authFile: path.join(projectRoot, '.auth', 'user.json'),
} as const;
