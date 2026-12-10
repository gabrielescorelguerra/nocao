import type { Answer } from '@/engine/session';
import type { EspacoRound } from './rounds';

export const roundLabel = (r: EspacoRound) => r.item.nome;

const BIG_M2 = 100_000, SMALL_M2 = 1000, MIN_BIAS = 0.12, MIN_SAMPLES = 3;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Compara o viés em lugares grandes e em coisas pequenas. No máximo uma frase. */
export function biasInsight(rounds: readonly EspacoRound[], answers: readonly Answer[]): string | undefined {
  const real = new Map(rounds.map((r) => [r.id, r.answer]));
  const by = (pred: (m2: number) => boolean) => answers.filter((a) => pred(real.get(a.roundId)!)).map((a) => a.signedLog);
  const big = by((m) => m > BIG_M2), small = by((m) => m < SMALL_M2);
  if (big.length >= MIN_SAMPLES && mean(big) <= -MIN_BIAS) return 'Você tende a subestimar lugares grandes.';
  if (small.length >= MIN_SAMPLES && mean(small) >= MIN_BIAS) return 'Você tende a superestimar espaços pequenos.';
  if (big.length >= MIN_SAMPLES && mean(big) >= MIN_BIAS) return 'Você tende a superestimar lugares grandes.';
  if (small.length >= MIN_SAMPLES && mean(small) <= -MIN_BIAS) return 'Você tende a subestimar espaços pequenos.';
  return undefined;
}
