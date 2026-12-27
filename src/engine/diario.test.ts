import { createDiarioStore, diaDe, diasDoMes, mesAnterior, resumo, sequencia, somaDias } from './diario';
import { memoryKV } from './storage';

const hoje = diaDe(new Date(2026, 11, 27, 15).getTime());

describe('diário', () => {
  test('datas locais', () => {
    expect(hoje).toBe('2026-12-27');
    expect(somaDias(hoje, 5)).toBe('2027-01-01');
    expect(somaDias('2026-03-01', -1)).toBe('2026-02-28');
  });
  test('sequência conta até ontem se hoje está vazio', () => {
    expect(sequencia({ '2026-12-25': 10, '2026-12-26': 3 }, hoje)).toBe(2);
    expect(sequencia({ '2026-12-25': 10, '2026-12-26': 3, '2026-12-27': 1 }, hoje)).toBe(3);
    expect(sequencia({ '2026-12-24': 10 }, hoje)).toBe(0);
  });
  test('dias e mês anterior', () => {
    expect(diasDoMes('2026-02')).toHaveLength(28);
    expect(diasDoMes('2026-12')[30]).toBe('2026-12-31');
    expect(mesAnterior('2026-01')).toBe('2025-12');
  });
  test('resumo pondera pelas rodadas mais recentes', () => {
    const r = (n: number, erro: number) => ({ at: 0, jogo: 'a', n, erro, vies: -erro });
    expect(resumo([])).toBeUndefined();
    expect(resumo([r(10, 0.1), r(30, 0.3)])!.erro).toBeCloseTo(0.25);
    // Só as 10 últimas contam: a sessão antiga não entra.
    expect(resumo([r(50, 0.9), r(10, 0.2)], 10)).toEqual({ rodadas: 10, erro: 0.2, vies: -0.2 });
  });
  test('registra a sessão, soma o dia e persiste', () => {
    const kv = memoryKV();
    const s = createDiarioStore(kv);
    const now = new Date(2026, 11, 27, 9).getTime();
    s.registra([{ jogo: 'tempo', n: 6, erro: 0.2, vies: 0 }, { jogo: 'preco', n: 4, erro: 0.1, vies: 0 }], now);
    s.registra([{ jogo: 'tempo', n: 3, erro: 0.2, vies: 0 }], now);
    s.revisou(3, now);
    const lido = createDiarioStore(kv, () => { throw new Error('não deve semear de novo'); });
    expect(lido.dias()['2026-12-27']).toBe(16);
    expect(lido.registros('tempo')).toHaveLength(2);
  });
  test('quem já jogava começa com os registros antigos', () => {
    const at = new Date(2026, 11, 20, 9).getTime();
    const s = createDiarioStore(memoryKV(), () => [{ at, jogo: 'tempo', n: 10, erro: 0.3, vies: 0 }]);
    expect(s.dias()['2026-12-20']).toBe(10);
    expect(resumo(s.registros())!.erro).toBeCloseTo(0.3);
  });
  test('âncora vista de novo sobe para o topo, sem repetir', () => {
    const kv = memoryKV();
    const s = createDiarioStore(kv);
    s.viu({ id: 'tempo:1', jogo: 'tempo', rotulo: 'Voo', real: 190 }, 1);
    s.viu({ id: 'tempo:2', jogo: 'tempo', rotulo: 'Aula', real: 50 }, 2);
    s.viu({ id: 'tempo:1', jogo: 'tempo', rotulo: 'Voo', real: 190 }, 3);
    expect(createDiarioStore(kv).ancoras().map((a) => a.id)).toEqual(['tempo:1', 'tempo:2']);
  });
});
