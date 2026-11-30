/* Gera assets/data/distancias/states.json: UFs simplificadas (mapshaper) e projetadas em paths SVG. */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { CACHE, download, readJson, writeJson } from './lib/cache';
import { project, VIEW } from './lib/projection';
import type { LonLat } from './lib/geo';

// Malha de UFs derivada do IBGE, hospedada no GitHub (a API do IBGE não é alcançável no ambiente de build).
const SRC = 'https://raw.githubusercontent.com/giuliano-macedo/geodata-br-states/main/geojson/br_states.json';
const SIMPLIFY = '1.5%';

type Geom = { type: 'Polygon' | 'MultiPolygon'; coordinates: number[][][] | number[][][][] };
type Fc = { features: { id: string; properties: Record<string, unknown>; geometry: Geom }[] };

async function main() {
  const raw = await download(SRC, 'br_states.json');
  const out = join(CACHE, 'br_states.simple.json');
  execFileSync('npx', ['mapshaper', raw, '-simplify', SIMPLIFY, 'keep-shapes', '-o', out, 'force'], { stdio: 'inherit' });
  const fc = readJson<Fc>(out);

  const ring = (r: number[][]) => 'M' + r.map((p) => project(p as LonLat).join(' ')).join('L') + 'Z';
  const states = fc.features.map((f) => {
    const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
    return { uf: String(f.id), d: polys.flatMap((p) => p.map(ring)).join('') };
  }).sort((a, b) => a.uf.localeCompare(b.uf));

  if (states.length !== 27) throw new Error(`Esperava 27 UFs, veio ${states.length}`);
  writeJson('assets/data/distancias/states.json', { viewBox: [0, 0, VIEW.width, VIEW.height], states });
  const bytes = Buffer.byteLength(JSON.stringify({ viewBox: [], states }));
  console.log(`states.json: ${states.length} UFs, ${(bytes / 1024).toFixed(0)} KB, viewBox ${VIEW.width}x${VIEW.height}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
