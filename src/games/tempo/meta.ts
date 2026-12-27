import type { GameMeta } from '../types';

/** De 1 minuto a 1 ano. */
export const TEMPO_SCALE = { min: 1, max: 525_600, kind: 'log' } as const;

export const tempoMeta: GameMeta = {
  id: 'tempo',
  nome: 'Tempo',
  descricao: 'Quanto dura uma tarefa, um filme, uma viagem.',
  unit: 'min',
  levels: [
    { n: 1, nome: 'Com referência', answer: { kind: 'choices', spread: 'wide' } },
    { n: 2, nome: 'Sem referência', answer: { kind: 'choices', spread: 'close' } },
    { n: 3, nome: 'Régua', answer: { kind: 'instrument', instrument: 'regua', scale: TEMPO_SCALE, ticks: [1, 60, 1440, 10_080, 525_600] } },
    { n: 4, nome: 'Com a categoria', answer: { kind: 'keypad', scale: TEMPO_SCALE, ticks: [1, 60, 1440, 10_080, 525_600] } },
    { n: 5, nome: 'Só o nome', answer: { kind: 'keypad', scale: TEMPO_SCALE, ticks: [1, 60, 1440, 10_080, 525_600] } },
  ],
};
