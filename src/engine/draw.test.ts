import { drawItems } from './draw';
import { seeded } from './rng';

const pool = Array.from({ length: 100 }, (_, i) => ({ id: `p${i}` }));

test('sorteia 10 itens distintos', () => {
  const r = drawItems(pool, 10, seeded(1));
  expect(r).toHaveLength(10);
  expect(new Set(r.map((x) => x.id)).size).toBe(10);
});
test('itens devidos entram, no máximo 3, e nas 5 primeiras rodadas', () => {
  for (let s = 0; s < 30; s++) {
    const due = ['p7', 'p8', 'p9', 'p10'];
    const ids = drawItems(pool, 10, seeded(s), { due }).map((x) => x.id);
    const dueIn = ids.filter((id) => due.includes(id));
    expect(dueIn).toHaveLength(3);
    dueIn.forEach((id) => expect(ids.indexOf(id)).toBeLessThan(5));
  }
});
test('devidos fora do pool são ignorados', () => {
  expect(drawItems(pool, 10, seeded(2), { due: ['zzz'] })).toHaveLength(10);
});
test('accept veta itens (ex.: par repetido ou muito curto)', () => {
  const r = drawItems(pool, 10, seeded(3), { accept: (it) => Number(it.id.slice(1)) % 2 === 0 });
  r.forEach((x) => expect(Number(x.id.slice(1)) % 2).toBe(0));
});
test('pool pequeno devolve só o que há', () => {
  expect(drawItems(pool.slice(0, 4), 10, seeded(4))).toHaveLength(4);
});
