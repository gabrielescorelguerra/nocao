import { meanBias } from './scoring';
import { shuffle, type Rand } from './rng';
import type { Answer, RoundBase } from './session';

const LIMITE_FILA = Math.log(1.25);

/** O mínimo de um jogo que o treino precisa (o registry real satisfaz isso). */
export type JogoTreino = {
  id: string;
  levels: readonly { n: number; answer: { kind: string } }[];
  generateRounds(level: number, count: number, ctx: { rand: Rand; due: readonly string[] }): RoundBase[];
};
export type EstadoJogo = { unlocked: number; due: readonly string[]; /** Erro médio recente; sem sessões = undefined. */ erro?: number };

/** Uma rodada de sessão: de qual jogo e nível ela vem. Na sessão comum, todas são do mesmo jogo e nível. */
export type Item<R extends RoundBase = RoundBase> = { key: string; jogo: string; level: number; round: R; /** Revisão: o palpite antigo. */ antes?: number };

/** Peso de um jogo no treino: quanto pior o erro recente, mais rodadas. Nunca jogado conta como erro de 35%. */
export const pesoTreino = (erro?: number) => Math.min(1, Math.max(0.08, erro ?? 0.35));

/** Divide `total` rodadas entre os pesos, pelo maior resto, com pelo menos 1 para cada jogo. */
export function divide(pesos: readonly number[], total: number): number[] {
  const n = pesos.length;
  if (!n) return [];
  if (total <= n) return pesos.map((_, i) => (i < total ? 1 : 0));
  const resto = total - n;
  const soma = pesos.reduce((a, b) => a + b, 0) || 1;
  const exato = pesos.map((p) => (p / soma) * resto);
  const base = exato.map(Math.floor);
  let falta = resto - base.reduce((a, b) => a + b, 0);
  const ordem = exato.map((e, i) => [e - Math.floor(e), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of ordem) { if (falta <= 0) break; base[i]++; falta--; }
  return base.map((b) => b + 1);
}

/**
 * Treino do dia: 10 rodadas misturando os jogos, no nível mais alto liberado de cada um,
 * com mais rodadas onde o erro recente é maior. Os itens devidos de cada jogo entram primeiro.
 */
export function planejaTreino(jogos: readonly JogoTreino[], estado: (id: string) => EstadoJogo, rand: Rand, total = 10): Item[] {
  const est = jogos.map((j) => estado(j.id));
  const qtd = divide(est.map((e) => pesoTreino(e.erro)), total);
  const itens: Item[] = [];
  jogos.forEach((j, i) => {
    if (!qtd[i]) return;
    const level = Math.min(est[i].unlocked, j.levels.length);
    const mode = j.levels[level - 1].answer.kind === 'choices' ? 'choice' as const : 'numeric' as const;
    for (const r of j.generateRounds(level, qtd[i], { rand, due: est[i].due })) {
      itens.push({ key: `${j.id}:${r.id}`, jogo: j.id, level, round: { ...r, mode } });
    }
  });
  return shuffle(itens, rand);
}

/** Fecha uma sessão: um registro por jogo, com o erro médio e o viés das rodadas dele. */
export function porJogo(itens: readonly Item[], answers: readonly Answer[]): { jogo: string; n: number; erro: number; vies: number; erradas: string[]; acertadas: string[] }[] {
  const porKey = new Map(answers.map((a) => [a.roundId, a]));
  return [...new Set(itens.map((i) => i.jogo))].flatMap((jogo) => {
    const xs = itens.filter((i) => i.jogo === jogo && porKey.has(i.key)).map((i) => ({ id: i.round.id, a: porKey.get(i.key)! }));
    if (!xs.length) return [];
    return [{
      jogo, n: xs.length,
      erro: xs.reduce((s, x) => s + x.a.relError, 0) / xs.length,
      vies: meanBias(xs.map((x) => x.a.signedLog)),
      // Volta quem ficou além do 2º anel (25%); sai da fila quem entrou nele.
      erradas: xs.filter((x) => Math.abs(x.a.signedLog) > LIMITE_FILA).map((x) => x.id),
      acertadas: xs.filter((x) => Math.abs(x.a.signedLog) <= LIMITE_FILA).map((x) => x.id),
    }];
  });
}
