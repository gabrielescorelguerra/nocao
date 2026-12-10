import { makeChoices } from '@/engine/choices';
import { drawItems } from '@/engine/draw';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import { anchor, items, type Item } from './data';

export type PrecoRound = RoundBase & { item: Item; choices?: number[] };

export const MAX_PLAUSIBLE_BRL = 1_000_000;

/**
 * Itens da categoria escolhida. Níveis 1 a 4 começam pelos itens mais comuns (tier 1);
 * se a categoria não tiver itens para 10 rodadas, usa todos dela.
 */
export function poolFor(level: number, category: string | undefined, count: number): Item[] {
  const inCat = items.filter((i) => !category || category === 'todas' || i.cat === category);
  const cut = level <= 2 ? inCat.filter((i) => i.tier === 1) : inCat;
  const noAnchor = (xs: Item[]) => (level === 1 ? xs.filter((i) => i.id !== anchor.id) : xs); // a referência é dica, não pergunta
  const first = noAnchor(cut);
  return first.length >= count ? first : noAnchor(inCat);
}

export function generateRounds(level: number, count: number, { rand, due, category }: { rand: Rand; due: readonly string[]; category?: string }): PrecoRound[] {
  const pool = poolFor(level, category, count).map((item) => ({ id: item.id, item }));
  const spread = level === 1 ? 'wide' : level === 2 ? 'close' : undefined;
  return drawItems(pool, count, rand, { due }).map(({ id, item }) => ({
    id, item, answer: item.brl,
    choices: spread ? makeChoices(item.brl, spread, rand, { cap: MAX_PLAUSIBLE_BRL }).choices : undefined,
  }));
}
