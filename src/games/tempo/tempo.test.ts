import { seeded } from '@/engine/rng';
import { formatMinuteTick, formatUnit } from '@/units/format';
import { anchor, items } from './data';
import { contextNote } from './note';
import { generateRounds, maxTier } from './rounds';

test('dados: ids únicos, âncora de 50 min, tudo dentro da régua', () => {
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  expect(anchor.min).toBe(50);
  items.forEach((i) => { expect(i.min).toBeGreaterThanOrEqual(2); expect(i.min).toBeLessThanOrEqual(525_600); });
});
test('formatação de minutos', () => {
  expect(formatUnit(135, 'min')).toContain('2');
  expect(formatUnit(135, 'min')).toContain('15');
  expect(formatUnit(45, 'min')).toBe('45 min');
  expect([1, 60, 1440, 10_080, 525_600].map(formatMinuteTick)).toEqual(['1 min', '1 h', '1 d', '7 d', '365 d']);
});
describe.each([1, 2, 3, 4, 5])('nível %i', (level) => {
  test('10 rodadas distintas no tier do nível; alternativas só em 1 e 2', () => {
    for (let s = 0; s < 20; s++) {
      const r = generateRounds(level, 10, { rand: seeded(s), due: [] });
      expect(new Set(r.map((x) => x.id)).size).toBe(10);
      for (const x of r) {
        expect(x.item.tier).toBeLessThanOrEqual(maxTier(level));
        if (level === 1) expect(x.id).not.toBe(anchor.id);
        if (level <= 2) { expect(x.choices).toHaveLength(4); expect(x.choices).toContain(x.answer); } else expect(x.choices).toBeUndefined();
        expect(contextNote(x).length).toBeGreaterThan(3);
      }
    }
  });
});
