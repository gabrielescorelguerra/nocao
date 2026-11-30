import { versionNameFromRef } from './version';

test('tag vira versionName', () => {
  expect(versionNameFromRef('refs/tags/v1.2.3', 9)).toBe('1.2.3');
});
test('sem tag usa o número da execução', () => {
  expect(versionNameFromRef('refs/heads/main', 9)).toBe('0.0.0-9');
});
