import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const command = process.argv[2];
if (!['dev', 'build', 'start'].includes(command)) throw Error('Unsupported command');
const production = command === 'build' && process.env.VERCEL_ENV === 'production';
if (!process.env.VERCEL && readdirSync('.').some(name => /^\.env($|\.)/.test(name) && name !== '.env.example')) {
  throw Error('Yerel demo için .env dosyalarını proje dışında tutun.');
}
const env = production ? { ...process.env } : {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: '1',
  VERCEL_ENV: 'preview',
  NEXT_PUBLIC_SITE_URL: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://127.0.0.1:3100',
  JWT_SECRET: randomBytes(32).toString('hex'),
  ADMIN_PASSWORD: '',
  DATABASE_URL: '',
};
for (const key of Object.keys(env)) {
  if (!production && key.includes('SUPABASE')) delete env[key];
}
const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
const args = command === 'build' ? ['--webpack'] : [...(command === 'dev' ? ['--webpack'] : []), '-H', '127.0.0.1', '-p', '3100'];
const child = spawn(process.execPath, [next, command, ...args], { env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exitCode = code ?? 1);
