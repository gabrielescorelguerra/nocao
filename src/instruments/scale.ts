export type Scale = { min: number; max: number; kind: 'linear' | 'log' };

/** valor -> posição 0..1 */
export function toFraction(v: number, s: Scale): number {
  const c = Math.min(Math.max(v, s.min), s.max);
  return s.kind === 'log' ? Math.log(c / s.min) / Math.log(s.max / s.min) : (c - s.min) / (s.max - s.min);
}
/** posição 0..1 -> valor */
export function fromFraction(f: number, s: Scale): number {
  const c = Math.min(Math.max(f, 0), 1);
  return s.kind === 'log' ? s.min * (s.max / s.min) ** c : s.min + c * (s.max - s.min);
}
