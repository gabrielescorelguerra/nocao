// Pontuação por erro relativo, em escala logarítmica: errar 2× para cima ou para baixo pesa igual.
// erro = |ln(palpite / real)|.

/** Até aqui é "na mosca" (≈ 5%). */
export const MOSCA = 0.05;
/** A partir daqui a nota é zero (ln 1,6: ≈ 60% acima). */
export const ZERO = Math.log(1.6);
/** Erro médio máximo (relativo, linear) para desbloquear o próximo nível. Ajustável. */
export const UNLOCK_MEAN_ERROR = 0.25;
export const ROUNDS_PER_SESSION = 10;

export const logError = (guess: number, real: number) => Math.abs(Math.log(guess / real));
/** Erro relativo linear: |palpite − real| / real. */
export const relativeError = (guess: number, real: number) => Math.abs(guess - real) / real;
/**
 * Erro de uma rodada na média: no máximo 100%. Para baixo o erro já não passa disso (palpite zero);
 * sem o teto, um só palpite 75× acima apagaria as outras nove rodadas.
 */
export const roundError = (guess: number, real: number) => Math.min(1, relativeError(guess, real));
/** Teto do viés por rodada: 4×, a borda do mapa. */
const VIES_MAX = Math.log(4);
/** Média de ln(palpite/real), com o mesmo cuidado contra um palpite muito fora. */
export const meanBias = (logs: readonly number[]) =>
  logs.length ? logs.reduce((s, l) => s + Math.max(-VIES_MAX, Math.min(VIES_MAX, l)), 0) / logs.length : 0;
/** ln(palpite/real): negativo = subestimou. */
export const signedLog = (guess: number, real: number) => Math.log(guess / real);

export const isMosca = (guess: number, real: number) => logError(guess, real) <= MOSCA;

/** 100 na mosca, queda suave (cosseno) até 0 em ZERO. */
export function scoreNumeric(guess: number, real: number): number {
  const e = logError(guess, real);
  if (e <= MOSCA) return 100;
  if (e >= ZERO) return 0;
  const t = (e - MOSCA) / (ZERO - MOSCA);
  return Math.round(100 * (0.5 + 0.5 * Math.cos(Math.PI * t)));
}

/** Alternativas: acertou = 100, errou = 0 (o feedback mostra a distância da escolhida). */
export const scoreChoice = (chosen: number, real: number) => (chosen === real ? 100 : 0);
