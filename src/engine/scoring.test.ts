import { isMosca, relativeError, scoreChoice, scoreNumeric, ZERO } from './scoring';

test('na mosca até ~5% vale 100', () => {
  expect(scoreNumeric(1284, 1284)).toBe(100);
  expect(scoreNumeric(1284 * 1.04, 1284)).toBe(100);
  expect(scoreNumeric(1284 / 1.04, 1284)).toBe(100);
  expect(isMosca(1284 * 1.2, 1284)).toBe(false);
});
test('cai de forma monótona e chega a zero perto de 60%', () => {
  const xs = [1.06, 1.1, 1.2, 1.3, 1.4, 1.5].map((f) => scoreNumeric(1000 * f, 1000));
  for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeLessThanOrEqual(xs[i - 1]);
  expect(scoreNumeric(1000 * Math.exp(ZERO), 1000)).toBe(0);
  expect(scoreNumeric(5000, 1000)).toBe(0);
});
test('simétrico em escala log: 2× a mais vale igual a 2× a menos', () => {
  expect(scoreNumeric(2000, 1000)).toBe(scoreNumeric(500, 1000));
});
test('alternativas valem tudo ou nada', () => {
  expect(scoreChoice(408, 408)).toBe(100);
  expect(scoreChoice(700, 408)).toBe(0);
});
test('erro relativo mostrado é linear', () => {
  expect(relativeError(1072, 1284)).toBeCloseTo(0.165, 2);
});
