import { makeChoices } from '@/engine/choices';
import { drawItems } from '@/engine/draw';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import { anchor, cityOf, pairs, type City, type Pair } from './data';

export type DistRound = RoundBase & {
  pair: Pair;
  from: City;
  to: City;
  /** Só nos níveis de alternativas. */
  choices?: number[];
};

/** Régua do nível 3 vai até 5.000 km: pares mais longos ficam de fora desse nível. */
export const RULER_MAX_KM = 5000;
/** Maior trecho possível entre cidades do Brasil por estrada ≈ 5.400 km: alternativas acima disso entregariam a resposta. */
export const MAX_PLAUSIBLE_KM = 6000;
/** Nenhuma cidade aparece mais de 2 vezes na mesma sessão. */
const MAX_PER_CITY = 2;

/** Qual tier de cidade entra em cada nível: capitais; + grandes; + médias; idem; todas. */
export const maxTier = (level: number): 1 | 2 | 3 => (level === 1 ? 1 : level === 2 ? 2 : 3);
const spreadOf = (level: number) => (level === 1 ? 'wide' : level === 2 ? 'close' : undefined);

export function generateRounds(level: number, count: number, { rand, due }: { rand: Rand; due: readonly string[] }): DistRound[] {
  const pool = pairs
    .filter((p) => p.tier <= maxTier(level))
    .filter((p) => (level === 3 ? p.distanceKm <= RULER_MAX_KM : true))
    .filter((p) => (level === 1 ? p.id !== anchor.pair.id : true)) // a âncora é dica, não pergunta
    .map((pair) => ({ id: `p${pair.id}`, pair }));

  const uses = (chosen: typeof pool, city: number) => chosen.filter((c) => c.pair.a === city || c.pair.b === city).length;
  const items = drawItems(pool, count, rand, {
    due,
    accept: (it, chosen) => uses(chosen, it.pair.a) < MAX_PER_CITY && uses(chosen, it.pair.b) < MAX_PER_CITY,
  });

  return items.map(({ id, pair }) => {
    // Sentido aleatório: "A → B" e "B → A" valem o mesmo e treinam a leitura nos dois sentidos.
    const flip = rand() < 0.5;
    const from = cityOf(flip ? pair.b : pair.a), to = cityOf(flip ? pair.a : pair.b);
    const spread = spreadOf(level);
    return { id, answer: pair.distanceKm, pair, from, to, choices: spread ? makeChoices(pair.distanceKm, spread, rand, { cap: MAX_PLAUSIBLE_KM }).choices : undefined };
  });
}
