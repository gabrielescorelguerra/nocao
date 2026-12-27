import { ajusta, arredonda, duracaoCurta, graduacao, notaDoPasso, passo, valorCurto } from './entrada';
import { contagemMeta } from '@/games/contagem/meta';
import { generateRounds as contagem } from '@/games/contagem/rounds';
import { distanciasMeta } from '@/games/distancias/meta';
import { generateRounds as distancias } from '@/games/distancias/rounds';
import { espacoMeta } from '@/games/espaco/meta';
import { generateRounds as espaco } from '@/games/espaco/rounds';
import { precoMeta } from '@/games/preco/meta';
import { generateRounds as preco } from '@/games/preco/rounds';
import { tempoMeta } from '@/games/tempo/meta';
import { generateRounds as tempo } from '@/games/tempo/rounds';
import { seeded } from './rng';

// Metas e rodadas direto, sem o registry: ele puxa os palcos, que dependem do reanimated nativo.
const jogos = [
  { ...contagemMeta, generateRounds: contagem }, { ...distanciasMeta, generateRounds: distancias }, { ...espacoMeta, generateRounds: espaco },
  { ...precoMeta, generateRounds: preco }, { ...tempoMeta, generateRounds: tempo },
];

const S = { min: 1, max: 1_000_000, kind: 'log' } as const;
const sp = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('entrada por − e + e régua', () => {
  test('o passo acompanha a grandeza', () => {
    expect([7, 45, 150, 340, 1200, 85_000].map((v) => passo(v, 'km'))).toEqual([1, 1, 5, 10, 50, 1000]);
    expect([1.5, 4.5, 15, 90].map((v) => passo(v, 'R$'))).toEqual([0.05, 0.1, 0.5, 1]);
    expect([45, 90, 200, 2000, 10_080].map((v) => passo(v, 'min'))).toEqual([1, 5, 10, 60, 360]);
  });
  test('subir e descer voltam ao mesmo valor, inclusive na troca de passo', () => {
    for (const unit of ['km', 'R$', 'min', 'm²'] as const) {
      for (const v of [2, 10, 20, 100, 200, 600, unit === 'min' ? 1440 : 1000, unit === 'min' ? 43_200 : 2000]) expect(ajusta(ajusta(v, 1, unit, S), -1, unit, S)).toBe(v);
    }
  });
  test('um toque nunca passa de 10%, fora dos números pequenos', () => {
    for (let v = 20; v < 900_000; v *= 1.037) {
      for (const unit of ['km', 'R$', 'min'] as const) expect(passo(v, unit) / v).toBeLessThanOrEqual(0.101);
    }
  });
  test('valor digitado fora do passo vai ao múltiplo vizinho e respeita os limites', () => {
    expect(ajusta(207, 1, 'km', S)).toBe(210);
    expect(ajusta(207, -1, 'km', S)).toBe(200);
    expect(ajusta(1, -1, 'km', S)).toBe(1);
    expect(ajusta(1_000_000, 1, 'km', S)).toBe(1_000_000);
    expect(arredonda(343.7, 'km', S)).toBe(340);
  });
  test('textos', () => {
    expect([45, 200, 180, 2880, 7560, 525_600].map((m) => sp(duracaoCurta(m)))).toEqual(['45 min', '3 h 20', '3 h', '2 d', '5 d 6 h', '365 d']);
    expect(sp(valorCurto(4.5, 'R$'))).toBe('R$ 4,50');
    expect(sp(valorCurto(1284, 'km'))).toBe('1.284 km');
    expect(sp(notaDoPasso(200, 'min'))).toBe('200 min · passo de 10 min');
    expect(sp(notaDoPasso(340, 'km'))).toBe('passo de 10');
    expect([1000, 100_000, 10_000_000].map((v) => graduacao(v, 'm²'))).toEqual(['1.000', '100 mil', '10 mi']);
    expect(graduacao(525_600, 'min')).toBe('1 ano');
  });
  test('toda resposta numérica dos jogos cabe na régua do nível', () => {
    for (const g of jogos) for (const l of g.levels) {
      if (l.answer.kind === 'choices') continue;
      const { min, max } = l.answer.scale;
      for (let s = 0; s < 40; s++) for (const r of g.generateRounds(l.n, 10, { rand: seeded(s), due: [] })) {
        expect({ g: g.id, l: l.n, v: r.answer, ok: r.answer >= min && r.answer <= max }).toMatchObject({ ok: true });
      }
    }
  });
});
