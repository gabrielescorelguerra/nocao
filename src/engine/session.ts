import { meanBias, roundError, scoreChoice, scoreNumeric, signedLog, UNLOCK_MEAN_ERROR } from './scoring';

export type RoundBase = { id: string; answer: number; /** Sessões mistas (treino do dia): a nota de cada rodada segue o nível dela. */ mode?: 'choice' | 'numeric' };
export type Answer = { roundId: string; guess: number; real: number; score: number; relError: number; signedLog: number };

export type Session<R extends RoundBase> = {
  rounds: readonly R[];
  /** Nível jogado: define se a nota é por alternativa ou numérica. */
  mode: 'choice' | 'numeric';
  answers: Answer[];
  index: number;
  phase: 'asking' | 'revealed' | 'done';
};

export function startSession<R extends RoundBase>(rounds: readonly R[], mode: 'choice' | 'numeric'): Session<R> {
  return { rounds, mode, answers: [], index: 0, phase: rounds.length ? 'asking' : 'done' };
}

export function answer<R extends RoundBase>(s: Session<R>, guess: number): Session<R> {
  if (s.phase !== 'asking') return s;
  const r = s.rounds[s.index];
  const score = (r.mode ?? s.mode) === 'choice' ? scoreChoice(guess, r.answer) : scoreNumeric(guess, r.answer);
  const a: Answer = { roundId: r.id, guess, real: r.answer, score, relError: roundError(guess, r.answer), signedLog: signedLog(guess, r.answer) };
  return { ...s, answers: [...s.answers, a], phase: 'revealed' };
}

export function next<R extends RoundBase>(s: Session<R>): Session<R> {
  if (s.phase !== 'revealed') return s;
  const index = s.index + 1;
  return index >= s.rounds.length ? { ...s, index, phase: 'done' } : { ...s, index, phase: 'asking' };
}

export type Summary = {
  total: number;
  meanError: number;
  /** exp(média de ln(palpite/real)): < 1 subestima, > 1 superestima. */
  biasFactor: number;
  worst: string[];
  unlocked: boolean;
};

export function summarize(answers: readonly Answer[], worstCount = 3): Summary {
  const n = answers.length || 1;
  const meanError = answers.reduce((t, a) => t + a.relError, 0) / n;
  const worst = [...answers].filter((a) => a.score < 100).sort((x, y) => Math.abs(y.signedLog) - Math.abs(x.signedLog)).slice(0, worstCount).map((a) => a.roundId);
  return {
    total: answers.reduce((t, a) => t + a.score, 0),
    meanError,
    biasFactor: Math.exp(meanBias(answers.map((a) => a.signedLog))),
    worst,
    unlocked: answers.length > 0 && meanError <= UNLOCK_MEAN_ERROR,
  };
}

/** "Você subestima em 18% em média." */
export function biasText(factor: number): string {
  const pct = Math.round(Math.abs(1 - factor) * 100);
  if (pct < 5) return 'Sem viés relevante: erros para cima e para baixo se equilibram.';
  return factor < 1 ? `Você subestima em ${pct}% em média.` : `Você superestima em ${pct}% em média.`;
}
