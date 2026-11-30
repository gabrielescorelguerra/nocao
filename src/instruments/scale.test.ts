import { fromFraction, toFraction } from './scale';

const log = { min: 10, max: 5000, kind: 'log' as const };
test('ida e volta na escala log', () => {
  for (const v of [10, 408, 1284, 5000]) expect(fromFraction(toFraction(v, log), log)).toBeCloseTo(v, 6);
});
test('linear', () => expect(toFraction(50, { min: 0, max: 100, kind: 'linear' })).toBe(0.5));
test('fora da faixa é limitado', () => expect(toFraction(99999, log)).toBe(1));
