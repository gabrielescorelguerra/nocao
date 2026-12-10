import { formatDuration, formatNumber, formatPercent, formatQuantity, formatUnit, THIN_SPACE, UNIT_DECIMALS, type Unit } from './format';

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

test('todas as unidades formatam com as casas padrão', () => {
  const cases: [number, Unit, string][] = [
    [1284, 'km', '1.284'], [350, 'm', '350'], [2500, 'm²', '2.500'], [2.5, 'L', '2,5'], [200, 'ml', '200'],
    [72.4, 'kg', '72,4'], [500, 'g', '500'], [45, 'min', '45'], [3.5, 'h', '3,5'], [12.5, 'km/l', '12,5'], [110, 'km/h', '110'], [87, 'un', '87'],
  ];
  for (const [v, u, n] of cases) expect(formatUnit(v, u)).toBe(`${n}${THIN_SPACE}${u}`);
  expect(Object.keys(UNIT_DECIMALS)).toHaveLength(14);
});
test('duração em h e min', () => {
  expect(formatDuration(860)).toBe(`14${THIN_SPACE}h 20${THIN_SPACE}min`);
  expect(formatDuration(120)).toBe(`2${THIN_SPACE}h`);
  expect(formatDuration(45)).toBe(`45${THIN_SPACE}min`);
});

test('reais: símbolo antes do número, centavos só quando existem', () => {
  expect(formatUnit(5, 'R$')).toBe(`R$${THIN_SPACE}5`);
  expect(formatUnit(4.5, 'R$')).toBe(`R$${THIN_SPACE}4,50`);
  expect(formatUnit(80000, 'R$')).toBe(`R$${THIN_SPACE}80.000`);
  expect(formatUnit(1234.567, 'R$')).toBe(`R$${THIN_SPACE}1.234,57`);
});
