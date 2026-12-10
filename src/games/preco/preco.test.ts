import { seeded } from '@/engine/rng';
import { formatMoneyTick } from '@/units/format';
import { anchor, items } from './data';
import { contextNote } from './note';
import { generateRounds, poolFor } from './rounds';

const cats = ['todas', 'dia', 'contas', 'grandes'];

test('dados: ids únicos, preços dentro da régua, ≥ 10 itens por categoria', () => {
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  items.forEach((i) => { expect(i.brl).toBeGreaterThanOrEqual(5); expect(i.brl).toBeLessThanOrEqual(1_000_000); });
  for (const c of ['dia', 'contas', 'grandes']) expect(items.filter((i) => i.cat === c).length).toBeGreaterThanOrEqual(10);
});
test('rótulos de régua em reais', () => expect([1, 100, 10_000, 1_000_000].map(formatMoneyTick).map((s) => s.replace(/ /g, ' '))).toEqual(['R$ 1', 'R$ 100', 'R$ 10 mil', 'R$ 1 mi']));

describe.each(cats.flatMap((c) => [1, 2, 3, 4, 5].map((l) => [c, l] as const)))('categoria %s, nível %i', (cat, level) => {
  test('10 rodadas distintas da categoria; alternativas só em 1 e 2', () => {
    for (let s = 0; s < 10; s++) {
      expect(poolFor(level, cat, 10).length).toBeGreaterThanOrEqual(10);
      const r = generateRounds(level, 10, { rand: seeded(s), due: [], category: cat });
      expect(new Set(r.map((x) => x.id)).size).toBe(10);
      for (const x of r) {
        if (cat !== 'todas') expect(x.item.cat).toBe(cat);
        if (level === 1) expect(x.id).not.toBe(anchor.id);
        if (level <= 2) { expect(x.choices).toHaveLength(4); expect(x.choices).toContain(x.answer); } else expect(x.choices).toBeUndefined();
        expect(contextNote(x).length).toBeGreaterThan(5);
      }
    }
  });
});
