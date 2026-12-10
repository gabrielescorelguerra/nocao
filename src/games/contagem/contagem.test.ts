import { seeded } from '@/engine/rng';
import { layoutScene } from './scene';
import { generateRounds, range } from './rounds';
import { contextNote } from './note';

describe.each([1, 2, 3, 4, 5])('nível %i', (level) => {
  test('10 rodadas na faixa, alternativas só nos níveis 1 e 2', () => {
    for (let s = 0; s < 20; s++) {
      const r = generateRounds(level, 10, { rand: seeded(s), due: [] });
      expect(new Set(r.map((x) => x.id)).size).toBe(10);
      for (const x of r) {
        expect(x.answer).toBeGreaterThanOrEqual(range(level)[0]);
        expect(x.answer).toBeLessThanOrEqual(range(level)[1]);
        if (level <= 2) { expect(x.choices).toHaveLength(4); expect(x.choices).toContain(x.answer); } else expect(x.choices).toBeUndefined();
        expect(contextNote(x).length).toBeGreaterThan(5);
      }
    }
  });
});

describe('cena', () => {
  test.each([['fileiras', 87], ['nuvem', 400], ['multidao', 2500]] as const)('%s com %i marcas: todas dentro da caixa e sem sobrar nem faltar', (kind, n) => {
    const { marks, size } = layoutScene(kind, n, 42, 320, 260);
    expect(marks).toHaveLength(n);
    expect(size).toBeGreaterThan(0);
    for (const m of marks) { expect(m.x).toBeGreaterThanOrEqual(0); expect(m.x).toBeLessThanOrEqual(320); expect(m.y).toBeGreaterThanOrEqual(0); expect(m.y).toBeLessThanOrEqual(260); }
  });
  test('mesma semente, mesma cena', () => expect(layoutScene('nuvem', 50, 7, 300, 200)).toEqual(layoutScene('nuvem', 50, 7, 300, 200)));
});
