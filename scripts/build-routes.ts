/* Gera assets/data/distancias/pairs.json com ~600 pares e rota por estrada (OSRM).
 *
 * OSRM: por padrão usa o servidor demo (router.project-osrm.org), no máximo 1 requisição por segundo
 * e só no build. Para usar um OSRM local (Docker + extrato da Geofabrik): OSRM_URL=http://localhost:5000
 * Respostas ficam em scripts/.cache/routes.json, então o script é retomável. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CACHE, readJson, writeJson } from './lib/cache';
import { haversineKm, rng, simplifyTo, type LonLat } from './lib/geo';
import { project } from './lib/projection';

const OSRM = process.env.OSRM_URL ?? 'https://router.project-osrm.org';
const LOCAL = !!process.env.OSRM_URL;
const TARGET = Number(process.env.TARGET_PAIRS ?? 600);
const MIN_STRAIGHT_KM = 60;   // estrada ≥ ~80 km
const MIN_PTS = 40, MAX_PTS = 80;

type City = { id: number; nome: string; uf: string; tier: 1 | 2 | 3; lat: number; lon: number };
type Cached = { distanceKm: number; durationMin: number; line: LonLat[] } | { error: string };

const cities = readJson<City[]>('assets/data/distancias/cities.json');
const cacheFile = join(CACHE, 'routes.json');
const cache: Record<string, Cached> = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};

const key = (a: City, b: City) => `${a.id}-${b.id}`;
const band = (km: number) => (km < 400 ? 'curta' : km <= 1500 ? 'media' : 'longa') as 'curta' | 'media' | 'longa';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let last = 0;
async function fetchRoute(a: City, b: City): Promise<Cached> {
  const k = key(a, b);
  if (cache[k]) return cache[k];
  if (!LOCAL) { const wait = 1100 - (Date.now() - last); if (wait > 0) await sleep(wait); last = Date.now(); }
  const url = `${OSRM}/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (res.status === 429 || res.status >= 500) { await sleep(5000 * (attempt + 1)); continue; }
      const j = (await res.json()) as { code: string; routes?: { distance: number; duration: number; geometry: { coordinates: LonLat[] } }[] };
      if (j.code !== 'Ok' || !j.routes?.length) return (cache[k] = { error: j.code });
      const r = j.routes[0];
      return (cache[k] = { distanceKm: r.distance / 1000, durationMin: r.duration / 60, line: simplifyTo(r.geometry.coordinates, MIN_PTS, MAX_PTS) });
    } catch { await sleep(3000); }
  }
  return { error: 'network' }; // não vai para o cache: tenta de novo na próxima execução
}

async function main() {
  console.log('iniciando...');
  const rand = rng(20260101);
  const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Candidatos agrupados por (tier do par = maior tier, faixa estimada). Estimativa: estrada ≈ 1,25 × reta.
  const buckets = new Map<string, [City, City][]>();
  for (let i = 0; i < cities.length; i++) for (let j = i + 1; j < cities.length; j++) {
    const [a, b] = rand() < 0.5 ? [cities[i], cities[j]] : [cities[j], cities[i]];
    const straight = haversineKm([a.lon, a.lat], [b.lon, b.lat]);
    if (straight < MIN_STRAIGHT_KM) continue;
    const k = `${Math.max(a.tier, b.tier)}-${band(straight * 1.25)}`;
    (buckets.get(k) ?? buckets.set(k, []).get(k)!).push([a, b]);
  }
  for (const [k, v] of buckets) buckets.set(k, shuffle(v));
  const names = [...buckets.keys()].sort();
  console.log('candidatos por balde:', names.map((k) => `${k}=${buckets.get(k)!.length}`).join(' '));

  // Round-robin entre baldes até atingir o alvo: balanceia tier e faixa; baldes pequenos esgotam e os demais compensam.
  const accepted: { a: City; b: City; r: Extract<Cached, { distanceKm: number }> }[] = [];
  const failed: Record<string, number> = {};
  const seen = new Set<string>();
  let cursor = 0;
  while (accepted.length < TARGET && names.some((k) => buckets.get(k)!.length)) {
    const k = names[cursor++ % names.length];
    const next = buckets.get(k)!.pop();
    if (!next) continue;
    const [a, b] = next;
    const r = await fetchRoute(a, b);
    if ('error' in r) { failed[r.error] = (failed[r.error] ?? 0) + 1; continue; }
    const straight = haversineKm([a.lon, a.lat], [b.lon, b.lat]);
    const ratio = r.distanceKm / straight;
    if (r.distanceKm < 80 || ratio < 1 || ratio > 2.2) { failed['anomalia'] = (failed['anomalia'] ?? 0) + 1; continue; }
    seen.add(key(a, b));
    accepted.push({ a, b, r });
    if (accepted.length % 25 === 0) { writeJson(cacheFile, cache); console.log(`  ${accepted.length}/${TARGET}`); }
  }
  writeJson(cacheFile, cache);

  const pairs = accepted.map(({ a, b, r }, i) => {
    const straightKm = haversineKm([a.lon, a.lat], [b.lon, b.lat]);
    const d = 'M' + r.line.map((p) => project(p).join(' ')).join('L');
    return {
      id: i + 1, a: a.id, b: b.id, tier: Math.max(a.tier, b.tier),
      distanceKm: Math.round(r.distanceKm), durationMin: Math.round(r.durationMin), straightKm: Math.round(straightKm), d,
    };
  });
  writeJson('assets/data/distancias/pairs.json', pairs);

  // Estatísticas
  const by = (f: (p: (typeof pairs)[number]) => string) => pairs.reduce<Record<string, number>>((m, p) => ((m[f(p)] = (m[f(p)] ?? 0) + 1), m), {});
  const dist = pairs.map((p) => p.distanceKm).sort((x, y) => x - y);
  const bytes = Buffer.byteLength(JSON.stringify(pairs));
  console.log(`\npairs.json: ${pairs.length} pares, ${(bytes / 1024).toFixed(0)} KB`);
  console.log('por tier do par:', by((p) => String(p.tier)));
  console.log('por faixa:', by((p) => band(p.distanceKm)));
  console.log(`distância: min ${dist[0]}, mediana ${dist[dist.length >> 1]}, máx ${dist.at(-1)} km`);
  console.log('razão estrada/reta média:', (pairs.reduce((s, p) => s + p.distanceKm / p.straightKm, 0) / pairs.length).toFixed(2));
  console.log('descartados:', failed);
}
main().catch((e) => { console.error(e); process.exit(1); });
