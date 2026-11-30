import { errorCota, feedbackLine } from './feedback';

test('erro mostra distância absoluta e percentual', () => {
  expect(feedbackLine(1072, 1284, 'km')).toBe('Errou por 212 km (17%).');
});
test('na mosca', () => expect(feedbackLine(1300, 1284, 'km')).toBe('Na mosca: 1% de diferença.'));
test('cota com sinal', () => {
  expect(errorCota(1072, 1284, 'km')).toBe('−212 km (17%)');
  expect(errorCota(1500, 1284, 'km')).toBe('+216 km (17%)');
});
