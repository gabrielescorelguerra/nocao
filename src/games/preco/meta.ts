import type { GameMeta } from '../types';

/** De R$ 1 a R$ 1 milhão. */
export const PRECO_SCALE = { min: 1, max: 1_000_000, kind: 'log' } as const;

export const precoMeta: GameMeta = {
  id: 'preco',
  nome: 'Preço',
  descricao: 'Quanto custa um produto, uma conta, uma taxa.',
  unit: 'R$',
  categories: [
    { id: 'todas', nome: 'Todas' },
    { id: 'dia', nome: 'Dia a dia' },
    { id: 'contas', nome: 'Contas e taxas' },
    { id: 'grandes', nome: 'Bens grandes' },
  ],
  levels: [
    { n: 1, nome: 'Com referência', answer: { kind: 'choices', spread: 'wide' } },
    { n: 2, nome: 'Sem referência', answer: { kind: 'choices', spread: 'close' } },
    { n: 3, nome: 'Régua', answer: { kind: 'instrument', instrument: 'regua', scale: PRECO_SCALE, ticks: [1, 100, 10_000, 1_000_000] } },
    { n: 4, nome: 'Com o tipo', answer: { kind: 'keypad', scale: PRECO_SCALE, ticks: [1, 100, 10_000, 1_000_000] } },
    { n: 5, nome: 'Só o nome', answer: { kind: 'keypad', scale: PRECO_SCALE, ticks: [1, 100, 10_000, 1_000_000] } },
  ],
};
