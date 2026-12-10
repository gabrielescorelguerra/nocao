import { errorCota, feedbackLine } from './feedback';

test('erro mostra distância absoluta e percentual', () => {
  expect(feedbackLine(1072, 1284, 'km')).toBe('Errou por 212 km (17%).');
});
test('na mosca', () => expect(feedbackLine(1300, 1284, 'km')).toBe('Na mosca: 1% de diferença.'));
test('cota com sinal', () => {
  expect(errorCota(1072, 1284, 'km')).toBe('−212 km (17%)');
  expect(errorCota(1500, 1284, 'km')).toBe('+216 km (17%)');
});

test('erros grandes em vezes, não em porcentagem', () => {
  expect(feedbackLine(5000, 5, 'R$')).toContain('1.000× o real');
  expect(feedbackLine(300, 1200, 'km')).toContain('4× abaixo do real');
  expect(feedbackLine(1500, 1000, 'km')).toContain('(50%)');
});
