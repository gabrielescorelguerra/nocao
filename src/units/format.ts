export type Unit = 'km' | 'm' | 'm²' | 'L' | 'ml' | 'kg' | 'g' | 'min' | 'h' | 'km/l' | 'km/h' | 'pts' | 'un' | 'R$';

/** Espaço sem quebra entre número e unidade. (O fino, U+202F, falta na Plus Jakarta e sumia ao lado do número.) */
export const NBSP = '\u00a0';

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

/** Número de um preço: inteiro sem centavos, senão sempre 2 casas ("4,50"). */
export function formatMoneyNumber(value: number): string {
  const r = Math.round(value * 100) / 100;
  if (Number.isInteger(r)) return formatNumber(r, 0);
  const [int, dec] = r.toFixed(2).split('.');
  return `${formatNumber(Number(int), 0)},${dec}`;
}
/** "R$ 4,50": o símbolo vem antes do número. */
export const formatBRL = (value: number) => `R$${NBSP}${formatMoneyNumber(value)}`;

export function formatQuantity(value: number, unit: Unit, maxDecimals = 1): string {
  if (unit === 'R$') return formatBRL(value);
  return `${formatNumber(value, maxDecimals)}${NBSP}${unit}`;
}

/** 0.17 -> "17%" */
export function formatPercent(fraction: number): string {
  return `${formatNumber(fraction * 100, 0)}%`;
}

/** Casas decimais padrão por unidade (o que é razoável mostrar). */
export const UNIT_DECIMALS: Record<Unit, number> = {
  km: 0, m: 0, 'm²': 0, L: 1, ml: 0, kg: 1, g: 0, min: 0, h: 1, 'km/l': 1, 'km/h': 0, pts: 0, un: 0, 'R$': 0,
};

/** Formata com as casas padrão da unidade. */
export const formatUnit = (value: number, unit: Unit) =>
  unit === 'min' && Math.round(value) >= 60 ? formatDuration(value) : formatQuantity(value, unit, UNIT_DECIMALS[unit]);

/** 860 min -> "14 h 20 min"; abaixo de 1 h só minutos; a partir de 2 dias, em dias. */
export function formatDuration(totalMin: number): string {
  const m = Math.round(totalMin);
  if (m < 60) return `${m}${NBSP}min`;
  if (m >= 2880) return `${formatNumber(m / 1440, 1)}${NBSP}dias`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${formatNumber(h, 0)}${NBSP}h ${r}${NBSP}min` : `${formatNumber(h, 0)}${NBSP}h`;
}

/** Rótulo curto de graduação de régua em minutos: 1 min, 10 min, 1 h, 10 h, 7 d. */
export function formatMinuteTick(m: number): string {
  if (m < 60) return `${formatNumber(m, 0)} min`;
  if (m < 1440) return `${formatNumber(m / 60, 0)} h`;
  return `${formatNumber(m / 1440, 0)} d`;
}

/** Rótulo curto de graduação de régua em reais: R$ 1, R$ 100, R$ 10 mil, R$ 1 mi. */
export function formatMoneyTick(v: number): string {
  if (v >= 1_000_000) return `R$${NBSP}${formatNumber(v / 1_000_000, 0)} mi`;
  if (v >= 1000) return `R$${NBSP}${formatNumber(v / 1000, 0)} mil`;
  return `R$${NBSP}${formatNumber(v, 0)}`;
}
