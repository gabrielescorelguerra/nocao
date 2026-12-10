import type { Answer } from '@/engine/session';
import type { TempoRound } from './rounds';

export const roundLabel = (r: TempoRound) => r.item.nome;

const LONG = 1440, SHORT = 30, MIN_BIAS = 0.12, MIN_SAMPLES = 3;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function biasInsight(rounds: readonly TempoRound[], answers: readonly Answer[]): string | undefined {
  const real = new Map(rounds.map((r) => [r.id, r.answer]));
  const by = (pred: (m: number) => boolean) => answers.filter((a) => pred(real.get(a.roundId)!)).map((a) => a.signedLog);
  const long = by((m) => m >= LONG), short = by((m) => m <= SHORT);
  if (long.length >= MIN_SAMPLES && mean(long) <= -MIN_BIAS) return 'Você tende a subestimar durações longas.';
  if (short.length >= MIN_SAMPLES && mean(short) >= MIN_BIAS) return 'Você tende a superestimar durações curtas.';
  if (long.length >= MIN_SAMPLES && mean(long) >= MIN_BIAS) return 'Você tende a superestimar durações longas.';
  if (short.length >= MIN_SAMPLES && mean(short) <= -MIN_BIAS) return 'Você tende a subestimar durações curtas.';
  return undefined;
}
