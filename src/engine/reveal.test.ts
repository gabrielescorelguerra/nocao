import { revealPlan } from './reveal';

test('cabe em 1,5 s e as etapas são sequenciais', () => {
  const p = revealPlan(false);
  expect(p.total).toBeLessThanOrEqual(1500);
  expect(p.starts).toEqual([...p.starts].sort((a, b) => a - b));
});
test('reduzir movimento: tudo junto, fade de 150 ms', () => {
  expect(revealPlan(true)).toEqual({ starts: [0, 0, 0, 0], total: 150 });
});
