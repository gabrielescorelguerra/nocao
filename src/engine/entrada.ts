import { formatMoneyNumber, formatNumber, formatUnit, NBSP, UNIT_DECIMALS, type Unit } from '@/units/format';
import type { Scale } from '@/instruments/scale';

/**
 * Entrada por número grande, − e + e régua (direção D, teste 1B).
 * O passo acompanha a grandeza: perto de 1% a 8% do valor, sempre num número redondo.
 */
/** Espaço estreito: os valores daqui saem sempre em JetBrains Mono, onde o espaço comum abre um buraco. */
const FINO = '\u202f';

const PASSOS_MIN: readonly [ate: number, passo: number][] = [
  [60, 1], [120, 5], [600, 10], [1440, 30], [4320, 60], [14_400, 360], [43_200, 1440], [129_600, 2880], [259_200, 7200],
];

export function passo(v: number, unit: Unit): number {
  if (unit === 'min') return PASSOS_MIN.find(([ate]) => v < ate)?.[1] ?? 14_400;
  const k = Math.floor(Math.log10(Math.max(v, 1)) + 1e-9);
  const s = (v / 10 ** k < 2 ? 0.5 : 1) * 10 ** (k - 1);
  return unit === 'R$' || UNIT_DECIMALS[unit] > 0 ? s : Math.max(1, s);
}

const limpa = (v: number) => Math.round(v * 100) / 100;
const prende = (v: number, s: Scale) => Math.min(s.max, Math.max(s.min, v));

/** Valor da régua, arredondado para o múltiplo de passo mais próximo. */
export function arredonda(v: number, unit: Unit, scale: Scale): number {
  const p = passo(v, unit);
  return prende(limpa(Math.round(v / p) * p), scale);
}

/** Um toque em + ou −: o próximo múltiplo do passo. Descer de 200 usa o passo de quem está abaixo de 200. */
export function ajusta(v: number, dir: 1 | -1, unit: Unit, scale: Scale): number {
  const p = passo(dir > 0 ? v : v * 0.9999, unit);
  const n = v / p;
  return prende(limpa((dir > 0 ? Math.floor(n + 1e-6) + 1 : Math.ceil(n - 1e-6) - 1) * p), scale);
}

/** "3 h 20", "5 d 6 h", "45 min": duração compacta, para números grandes na tela. */
export function duracaoCurta(min: number, esp = FINO): string {
  const m = Math.round(min);
  if (m < 60) return `${m}${esp}min`;
  if (m < 2880) return m % 60 ? `${Math.floor(m / 60)}${esp}h${esp}${String(m % 60).padStart(2, '0')}` : `${m / 60}${esp}h`;
  const d = Math.floor(m / 1440), h = Math.round((m % 1440) / 60);
  return h && d < 30 ? `${d}${esp}d${esp}${h}${esp}h` : `${formatNumber(Math.round(m / 1440), 0)}${esp}d`;
}

/** Partes do número grande: a unidade vai menor, ao lado. Durações já trazem a unidade no próprio texto. */
export function partes(v: number, unit: Unit): { antes?: string; numero: string; depois?: string } {
  if (unit === 'R$') return { antes: 'R$', numero: formatMoneyNumber(v) };
  if (unit === 'min') return v < 60 ? { numero: formatNumber(v, 0), depois: 'min' } : { numero: duracaoCurta(v) };
  return { numero: formatNumber(v, UNIT_DECIMALS[unit]), depois: unit };
}

/** O valor numa linha só: "34 un", "R$ 4,50", "3 h 20". */
export function valorCurto(v: number, unit: Unit): string {
  const p = partes(v, unit);
  return [p.antes, p.numero, p.depois].filter(Boolean).join(FINO);
}

/** Linha sob o número: em minutos traz a conversão; sempre diz o passo de − e +. */
export function notaDoPasso(v: number, unit: Unit): string {
  const p = passo(v, unit);
  const texto = `passo de ${unit === 'min' ? duracaoCurta(p, NBSP) : unit === 'R$' ? formatUnit(p, 'R$') : formatNumber(p, 0)}`;
  return unit === 'min' && v >= 60 ? `${formatNumber(v, 0)}${NBSP}min · ${texto}` : texto;
}

/** Graduação da régua: "10 mil", "1 mi". Valores pequenos por extenso. */
export function graduacao(v: number, unit: Unit): string {
  if (unit === 'min') return v >= 525_600 ? '1 ano' : v >= 1440 ? `${v / 1440} d` : v >= 60 ? `${v / 60} h` : `${v} min`;
  const n = v >= 1e6 ? `${formatNumber(v / 1e6, 0)} mi` : v >= 1e4 ? `${formatNumber(v / 1000, 0)} mil` : formatNumber(v, 0);
  return unit === 'R$' ? `R$ ${n}` : n;
}
