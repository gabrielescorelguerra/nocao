import { makeChoices, MIN_GAP, plausible } from './choices';
import { seeded } from './rng';

const reals = [86, 127, 408, 735, 1284, 2210, 3980, 5421];

test.each(['wide', 'close'] as const)('%s: 4 distintas, correta presente, nenhuma errada a menos de 15%%', (mode) => {
  for (const real of reals) for (let s = 0; s < 40; s++) {
    const { choices, correctIndex } = makeChoices(real, mode, seeded(s * 7 + real));
    expect(choices).toHaveLength(4);
    expect(new Set(choices).size).toBe(4);
    expect(choices[correctIndex]).toBe(real);
    choices.forEach((c, i) => { if (i !== correctIndex) expect(Math.abs(c - real) / real).toBeGreaterThanOrEqual(MIN_GAP); });
  }
});

test('wide cobre de 0,5× a 2,8× (arredondado)', () => {
  const { choices } = makeChoices(1000, 'wide', seeded(1));
  expect([...choices].sort((a, b) => a - b)).toEqual([500, 1000, 1700, 2800]);
});

test('close fica entre ±20% e ±36% (com arredondamento)', () => {
  for (let s = 0; s < 50; s++) {
    const { choices, correctIndex } = makeChoices(1284, 'close', seeded(s));
    choices.forEach((c, i) => {
      if (i === correctIndex) return;
      const e = Math.abs(c - 1284) / 1284;
      expect(e).toBeGreaterThan(0.15);
      expect(e).toBeLessThan(0.4);
    });
  }
});

test('posição da correta varia', () => {
  const pos = new Set(Array.from({ length: 60 }, (_, s) => makeChoices(408, 'wide', seeded(s)).correctIndex));
  expect(pos.size).toBe(4);
});

test('valores plausíveis', () => {
  expect(plausible(612)).toBe(610);
  expect(plausible(1284 * 1.7)).toBe(2200);
});

test('com teto: nenhuma alternativa passa do máximo plausível', () => {
  for (const mode of ['wide', 'close'] as const) for (const real of [1500, 2800, 4343, 5421]) for (let s = 0; s < 30; s++) {
    const { choices, correctIndex } = makeChoices(real, mode, seeded(s), { cap: 6000 });
    expect(new Set(choices).size).toBe(4);
    choices.forEach((c, i) => {
      expect(c).toBeLessThanOrEqual(6000);
      if (i !== correctIndex) expect(Math.abs(c - real) / real).toBeGreaterThanOrEqual(MIN_GAP);
    });
  }
});

test('durações redondas', () => {
  const { plausibleMinutes } = require('./choices');
  expect(plausibleMinutes(610)).toBe(600);
  expect(plausibleMinutes(97)).toBe(95);
  expect(plausibleMinutes(2000)).toBe(1980);
  expect(plausibleMinutes(40)).toBe(40);
});
