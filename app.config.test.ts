import { splashColors } from './app.config';
import { base } from './src/theme/colors';

test('cores da splash espelham o tema', () => {
  expect(splashColors.light).toBe(base.light.paper);
  expect(splashColors.dark).toBe(base.dark.paper);
});
