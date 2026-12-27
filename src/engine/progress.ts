import type { Summary } from './session';

export type SessionRecord = { at: number; level: number; total: number; meanError: number; biasFactor: number };
export type GameProgress = {
  /** Maior nível liberado (1..N). */
  unlocked: number;
  /** Melhor total de sessão por nível. */
  best: Record<number, number>;
  /** Ids dos itens mais errados, a repetir antes. */
  due: string[];
  history: SessionRecord[];
};

export const emptyProgress = (): GameProgress => ({ unlocked: 1, best: {}, due: [], history: [] });
const MAX_HISTORY = 50;
export const MAX_DUE = 30;

/** Aplica o resultado de uma sessão ao progresso (função pura). */
export function recordSession(p: GameProgress, level: number, levelCount: number, sum: Summary, played: readonly string[], now: number): GameProgress {
  const unlocked = sum.unlocked && level === p.unlocked ? Math.min(level + 1, levelCount) : p.unlocked;
  // Itens acertados em cheio saem da fila; os piores desta sessão entram na frente.
  const stillDue = p.due.filter((id) => !played.includes(id) || sum.worst.includes(id));
  const due = [...sum.worst, ...stillDue.filter((id) => !sum.worst.includes(id))].slice(0, MAX_DUE);
  return {
    unlocked,
    best: { ...p.best, [level]: Math.max(p.best[level] ?? 0, sum.total) },
    due,
    history: [...p.history, { at: now, level, total: sum.total, meanError: sum.meanError, biasFactor: sum.biasFactor }].slice(-MAX_HISTORY),
  };
}

export const bestOverall = (p: GameProgress) => Math.max(0, ...Object.values(p.best));
