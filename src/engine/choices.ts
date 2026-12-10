import { shuffle, type Rand } from './rng';

export type ChoiceMode = 'wide' | 'close';

/** Multiplicadores do modo "wide" (bem espaçadas): 0,5×, 1×, 1,7×, 2,8×. */
const WIDE = [0.5, 1, 1.7, 2.8];
/** Distância mínima (relativa, linear) entre a correta e cada errada. */
export const MIN_GAP = 0.15;

/** Arredonda para um valor plausível de ler: 2 algarismos significativos (ou 5 em 5 acima de 1.000). */
export function plausible(v: number): number {
  return plausibleDefault(v);
}
function plausibleDefault(v: number): number {
  if (v < 10) return Math.round(v * 2) / 2 || 0.5;
  const mag = 10 ** Math.floor(Math.log10(v));
  const step = v >= 1000 ? Math.max(mag / 20, 10) : mag / 10;
  return Math.max(step, Math.round(v / step) * step);
}

/**
 * 4 alternativas com a correta em posição aleatória.
 * - wide: 0,5×, 1,7×, 2,8× o real.
 * - close: ±20–35% do real, em lados misturados.
 * Valores arredondados; nenhuma errada a menos de 15% da correta; todas distintas.
 */
export function makeChoices(real: number, mode: ChoiceMode, rand: Rand, opts: { cap?: number; round?: (v: number) => number } = {}): { choices: number[]; correctIndex: number } {
  const cap = opts.cap ?? Infinity;
  const plausible = opts.round ?? plausibleDefault;
  const tooClose = (v: number, taken: number[]) => Math.abs(v - real) / real < MIN_GAP || taken.includes(v);
  const wrong: number[] = [];

  if (mode === 'wide') {
    for (const m of WIDE.filter((m) => m !== 1)) {
      // Acima do máximo plausível a alternativa seria óbvia: espelha para baixo (1,7× vira 0,7×; 2,8× vira 0,3×).
      const v = plausible(real * m > cap ? real * (m === 1.7 ? 0.7 : 0.3) : real * m);
      if (!tooClose(v, wrong)) wrong.push(v);
    }
  } else {
    // Primeiro um abaixo e um acima (garante os dois lados); depois o resto em ordem aleatória.
    const lo = shuffle([0.65, 0.7, 0.75, 0.8], rand), hi = shuffle([1.2, 1.25, 1.3, 1.35], rand);
    const order = [lo[0], hi[0], ...shuffle([...lo.slice(1), ...hi.slice(1)], rand)];
    for (const f of order) {
      const v = plausible(real * f);
      if (wrong.length < 3 && v <= cap && !tooClose(v, wrong)) wrong.push(v);
    }
  }
  // Fallback: se o arredondamento colapsou algum valor, completa com múltiplos de 1,8×.
  for (let k = 1; wrong.length < 3; k++) {
    const v = plausible(real * (k % 2 ? 1.8 ** k : 1 / 1.8 ** k));
    if (v <= cap && !tooClose(v, wrong)) wrong.push(v);
  }
  const all = shuffle([real, ...wrong.slice(0, 3)], rand);
  return { choices: all, correctIndex: all.indexOf(real) };
}

/**
 * Durações "redondas", como uma pessoa falaria: minutos de 5 em 5 até 2 h, meias horas até 1 dia,
 * horas até 1 semana, dias depois disso. Abaixo de 1 h, o arredondamento padrão.
 */
export function plausibleMinutes(v: number): number {
  if (v < 60) return plausibleDefault(v);
  const step = v < 120 ? 5 : v < 1440 ? 30 : v < 10_080 ? 60 : 1440;
  return Math.max(step, Math.round(v / step) * step);
}
