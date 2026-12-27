import { anelDe, BORDA, mudancaAnel, nomeAnel, posicao, raioDe, RAIOS, semente, tendencia } from './mapa';

describe('mapa de curvas', () => {
  test('anéis por faixa de erro', () => {
    expect(anelDe(102, 100)).toBe(1);
    expect(anelDe(120, 100)).toBe(2);
    expect(anelDe(80, 100)).toBe(2);
    expect(anelDe(140, 100)).toBe(3);
    expect(anelDe(190, 100)).toBe(4);
    expect(anelDe(50, 100)).toBe(4);
    expect(anelDe(250, 100)).toBe(5);
    expect(nomeAnel(1)).toBe('Na mosca');
    expect(nomeAnel(3)).toBe('3º anel');
    expect(nomeAnel(5)).toBe('Fora do mapa');
  });
  test('mudança de anel na revisão', () => {
    expect(mudancaAnel(3, 2)).toBe('3º → 2º anel');
    expect(mudancaAnel(4, 1)).toBe('4º anel → na mosca');
    expect(mudancaAnel(5, 2)).toBe('Fora → 2º anel');
    expect(mudancaAnel(2, 2)).toBe('2º anel');
  });
  test('raio cresce com o erro e para antes da borda', () => {
    expect(raioDe(0)).toBe(0);
    expect(raioDe(Math.log(2))).toBeCloseTo(RAIOS[3]);
    expect(raioDe(10)).toBeLessThan(BORDA);
    expect(raioDe(0.1)).toBeLessThan(raioDe(0.2));
  });
  test('subestimar fica à esquerda, superestimar à direita, sempre no mesmo lugar', () => {
    expect(posicao(50, 100, 'a').x).toBeLessThan(0);
    expect(posicao(150, 100, 'a').x).toBeGreaterThan(0);
    expect(posicao(150, 100, 'a')).toEqual(posicao(150, 100, 'a'));
    expect(semente('x')).toBeGreaterThanOrEqual(0);
    expect(semente('x')).toBeLessThan(1);
  });
  test('tendência aponta para o lado do viés', () => {
    expect(tendencia([-0.3, -0.2, 0.1]).dx).toBeLessThan(0);
    expect(tendencia([0.4]).dx).toBeGreaterThan(0);
    expect(tendencia([]).dx).toBe(0);
  });
});
