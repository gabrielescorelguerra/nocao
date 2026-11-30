import { formatNumber, formatPercent, formatQuantity, THIN_SPACE } from './format';

test('separador brasileiro', () => {
  expect(formatNumber(1284)).toBe('1.284');
  expect(formatNumber(2.5)).toBe('2,5');
  expect(formatNumber(1234567.25, 2)).toBe('1.234.567,25');
  expect(formatNumber(12)).toBe('12');
});
test('zeros de inteiros são preservados', () => {
  expect(formatNumber(10, 0)).toBe('10');
  expect(formatNumber(780, 0)).toBe('780');
  expect(formatNumber(1000)).toBe('1.000');
  expect(formatNumber(2.0)).toBe('2');
  expect(formatNumber(2.50, 2)).toBe('2,5');
});
test('negativos usam sinal de menos tipográfico', () => {
  expect(formatNumber(-212, 0)).toBe('−212');
});
test('quantidade com espaço fino', () => {
  expect(formatQuantity(1284, 'km')).toBe(`1.284${THIN_SPACE}km`);
  expect(formatQuantity(2.5, 'L')).toBe(`2,5${THIN_SPACE}L`);
});
test('percentual', () => expect(formatPercent(0.17)).toBe('17%'));
