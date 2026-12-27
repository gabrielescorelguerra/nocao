import { desvio, nocao, tendenciaTexto } from './feedback';

test('desvio em porcentagem, com o lado', () => {
  expect(desvio(1072, 1284)).toBe('17% abaixo do real');
  expect(desvio(1500, 1284)).toBe('17% acima do real');
});
test('na mosca e valor exato', () => {
  expect(desvio(1300, 1284)).toBe('a 1,2% do real');
  expect(desvio(1284, 1284)).toBe('exato');
});
test('erros grandes em vezes, não em porcentagem', () => {
  expect(desvio(5000, 5)).toBe('1.000× o real');
  expect(desvio(300, 1200)).toBe('4× abaixo do real');
});
test('noção e tendência', () => {
  expect(nocao(0.17)).toBe('±17%');
  expect(nocao(1.4)).toBe('±100%');
  expect(tendenciaTexto(0.01).lado).toBe(0);
  expect(tendenciaTexto(Math.log(0.78))).toEqual({ lado: -1, titulo: 'Você subestima.', detalhe: 'Em média, 22% abaixo.' });
  expect(tendenciaTexto(Math.log(3)).detalhe).toBe('Em média, 3× o real.');
});
