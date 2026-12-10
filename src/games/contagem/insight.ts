import type { Answer } from '@/engine/session';
import { formatNumber } from '@/units/format';
import type { ContagemRound } from './rounds';

export const roundLabel = (r: ContagemRound) => `${formatNumber(r.answer, 0)} na cena`;

const MANY = 300, FEW = 60, MIN_BIAS = 0.12, MIN_SAMPLES = 3;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function biasInsight(rounds: readonly ContagemRound[], answers: readonly Answer[]): string | undefined {
  const real = new Map(rounds.map((r) => [r.id, r.answer]));
  const by = (pred: (n: number) => boolean) => answers.filter((a) => pred(real.get(a.roundId)!)).map((a) => a.signedLog);
  const many = by((n) => n > MANY), few = by((n) => n < FEW);
  if (many.length >= MIN_SAMPLES && mean(many) <= -MIN_BIAS) return 'Você tende a subestimar multidões.';
  if (few.length >= MIN_SAMPLES && mean(few) >= MIN_BIAS) return 'Você tende a superestimar grupos pequenos.';
  if (many.length >= MIN_SAMPLES && mean(many) >= MIN_BIAS) return 'Você tende a superestimar multidões.';
  if (few.length >= MIN_SAMPLES && mean(few) <= -MIN_BIAS) return 'Você tende a subestimar grupos pequenos.';
  return undefined;
}
