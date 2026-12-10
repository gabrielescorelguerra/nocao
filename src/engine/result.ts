import { formatNumber, formatPercent } from '@/units/format';
import { UNLOCK_MEAN_ERROR, isMosca } from './scoring';
import { biasText, summarize, type Answer, type RoundBase, type Summary } from './session';

export type WorstItem = { roundId: string; guess: number; real: number; /** (palpite − real) / real, com sinal. */ signedRel: number };

export type Progression =
  | { kind: 'unlocked'; nextLevel: number }   // acabou de liberar o próximo nível
  | { kind: 'missing'; nextLevel: number }    // jogou o nível mais alto liberado, mas não atingiu o erro médio
  | { kind: 'finished' }                      // último nível, na meta
  | { kind: 'none' };                         // rejogou um nível mais baixo

export type SessionResult = {
  summary: Summary;
  total: number;
  /** Total máximo possível (100 por rodada). */
  max: number;
  mosca: number;
  rounds: number;
  worst: WorstItem[];
  bias: string;
  progression: Progression;
};

/** Monta o que a tela de fim de sessão mostra. `unlockedBefore` é o nível mais alto liberado ANTES desta sessão. */
export function buildResult<R extends RoundBase>(answers: readonly Answer[], _rounds: readonly R[], opts: { level: number; levelCount: number; unlockedBefore: number }): SessionResult {
  const summary = summarize(answers);
  const worst = summary.worst.map((id) => {
    const a = answers.find((x) => x.roundId === id)!;
    return { roundId: id, guess: a.guess, real: a.real, signedRel: (a.guess - a.real) / a.real };
  });
  const atTop = opts.level === opts.unlockedBefore;
  const progression: Progression =
    atTop && summary.unlocked && opts.level < opts.levelCount ? { kind: 'unlocked', nextLevel: opts.level + 1 }
    : atTop && summary.unlocked ? { kind: 'finished' }
    : atTop && opts.level < opts.levelCount ? { kind: 'missing', nextLevel: opts.level + 1 }
    : { kind: 'none' };
  return {
    summary, total: summary.total, max: answers.length * 100, rounds: answers.length,
    mosca: answers.filter((a) => isMosca(a.guess, a.real)).length, worst, bias: biasText(summary.biasFactor), progression,
  };
}

/** Texto de progressão, no tom de instrutor técnico. */
export function progressionText(p: Progression): string | undefined {
  switch (p.kind) {
    case 'unlocked': return `Nível ${p.nextLevel} liberado.`;
    case 'missing': return `Para liberar o nível ${p.nextLevel}: erro médio de até ${formatPercent(UNLOCK_MEAN_ERROR)}.`;
    case 'finished': return 'Último nível concluído.';
    default: return undefined;
  }
}

/** "−28%" / "+12%" para o desvio de um palpite. */
export const signedPercent = (rel: number) => `${rel < 0 ? '−' : '+'}${formatNumber(Math.abs(rel) * 100, 0)}%`;
