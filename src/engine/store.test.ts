import { createProgressStore } from './store';
import { memoryKV } from './storage';

const sum = { total: 800, meanError: 0.1, biasFactor: 0.95, worst: ['p1'], unlocked: true };

test('persiste e reidrata do KV', () => {
  const kv = memoryKV();
  createProgressStore(kv).record('distancias', 1, 5, sum, ['p1', 'p2'], 1);
  const again = createProgressStore(kv).get('distancias');
  expect(again.unlocked).toBe(2);
  expect(again.best[1]).toBe(800);
  expect(again.due).toEqual(['p1']);
});
test('notifica assinantes e devolve a mesma referência sem mudanças', () => {
  const s = createProgressStore(memoryKV());
  const fn = jest.fn();
  s.subscribe(fn);
  expect(s.get('x')).toBe(s.get('x'));
  s.record('x', 1, 5, sum, [], 1);
  expect(fn).toHaveBeenCalledTimes(1);
});
test('JSON corrompido volta ao progresso vazio', () => {
  const kv = memoryKV();
  kv.set('progress:y', '{nope');
  expect(createProgressStore(kv).get('y').unlocked).toBe(1);
});
