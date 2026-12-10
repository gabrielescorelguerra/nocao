// Quilômetros por unidade do viewBox do mapa. A projeção é equiretangular com paralelo-padrão em −14°:
// ao longo desse paralelo a escala é exata, e 1° de latitude ≈ 111,2 km. Veja scripts/lib/projection.ts.
const SCALE = 1000 / (46 * Math.cos((14 * Math.PI) / 180)); // unidades por grau
export const KM_PER_UNIT = 111.2 / SCALE;

/** Comprimento (em unidades do viewBox) de um path "M x y L x y ...". */
export function pathLength(d: string): number {
  const n = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  let len = 0;
  for (let i = 2; i + 1 < n.length; i += 2) len += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]);
  return len;
}
