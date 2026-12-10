/* Gera assets/data/distancias/cities.json a partir de kelvins/municipios-brasileiros (MIT). */
import { readFileSync } from 'node:fs';
import { download, writeJson } from './lib/cache';
import { project } from './lib/projection';
import { parse, tier2, tier3 } from './data/curated';

const BASE = 'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/csv';

function csv(path: string): Record<string, string>[] {
  const [head, ...lines] = readFileSync(path, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
  const cols = head.split(',');
  return lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])));
}

async function main() {
  const ufs = new Map(csv(await download(`${BASE}/estados.csv`, 'estados.csv')).map((r) => [r.codigo_uf, r.uf]));
  const rows = csv(await download(`${BASE}/municipios.csv`, 'municipios.csv')).map((r) => ({
    id: Number(r.codigo_ibge), nome: r.nome, uf: ufs.get(r.codigo_uf)!, lat: Number(r.latitude), lon: Number(r.longitude), capital: r.capital === '1',
  }));
  const byKey = new Map(rows.map((r) => [`${r.nome}/${r.uf}`, r]));

  const picks: [string, 2 | 3][] = [...parse(tier2).map((k) => [k, 2] as [string, 2]), ...parse(tier3).map((k) => [k, 3] as [string, 3])];
  const missing = picks.filter(([k]) => !byKey.has(k)).map(([k]) => k);
  if (missing.length) throw new Error(`Não encontradas no dataset: ${missing.join(', ')}`);
  const dup = picks.map(([k]) => k).filter((k, i, a) => a.indexOf(k) !== i);
  if (dup.length) throw new Error(`Duplicadas: ${dup.join(', ')}`);

  const cities = [
    ...rows.filter((r) => r.capital).map((r) => ({ ...r, tier: 1 as const })),
    ...picks.map(([k, tier]) => ({ ...byKey.get(k)!, tier })),
  ].map((c) => {
    const [x, y] = project([c.lon, c.lat]);
    return { id: c.id, nome: c.nome, uf: c.uf, tier: c.tier, capital: c.capital, lat: c.lat, lon: c.lon, x, y };
  });

  writeJson('assets/data/distancias/cities.json', cities);
  const count = (t: number) => cities.filter((c) => c.tier === t).length;
  const ufsCovered = new Set(cities.map((c) => c.uf)).size;
  console.log(`cities.json: ${cities.length} cidades (tier 1: ${count(1)}, tier 2: ${count(2)}, tier 3: ${count(3)}), ${ufsCovered}/27 UFs`);
}
main().catch((e) => { console.error(e); process.exit(1); });
