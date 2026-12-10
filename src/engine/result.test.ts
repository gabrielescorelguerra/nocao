import { buildResult, progressionText, signedPercent } from './result';
import { answer, next, startSession } from './session';

const rounds = Array.from({ length: 5 }, (_, i) => ({ id: `r${i}`, answer: 1000 }));
const play = (guesses: number[]) => {
  let s = startSession(rounds, 'numeric');
  for (const g of guesses) s = next(answer(s, g));
  return s.answers;
};
const opts = (o: Partial<{ level: number; levelCount: number; unlockedBefore: number }> = {}) => ({ level: 1, levelCount: 5, unlockedBefore: 1, ...o });

test('total, máximo, moscas e piores', () => {
  const r = buildResult(play([1000, 1020, 500, 2000, 1300]), rounds, opts());
  expect(r.max).toBe(500);
  expect(r.mosca).toBe(2);
  // 2× e 0,5× empatam em escala log (ambos os piores); depois 1,3×.
  expect(r.worst.slice(0, 2).map((w) => w.roundId).sort()).toEqual(['r2', 'r3']);
  expect(r.worst[2].roundId).toBe('r4');
  expect(r.worst.find((w) => w.roundId === 'r3')!.signedRel).toBe(1);
  expect(r.worst.find((w) => w.roundId === 'r2')!.signedRel).toBe(-0.5);
});
test('libera o próximo nível ao bater a meta no nível mais alto liberado', () => {
  const r = buildResult(play([1000, 1100, 900, 1000, 1200]), rounds, opts());
  expect(r.progression).toEqual({ kind: 'unlocked', nextLevel: 2 });
  expect(progressionText(r.progression)).toBe('Nível 2 liberado.');
});
test('não atingiu a meta: explica o critério', () => {
  const r = buildResult(play([100, 100, 100, 100, 100]), rounds, opts());
  expect(progressionText(r.progression)).toBe('Para liberar o nível 2: erro médio de até 25%.');
});
test('rejogar nível baixo não mostra progressão; último nível concluído sim', () => {
  expect(buildResult(play([1000, 1000, 1000, 1000, 1000]), rounds, opts({ level: 1, unlockedBefore: 3 })).progression.kind).toBe('none');
  expect(buildResult(play([1000, 1000, 1000, 1000, 1000]), rounds, opts({ level: 5, unlockedBefore: 5 })).progression.kind).toBe('finished');
});
test('viés vem do motor', () => {
  expect(buildResult(play([800, 800, 800, 800, 800]), rounds, opts()).bias).toBe('Você subestima em 20% em média.');
});
test('desvio com sinal tipográfico', () => {
  expect(signedPercent(-0.28)).toBe('−28%');
  expect(signedPercent(0.12)).toBe('+12%');
});
