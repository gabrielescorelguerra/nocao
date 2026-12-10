import { seeded } from '@/engine/rng';
import { anchor, items } from './data';
import { contextNote } from './note';
import { biasInsight } from './insight';
import { generateRounds, maxTier } from './rounds';

describe('dados', () => {
  test('ids únicos e áreas ≥ 12 m²', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    items.forEach((i) => expect(i.m2).toBeGreaterThanOrEqual(12));
  });
  test('âncora: quadra de basquete 420 m²', () => expect(anchor.m2).toBe(420));
  test('pool de cada nível comporta 10 rodadas', () => {
    for (const level of [1, 2, 3, 4, 5]) expect(generateRounds(level, 10, { rand: seeded(1), due: [] })).toHaveLength(10);
  });
});

describe.each([1, 2, 3, 4, 5])('rodadas do nível %i', (level) => {
  test('distintas, no tier do nível; alternativas só nos níveis 1 e 2', () => {
    for (let s = 0; s < 20; s++) {
      const r = generateRounds(level, 10, { rand: seeded(s), due: [] });
      expect(new Set(r.map((x) => x.id)).size).toBe(10);
      for (const x of r) {
        expect(x.item.tier).toBeLessThanOrEqual(maxTier(level));
        if (level === 4) expect(x.item.dims).toBeDefined();
        if (level === 1) expect(x.id).not.toBe(anchor.id);
        if (level <= 2) { expect(x.choices).toHaveLength(4); expect(x.choices).toContain(x.answer); } else expect(x.choices).toBeUndefined();
      }
    }
  });
});

test('nota de contexto sempre existe e é estável', () => {
  for (const [i, item] of items.entries()) {
    const round = { id: item.id, answer: item.m2, item };
    expect(contextNote(round).length).toBeGreaterThan(3);
    expect(contextNote(round)).toBe(contextNote(round));
    expect(i).toBeGreaterThanOrEqual(0);
  }
});

test('viés: sem amostras suficientes não comenta', () => expect(biasInsight([], [])).toBeUndefined());
