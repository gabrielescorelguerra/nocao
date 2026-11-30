import { bestOverall, emptyProgress, recordSession } from './progress';
import type { Summary } from './session';

const sum = (o: Partial<Summary> = {}): Summary => ({ total: 600, meanError: 0.2, biasFactor: 0.9, worst: ['x1', 'x2'], unlocked: true, ...o });

test('desbloqueia o próximo nível só quando joga o nível mais alto liberado', () => {
  let p = recordSession(emptyProgress(), 1, 5, sum(), [], 1);
  expect(p.unlocked).toBe(2);
  p = recordSession(p, 1, 5, sum(), [], 2); // rejogar nível 1 não avança
  expect(p.unlocked).toBe(2);
  p = recordSession(p, 2, 5, sum({ unlocked: false }), [], 3);
  expect(p.unlocked).toBe(2);
});
test('não passa do último nível', () => {
  expect(recordSession({ ...emptyProgress(), unlocked: 5 }, 5, 5, sum(), [], 1).unlocked).toBe(5);
});
test('guarda o melhor total por nível', () => {
  let p = recordSession(emptyProgress(), 1, 5, sum({ total: 700 }), [], 1);
  p = recordSession(p, 1, 5, sum({ total: 500 }), [], 2);
  expect(p.best[1]).toBe(700);
  expect(bestOverall(p)).toBe(700);
});
test('piores entram na fila; itens acertados saem', () => {
  let p = recordSession(emptyProgress(), 1, 5, sum({ worst: ['a', 'b', 'c'] }), ['a', 'b', 'c', 'd'], 1);
  expect(p.due).toEqual(['a', 'b', 'c']);
  p = recordSession(p, 1, 5, sum({ worst: ['e'] }), ['a', 'b', 'x'], 2); // a e b jogados e fora dos piores → saem
  expect(p.due).toEqual(['e', 'c']);
});
test('histórico limitado', () => {
  let p = emptyProgress();
  for (let i = 0; i < 70; i++) p = recordSession(p, 1, 5, sum(), [], i);
  expect(p.history).toHaveLength(50);
});
