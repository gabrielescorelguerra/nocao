import { answer, biasText, next, startSession, summarize } from './session';

const rounds = [{ id: 'a', answer: 1000 }, { id: 'b', answer: 400 }, { id: 'c', answer: 2000 }];

test('fluxo: pergunta → revelado → próxima → fim', () => {
  let s = startSession(rounds, 'numeric');
  expect(s.phase).toBe('asking');
  s = answer(s, 900);
  expect(s.phase).toBe('revealed');
  expect(answer(s, 1).answers).toHaveLength(1); // não responde duas vezes
  s = next(s);
  expect(s.index).toBe(1);
  s = next(answer(s, 400));
  s = next(answer(s, 2000));
  expect(s.phase).toBe('done');
  expect(s.answers.map((a) => a.score)).toEqual([expect.any(Number), 100, 100]);
});
test('modo alternativa: tudo ou nada', () => {
  let s = startSession(rounds, 'choice');
  s = answer(s, 999);
  expect(s.answers[0].score).toBe(0);
});
test('resumo: total, erro médio, viés e piores', () => {
  let s = startSession(rounds, 'numeric');
  s = next(answer(s, 500));   // −50%
  s = next(answer(s, 400));   // exato
  s = next(answer(s, 1600));  // −20%
  const r = summarize(s.answers);
  expect(r.meanError).toBeCloseTo((0.5 + 0 + 0.2) / 3, 5);
  expect(r.biasFactor).toBeLessThan(1);
  expect(r.worst).toEqual(['a', 'c']); // o exato não entra
  expect(r.unlocked).toBe(true);       // 23% ≤ 25%
});
test('não desbloqueia com erro médio alto', () => {
  let s = startSession(rounds, 'numeric');
  s = next(answer(s, 100)); s = next(answer(s, 100)); s = next(answer(s, 100));
  expect(summarize(s.answers).unlocked).toBe(false);
});
test('texto de viés', () => {
  expect(biasText(0.82)).toBe('Você subestima em 18% em média.');
  expect(biasText(1.3)).toBe('Você superestima em 30% em média.');
  expect(biasText(1.02)).toMatch(/Sem viés/);
});
