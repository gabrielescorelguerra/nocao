import { seeded } from '@/engine/rng';
import { anchor, cities, cityOf, pairs, states } from './data';
import { KM_PER_UNIT, pathLength } from './geo';
import { biasInsight, roundLabel } from './insight';
import { answer, next, startSession } from '@/engine/session';
import { pickLabelPlacement } from './labels';
import { contextNote } from './note';
import { generateRounds, MAX_PLAUSIBLE_KM, maxTier, RULER_MAX_KM } from './rounds';
import { haversineKm } from '../../../scripts/lib/geo';
import { project } from '../../../scripts/lib/projection';

describe('dados', () => {
  test('todo par aponta para cidades existentes e tem rota', () => {
    for (const p of pairs) {
      expect(() => cityOf(p.a)).not.toThrow();
      expect(() => cityOf(p.b)).not.toThrow();
      expect(p.d.startsWith('M')).toBe(true);
      expect(p.distanceKm).toBeGreaterThanOrEqual(80);
    }
  });
  test('27 UFs e 149 cidades', () => {
    expect(states).toHaveLength(27);
    expect(cities.length).toBeGreaterThan(140);
  });
  test('âncora Curitiba → São Paulo existe', () => expect(anchor.km).toBeGreaterThan(380));
  test('escala do mapa: km por unidade bate com a projeção', () => {
    const a = project([-50, -10]), b = project([-50, -11]);
    const km = haversineKm([-50, -10], [-50, -11]);
    expect(km / Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(KM_PER_UNIT, 2);
  });
  test('comprimento de path', () => expect(pathLength('M0 0L3 4L3 10')).toBe(11));
});

describe.each([1, 2, 3, 4, 5])('rodadas do nível %i', (level) => {
  const run = (s: number, due: string[] = []) => generateRounds(level, 10, { rand: seeded(s), due });
  test('10 pares distintos, nenhuma cidade mais de 2 vezes', () => {
    for (let s = 0; s < 25; s++) {
      const r = run(s);
      expect(r).toHaveLength(10);
      expect(new Set(r.map((x) => x.id)).size).toBe(10);
      const count = new Map<number, number>();
      r.forEach((x) => [x.from.id, x.to.id].forEach((c) => count.set(c, (count.get(c) ?? 0) + 1)));
      expect(Math.max(...count.values())).toBeLessThanOrEqual(2);
    }
  });
  test('respeita o tier do nível e o mínimo de 80 km', () => {
    for (const x of run(1)) {
      expect(Math.max(x.from.tier, x.to.tier)).toBeLessThanOrEqual(maxTier(level));
      expect(x.answer).toBeGreaterThanOrEqual(80);
    }
  });
  test('alternativas só nos níveis 1 e 2, com a correta dentro', () => {
    for (const x of run(2)) {
      if (level <= 2) {
        expect(x.choices).toHaveLength(4);
        expect(x.choices).toContain(x.answer);
      } else expect(x.choices).toBeUndefined();
    }
  });
  test('itens devidos voltam nas primeiras rodadas', () => {
    const base = run(3);
    const due = base.slice(0, 3).map((x) => x.id);
    const again = run(99, due).map((x) => x.id);
    due.forEach((id) => expect(again.indexOf(id)).toBeGreaterThanOrEqual(0));
    due.forEach((id) => expect(again.indexOf(id)).toBeLessThan(5));
  });
});

test('nível 1 nunca sorteia a âncora; nível 3 respeita a régua', () => {
  for (let s = 0; s < 40; s++) {
    expect(generateRounds(1, 10, { rand: seeded(s), due: [] }).some((r) => r.pair.id === anchor.pair.id)).toBe(false);
    generateRounds(3, 10, { rand: seeded(s), due: [] }).forEach((r) => expect(r.answer).toBeLessThanOrEqual(RULER_MAX_KM));
  }
});

describe('nota de contexto', () => {
  const rounds = generateRounds(4, 10, { rand: seeded(5), due: [] });
  test('é estável por rodada e sempre uma linha com número', () => {
    for (const r of rounds) {
      expect(contextNote(r)).toBe(contextNote(r));
      expect(contextNote(r)).toMatch(/\d/);
      expect(contextNote(r)).not.toMatch(/\n|!/);
    }
  });
  test('as três comparações aparecem no conjunto', () => {
    const all = generateRounds(4, 60, { rand: seeded(1), due: [] }).map(contextNote).join('|');
    expect(all).toMatch(/Em linha reta/);
    expect(all).toMatch(/De carro/);
    expect(all).toMatch(/Curitiba/);
  });
});

describe('rótulos do mapa', () => {
  const u = (dp: number) => dp / 0.22; // mapa pequeno: 12 dp ≈ 55 unidades
  const view = { x: -300, y: 0, w: 1600, h: 896 };
  const byName = (n: string) => cities.find((c) => c.nome === n)!;
  test('cidades coladas ficam em lados/alturas diferentes (sem sobrepor)', () => {
    const a = byName('Porto Seguro'), b = byName('Vitória da Conquista');
    const m = pickLabelPlacement(a, b, u, view);
    const [pa, pb] = [m.get(a.id)!, m.get(b.id)!];
    expect(pa.side !== pb.side || pa.y !== pb.y).toBe(true);
  });
  test('sempre devolve posição para as duas', () => {
    const m = pickLabelPlacement(byName('Curitiba'), byName('São Paulo'), u, view);
    expect(m.size).toBe(2);
  });
});

test('alternativas nunca passam do máximo plausível, em nenhum par', () => {
  for (const level of [1, 2]) for (let s = 0; s < 30; s++)
    generateRounds(level, 10, { rand: seeded(s), due: [] }).forEach((r) => r.choices!.forEach((c) => expect(c).toBeLessThanOrEqual(MAX_PLAUSIBLE_KM)));
});

describe('viés por tamanho do trajeto', () => {
  const rounds = generateRounds(4, 40, { rand: seeded(11), due: [] });
  const play = (factor: (km: number) => number) => {
    let s = startSession(rounds, 'numeric');
    for (const r of rounds) s = next(answer(s, r.answer * factor(r.answer)));
    return s.answers;
  };
  test('subestimar só os longos', () => {
    expect(biasInsight(rounds, play((km) => (km > 1500 ? 0.7 : 1)))).toBe('Você tende a subestimar trajetos longos.');
  });
  test('superestimar só os curtos', () => {
    expect(biasInsight(rounds, play((km) => (km < 400 ? 1.4 : 1)))).toBe('Você tende a superestimar trajetos curtos.');
  });
  test('sem viés, sem frase', () => expect(biasInsight(rounds, play(() => 1))).toBeUndefined());
  test('rótulo da rodada', () => expect(roundLabel(rounds[0])).toMatch(/ \u2192 /));
});
