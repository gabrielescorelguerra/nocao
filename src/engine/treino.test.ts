import { divide, pesoTreino, planejaTreino, porJogo, type JogoTreino } from './treino';
import { seeded } from './rng';
import { answer, startSession } from './session';

const jogo = (id: string, kinds: string[]): JogoTreino => ({
  id,
  levels: kinds.map((kind, i) => ({ n: i + 1, answer: { kind } })),
  generateRounds: (level, count) => Array.from({ length: count }, (_, i) => ({ id: `${level}-${i}`, answer: 10 + i })),
});

describe('treino do dia', () => {
  test('divide com mínimo 1 e soma exata', () => {
    expect(divide([1, 1, 1, 1, 1], 10)).toEqual([2, 2, 2, 2, 2]);
    const d = divide([0.6, 0.1, 0.1, 0.1, 0.1], 10);
    expect(d.reduce((a, b) => a + b, 0)).toBe(10);
    expect(d[0]).toBeGreaterThan(d[1]);
    expect(Math.min(...d)).toBeGreaterThanOrEqual(1);
    expect(divide([1, 1, 1], 2)).toEqual([1, 1, 0]);
  });
  test('peso: pior erro pesa mais; sem sessões é intermediário', () => {
    expect(pesoTreino(0.5)).toBeGreaterThan(pesoTreino(0.1));
    expect(pesoTreino(undefined)).toBe(0.35);
    expect(pesoTreino(0)).toBeGreaterThan(0);
  });
  test('mistura jogos, usa o nível liberado e marca o modo de nota', () => {
    const jogos = [jogo('a', ['choices', 'keypad']), jogo('b', ['choices', 'choices', 'keypad'])];
    const itens = planejaTreino(jogos, (id) => (id === 'a' ? { unlocked: 2, due: [], erro: 0.4 } : { unlocked: 1, due: [] }), seeded(1));
    expect(itens).toHaveLength(10);
    expect(new Set(itens.map((i) => i.key)).size).toBe(10);
    const a = itens.filter((i) => i.jogo === 'a');
    expect(a.every((i) => i.level === 2 && i.round.mode === 'numeric')).toBe(true);
    expect(itens.filter((i) => i.jogo === 'b').every((i) => i.level === 1 && i.round.mode === 'choice')).toBe(true);
  });
  test('fecha por jogo: erro, viés e fila', () => {
    const item = (jogo: string, id: string) => ({ key: `${jogo}:${id}`, jogo, level: 1, round: { id, answer: 100 } });
    const itens = [item('a', '1'), item('b', '1'), item('a', '2')];
    const palpite = [100, 200, 50];
    const answers = itens.map((i, k) => answer(startSession([{ ...i.round, id: i.key }], 'numeric'), palpite[k]).answers[0]);
    const [a, b] = porJogo(itens, answers);
    expect(a).toMatchObject({ jogo: 'a', n: 2, erro: 0.25, erradas: ['2'], acertadas: ['1'] });
    expect(b).toMatchObject({ jogo: 'b', n: 1, erro: 1, erradas: ['1'] });
  });
});
