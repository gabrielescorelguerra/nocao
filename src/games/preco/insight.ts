import type { Answer } from '@/engine/session';
import type { PrecoRound } from './rounds';

export const roundLabel = (r: PrecoRound) => r.item.nome;

const BIG = 1000, SMALL = 20, MIN_BIAS = 0.12, MIN_SAMPLES = 3;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function biasInsight(rounds: readonly PrecoRound[], answers: readonly Answer[]): string | undefined {
  const real = new Map(rounds.map((r) => [r.id, r.answer]));
  const by = (pred: (v: number) => boolean) => answers.filter((a) => pred(real.get(a.roundId)!)).map((a) => a.signedLog);
  const big = by((v) => v >= BIG), small = by((v) => v <= SMALL);
  if (big.length >= MIN_SAMPLES && mean(big) <= -MIN_BIAS) return 'Você tende a subestimar preços altos.';
  if (small.length >= MIN_SAMPLES && mean(small) >= MIN_BIAS) return 'Você tende a superestimar preços baixos.';
  if (big.length >= MIN_SAMPLES && mean(big) >= MIN_BIAS) return 'Você tende a superestimar preços altos.';
  if (small.length >= MIN_SAMPLES && mean(small) <= -MIN_BIAS) return 'Você tende a subestimar preços baixos.';
  return undefined;
}
