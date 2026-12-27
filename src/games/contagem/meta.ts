import type { GameMeta } from '../types';

export const CONTAGEM_SCALE = { min: 5, max: 5000, kind: 'log' } as const;

export const contagemMeta: GameMeta = {
  id: 'contagem',
  nome: 'Contagem',
  descricao: 'Quantas pessoas ou coisas há na cena, sem contar uma por uma.',
  unit: 'un',
  levels: [
    { n: 1, nome: 'Em fileiras', answer: { kind: 'choices', spread: 'wide' } },
    { n: 2, nome: 'Espalhados', answer: { kind: 'choices', spread: 'close' } },
    { n: 3, nome: 'Régua', answer: { kind: 'instrument', instrument: 'regua', scale: CONTAGEM_SCALE, ticks: [10, 100, 1000, 5000] } },
    { n: 4, nome: 'Multidão', answer: { kind: 'keypad', scale: CONTAGEM_SCALE, ticks: [10, 100, 1000, 5000] } },
    { n: 5, nome: 'Multidão densa', answer: { kind: 'keypad', scale: CONTAGEM_SCALE, ticks: [10, 100, 1000, 5000] } },
  ],
};
