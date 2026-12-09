import { emptyProgress, type GameProgress } from './progress';
import { gameStats, overallStats } from './stats';

const h = (meanError: number) => ({ at: 0, level: 1, total: 500, meanError, biasFactor: 1 });
describe('stats', () => {
  it('vazio', () => {
    expect(gameStats(emptyProgress())).toEqual({ sessions: 0, best: 0, unlocked: 1, recentMeanError: undefined });
  });
  it('média das últimas n sessões', () => {
    const p: GameProgress = { ...emptyProgress(), best: { 1: 600, 2: 800 }, history: [h(0.9), h(0.2), h(0.4)] };
    expect(gameStats(p, 2)).toMatchObject({ sessions: 3, best: 800 });
    expect(gameStats(p, 2).recentMeanError).toBeCloseTo(0.3);
    expect(overallStats([p, emptyProgress()])).toEqual({ sessions: 3, played: 1 });
  });
});
