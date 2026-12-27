import type { GameMeta } from '../types';

/** Régua do nível 3: de 10 m² (um quarto pequeno) a 100 milhões de m² (100 km²). */
export const ESPACO_SCALE = { min: 10, max: 100_000_000, kind: 'log' } as const;

export const espacoMeta: GameMeta = {
  id: 'espaco',
  nome: 'Espaço',
  descricao: 'Área de quadras, lotes, parques e lugares conhecidos.',
  unit: 'm²',
  levels: [
    { n: 1, nome: 'Com referência', answer: { kind: 'choices', spread: 'wide' } },
    { n: 2, nome: 'Sem referência', answer: { kind: 'choices', spread: 'close' } },
    { n: 3, nome: 'Régua', answer: { kind: 'instrument', instrument: 'regua', scale: ESPACO_SCALE, ticks: [10, 1000, 100_000, 10_000_000] } },
    { n: 4, nome: 'Só as medidas', answer: { kind: 'keypad', scale: ESPACO_SCALE, ticks: [10, 1000, 100_000, 10_000_000] } },
    { n: 5, nome: 'Só o nome', answer: { kind: 'keypad', scale: ESPACO_SCALE, ticks: [10, 1000, 100_000, 10_000_000] } },
  ],
};
