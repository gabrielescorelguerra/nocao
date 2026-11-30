export type Unit = 'km' | 'm' | 'm²' | 'L' | 'ml' | 'kg' | 'g' | 'min' | 'h' | 'km/l' | 'km/h' | 'pts';

/** Espaço fino entre número e unidade (U+202F, estreito e sem quebra). */
export const THIN_SPACE = ' ';

/** 1284 -> "1.284", 2.5 -> "2,5". Casas decimais só quando existirem (até `maxDecimals`). */
export function formatNumber(value: number, maxDecimals = 1): string {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  const raw = abs.toFixed(maxDecimals);
  // Só remove zeros à direita da parte decimal (nunca de inteiros: 780 não vira 78).
  const fixed = raw.includes('.') ? raw.replace(/\.?0+$/, '') : raw;
  const [int, dec] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + grouped + (dec ? ',' + dec : '');
}

export function formatQuantity(value: number, unit: Unit, maxDecimals = 1): string {
  return `${formatNumber(value, maxDecimals)}${THIN_SPACE}${unit}`;
}

/** 0.17 -> "17%" */
export function formatPercent(fraction: number): string {
  return `${formatNumber(fraction * 100, 0)}%`;
}
