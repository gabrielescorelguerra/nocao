import type { GameProgress } from './progress';

export type GameStats = { sessions: number; best: number; unlocked: number; recentMeanError?: number };

/** Mais recentes primeiro: média do erro (linear) das últimas `n` sessões. */
export function gameStats(p: GameProgress, n = 5): GameStats {
  const recent = p.history.slice(-n);
  return {
    sessions: p.history.length,
    best: Math.max(0, ...Object.values(p.best)),
    unlocked: p.unlocked,
    recentMeanError: recent.length ? recent.reduce((a, h) => a + h.meanError, 0) / recent.length : undefined,
  };
}

export function overallStats(list: readonly GameProgress[]) {
  const per = list.map((p) => gameStats(p));
  return { sessions: per.reduce((a, s) => a + s.sessions, 0), played: per.filter((s) => s.sessions > 0).length };
}
