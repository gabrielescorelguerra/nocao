import { revealPlan } from './reveal';

test('com mapa animado cabe em 1,8 s e as etapas são sequenciais', () => {
  const p = revealPlan({ animatesStage: true, reduced: false });
  expect(p.total).toBeLessThanOrEqual(1800);
  expect(p.starts).toEqual([...p.starts].sort((a, b) => a - b));
});
test('sem animação de mapa é mais curto', () => {
  expect(revealPlan({ animatesStage: false, reduced: false }).total).toBeLessThan(revealPlan({ animatesStage: true, reduced: false }).total);
});
test('reduzir movimento: tudo junto, fade de 150 ms', () => {
  expect(revealPlan({ animatesStage: true, reduced: true })).toEqual({ starts: [0, 0, 0, 0], total: 150 });
});
