import { makeChoices, plausibleMinutes } from '@/engine/choices';
import { drawItems } from '@/engine/draw';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import { anchor, items, type Item } from './data';

export type TempoRound = RoundBase & { item: Item; choices?: number[] };

export const MAX_PLAUSIBLE_MIN = 525_600;
/** Níveis 1, 2 e 4 só com durações até uma semana; régua e nível 5 usam tudo. */
export const maxTier = (level: number): 1 | 2 | 3 => (level === 1 ? 1 : level === 2 || level === 4 ? 2 : 3);

export function generateRounds(level: number, count: number, { rand, due }: { rand: Rand; due: readonly string[] }): TempoRound[] {
  const pool = items
    .filter((i) => i.tier <= maxTier(level))
    .filter((i) => (level === 1 ? i.id !== anchor.id : true))
    .map((item) => ({ id: item.id, item }));
  const spread = level === 1 ? 'wide' : level === 2 ? 'close' : undefined;
  return drawItems(pool, count, rand, { due }).map(({ id, item }) => ({
    id, item, answer: item.min,
    choices: spread ? makeChoices(item.min, spread, rand, { cap: MAX_PLAUSIBLE_MIN, round: plausibleMinutes }).choices : undefined,
  }));
}
