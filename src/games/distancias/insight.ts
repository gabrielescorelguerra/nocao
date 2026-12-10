import type { Answer } from '@/engine/session';
import { label } from './data';
import type { DistRound } from './rounds';

export const roundLabel = (r: DistRound) => `${label(r.from)} → ${label(r.to)}`;

const LONG_KM = 1500, SHORT_KM = 400;
/** Viés médio (ln palpite/real) a partir do qual vale comentar, ≈ 12%. */
const MIN_BIAS = 0.12;
const MIN_SAMPLES = 3;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Compara o viés em trajetos longos e curtos. Devolve no máximo uma frase. */
export function biasInsight(rounds: readonly DistRound[], answers: readonly Answer[]): string | undefined {
  const real = new Map(rounds.map((r) => [r.id, r.answer]));
  const by = (pred: (km: number) => boolean) => answers.filter((a) => pred(real.get(a.roundId)!)).map((a) => a.signedLog);
  const long = by((km) => km > LONG_KM), short = by((km) => km < SHORT_KM);
  if (long.length >= MIN_SAMPLES && mean(long) <= -MIN_BIAS) return 'Você tende a subestimar trajetos longos.';
  if (short.length >= MIN_SAMPLES && mean(short) >= MIN_BIAS) return 'Você tende a superestimar trajetos curtos.';
  if (long.length >= MIN_SAMPLES && mean(long) >= MIN_BIAS) return 'Você tende a superestimar trajetos longos.';
  if (short.length >= MIN_SAMPLES && mean(short) <= -MIN_BIAS) return 'Você tende a subestimar trajetos curtos.';
  return undefined;
}
