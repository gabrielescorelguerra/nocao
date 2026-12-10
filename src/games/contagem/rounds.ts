import { makeChoices } from '@/engine/choices';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import type { SceneKind } from './scene';

export type ContagemRound = RoundBase & { kind: SceneKind; seed: number; choices?: number[] };

/** Faixa de quantidades por nível: do fácil de agrupar à multidão densa. */
export const range = (level: number): [number, number] =>
  level === 1 ? [20, 150] : level === 2 ? [15, 400] : level === 3 ? [12, 3000] : level === 4 ? [30, 800] : [100, 2500];
export const kindOf = (level: number): SceneKind => (level === 1 ? 'fileiras' : level <= 3 ? 'nuvem' : 'multidao');
export const MAX_PLAUSIBLE = 5000;

/** Sorteia em escala logarítmica: 30 e 300 são tão prováveis quanto 300 e 3000. */
const logUniform = (lo: number, hi: number, rand: Rand) => Math.round(Math.exp(Math.log(lo) + rand() * (Math.log(hi) - Math.log(lo))));

/** Rodadas inéditas a cada sessão (não há banco de itens): não há repetição espaçada. */
export function generateRounds(level: number, count: number, { rand }: { rand: Rand; due: readonly string[] }): ContagemRound[] {
  const [lo, hi] = range(level);
  const spread = level === 1 ? 'wide' : level === 2 ? 'close' : undefined;
  const used = new Set<number>();
  return Array.from({ length: count }, (_, i) => {
    let n = logUniform(lo, hi, rand);
    // Quantidades muito parecidas na mesma sessão deixam a rodada repetida: afasta em pelo menos 12%.
    for (let t = 0; t < 20 && [...used].some((u) => Math.abs(u - n) / n < 0.12); t++) n = logUniform(lo, hi, rand);
    used.add(n);
    const seed = Math.floor(rand() * 2 ** 31);
    return {
      id: `c${level}-${i}-${seed}`, answer: n, kind: kindOf(level), seed,
      choices: spread ? makeChoices(n, spread, rand, { cap: MAX_PLAUSIBLE }).choices : undefined,
    };
  });
}
