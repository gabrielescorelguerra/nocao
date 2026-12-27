import { MOSCA, logError, signedLog } from './scoring';

/**
 * Mapa de curvas de nível do erro (direção D). O cume é o valor real; cada anel é uma faixa de erro
 * logarítmico: 5% (na mosca), 25%, 50% e 2×. Fora do último anel, "fora do mapa".
 * Coordenadas em unidades de mapa: o anel de 2× fica no raio 1,18; a borda, em 1,55.
 */
export const LIMITES = [MOSCA, Math.log(1.25), Math.log(1.5), Math.log(2)] as const;
export const RAIOS = [0.22, 0.52, 0.84, 1.18] as const;
export const BORDA = 1.55;
export const ROTULOS_ANEIS = ['5%', '25%', '50%', '2×'] as const;
const ERRO_BORDA = Math.log(4);

/** 1 = na mosca … 4 = até 2×; 5 = fora do mapa. */
export function anelDe(guess: number, real: number): 1 | 2 | 3 | 4 | 5 {
  const e = logError(guess, real);
  const i = LIMITES.findIndex((l) => e <= l + 1e-9);
  return (i === -1 ? 5 : i + 1) as 1 | 2 | 3 | 4 | 5;
}

export function nomeAnel(n: number): string {
  if (n === 1) return 'Na mosca';
  return n <= 4 ? `${n}º anel` : 'Fora do mapa';
}

/** Revisão: "3º → 1º anel", "Fora → 2º anel", "2º anel → na mosca". */
export function mudancaAnel(antes: number, agora: number): string {
  if (antes === agora) return nomeAnel(agora);
  const de = antes === 5 ? 'Fora' : antes === 1 ? 'Na mosca' : agora === 1 || agora === 5 ? `${antes}º anel` : `${antes}º`;
  return `${de} → ${agora === 1 ? 'na mosca' : agora === 5 ? 'fora' : `${agora}º anel`}`;
}

/** Distância ao cume para um erro |ln|: linear por faixa entre os anéis, presa perto da borda. */
export function raioDe(erroLog: number): number {
  const xs = [0, ...LIMITES, ERRO_BORDA];
  const ys = [0, ...RAIOS, BORDA * 0.96];
  const e = Math.max(0, erroLog);
  for (let i = 1; i < xs.length; i++) {
    if (e <= xs[i]) return ys[i - 1] + ((e - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1];
}

/** Número estável de 0 a 1 a partir de um texto (o id da rodada): o mesmo ponto cai sempre no mesmo lugar. */
export function semente(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10007) / 10007;
}

/**
 * Onde o palpite cai no mapa. Abaixo do real fica à esquerda; acima, à direita.
 * O ângulo varia até ±50° em torno do eixo, pela semente, para os pontos não se empilharem.
 */
export function posicao(guess: number, real: number, seed: string): { x: number; y: number } {
  const sl = signedLog(guess, real);
  const r = raioDe(Math.abs(sl));
  const desvio = (semente(seed) - 0.5) * (100 * Math.PI) / 180;
  const ang = (sl < 0 ? Math.PI : 0) + (sl < 0 ? -desvio : desvio);
  return { x: r * Math.cos(ang), y: r * Math.sin(ang) };
}

/** Uma sessão como ponto: a distância é o erro médio dela; o lado, o do viés. */
export function posicaoSessao(erro: number, vies: number, seed: string): { x: number; y: number } {
  return posicao(Math.exp((vies < 0 ? -1 : 1) * Math.log(1 + erro)), 1, seed);
}

/** Seta da tendência: média de ln(palpite/real); comprimento pelo mesmo raio dos anéis. */
export function tendencia(signedLogs: readonly number[]): { dx: number; media: number } {
  const media = signedLogs.length ? signedLogs.reduce((a, b) => a + b, 0) / signedLogs.length : 0;
  return { dx: Math.sign(media) * raioDe(Math.abs(media)), media };
}
