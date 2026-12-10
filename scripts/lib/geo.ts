export type LonLat = [number, number];

export function haversineKm(a: LonLat, b: LonLat): number {
  const R = 6371.0088, rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function perpDist(p: LonLat, a: LonLat, b: LonLat): number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Douglas-Peucker iterativo (sem recursão: rotas têm dezenas de milhares de pontos). */
export function douglasPeucker(pts: LonLat[], tol: number): LonLat[] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop()!;
    let max = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = perpDist(pts[i], pts[s], pts[e]);
      if (d > max) { max = d; idx = i; }
    }
    if (idx !== -1 && max > tol) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/** Reduz a `target` pontos no máximo, achando a menor tolerância que cabe (busca binária). */
export function simplifyTo(pts: LonLat[], min: number, max: number): LonLat[] {
  if (pts.length <= max) return pts;
  let lo = 0, hi = 5;
  let best = douglasPeucker(pts, hi);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const s = douglasPeucker(pts, mid);
    if (s.length > max) lo = mid; else { hi = mid; best = s; }
  }
  return best.length >= min ? best : douglasPeucker(pts, hi / 2);
}

/** Gerador pseudoaleatório determinístico (mulberry32) para sorteios reprodutíveis. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
