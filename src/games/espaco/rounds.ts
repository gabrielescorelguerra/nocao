import { makeChoices } from '@/engine/choices';
import { drawItems } from '@/engine/draw';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import { anchor, items, type Item } from './data';

export type EspacoRound = RoundBase & { item: Item; choices?: number[] };

/** Alternativas nunca passam de 100 km² (o fim da régua). */
export const MAX_PLAUSIBLE_M2 = 100_000_000;
/** Tier por nível: 1 → fáceis; 2 → + raros; 3 em diante → tudo. */
export const maxTier = (level: number): 1 | 2 | 3 => (level === 1 ? 1 : level === 2 ? 2 : 3);

export function generateRounds(level: number, count: number, { rand, due }: { rand: Rand; due: readonly string[] }): EspacoRound[] {
  const pool = items
    .filter((i) => i.tier <= maxTier(level))
    .filter((i) => (level === 1 ? i.id !== anchor.id : true)) // a referência é dica, não pergunta
    .filter((i) => (level === 4 ? i.dims != null : true)) // nível 4 só com medidas
    .map((item) => ({ id: item.id, item }));
  const spread = level === 1 ? 'wide' : level === 2 ? 'close' : undefined;
  return drawItems(pool, count, rand, { due }).map(({ id, item }) => ({
    id, item, answer: item.m2,
    choices: spread ? makeChoices(item.m2, spread, rand, { cap: MAX_PLAUSIBLE_M2 }).choices : undefined,
  }));
}
