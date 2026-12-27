import { formatTyped, parseTyped, typeKey } from './typing';

test('digitação com agrupamento brasileiro', () => {
  expect(formatTyped('1284')).toBe('1.284');
  expect(formatTyped('1284,5')).toBe('1.284,5');
  expect(formatTyped('12,')).toBe('12,');
  expect(parseTyped('1284,5')).toBe(1284.5);
});
test('teclas: dígitos, vírgula única, apagar, limite e zero à esquerda', () => {
  let t = '';
  for (const k of ['0', '5', '1', ',', ',', '2']) t = typeKey(t, k);
  expect(t).toBe('51,2');
  expect(typeKey(t, '<')).toBe('51,');
  expect(typeKey('', ',')).toBe('');
  expect(typeKey('123456789', '7')).toBe('123456789');
  expect(typeKey('12', '000')).toBe('12000');
  expect(typeKey('1234567', '000')).toBe('1234567');
  expect(typeKey('', '000')).toBe('');
  expect(typeKey('4,50', '1')).toBe('4,50');
});
