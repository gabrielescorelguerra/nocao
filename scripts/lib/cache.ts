import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const CACHE = join('scripts', '.cache');

export async function download(url: string, name: string): Promise<string> {
  const file = join(CACHE, name);
  if (!existsSync(file)) {
    mkdirSync(dirname(file), { recursive: true });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

export const readJson = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8'));
export function writeJson(f: string, v: unknown, pretty = false) {
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(v, null, pretty ? 1 : undefined));
}
