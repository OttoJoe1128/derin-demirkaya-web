import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readdirSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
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
if (!process.env.VERCEL && !production) {
  delete env.PLATFORM_DATABASE_URL;
  delete env.PLATFORM_KEYS;
  if (command !== 'build') {
    const dir = '.studio-data';
    mkdirSync(dir,{recursive:true,mode:0o700});
    const file = dir+'/accounts.json';
    if (!existsSync(file)) {
      const keys = Object.fromEntries(['owner','vera-noir','lina-aras','ece-akin'].map(id=>[id,randomBytes(32).toString('base64url')]));
      writeFileSync(file,JSON.stringify(keys,null,2),{flag:'wx',mode:0o600});
    }
    env.PLATFORM_LOCAL_DIR = process.cwd()+'/'+dir;
    env.PLATFORM_KEYS = readFileSync(file,'utf8');
  }
}
const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
const args = command === 'build' ? ['--webpack'] : [...(command === 'dev' ? ['--webpack'] : []), '-H', '127.0.0.1', '-p', '3100'];
const child = spawn(process.execPath, [next, command, ...args], { env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exitCode = code ?? 1);
