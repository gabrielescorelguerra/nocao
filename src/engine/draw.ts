import { shuffle, type Rand } from './rng';

export type Item = { id: string };

/**
 * Sorteia `count` itens sem repetição de um `pool`. Os itens "devidos" (errados em sessões anteriores)
 * que existirem no pool entram primeiro, no máximo `maxDue`, e caem nas primeiras posições
 * (repetição espaçada: voltam antes). `accept` permite o jogo vetar itens (ex.: par já usado).
 */
export function drawItems<T extends Item>(
  pool: readonly T[], count: number, rand: Rand, opts: { due?: readonly string[]; maxDue?: number; accept?: (item: T, chosen: T[]) => boolean } = {},
): T[] {
  const { due = [], maxDue = 3, accept = () => true } = opts;
  const chosen: T[] = [];
  const byId = new Map(pool.map((p) => [p.id, p]));

  const dueItems = shuffle(due.filter((id) => byId.has(id)), rand).slice(0, maxDue).map((id) => byId.get(id)!);
  for (const it of dueItems) if (chosen.length < count && accept(it, chosen)) chosen.push(it);
  const dueChosen = chosen.length;

  // Devidos além de `maxDue` ficam para a próxima sessão: não entram no sorteio comum.
  const dueSet = new Set(due);
  for (const it of shuffle(pool, rand)) {
    if (chosen.length >= count) break;
    if (dueSet.has(it.id) || !accept(it, chosen)) continue;
    chosen.push(it);
  }
  // Os devidos ficam entre as 5 primeiras rodadas, em posições embaralhadas: voltam cedo, mas sem padrão fixo.
  const head = shuffle(chosen.slice(0, dueChosen).concat(chosen.slice(dueChosen, Math.max(5, dueChosen))), rand);
  return [...head, ...chosen.slice(Math.max(5, dueChosen))];
}
