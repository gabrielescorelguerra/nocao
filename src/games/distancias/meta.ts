import type { GameMeta } from '../types';

// Instrumento do nível 3: régua de 0 a 5.000 km em escala log suave (min 10 só para a conta do log).
export const distanciasMeta: GameMeta = {
  id: 'distancias',
  nome: 'Distâncias',
  descricao: 'Distância por estrada entre cidades do Brasil.',
  unit: 'km',
  alternativaPlaca: true,
  levels: [
    { n: 1, nome: 'Estrada conhecida', answer: { kind: 'choices', spread: 'wide' } },
    { n: 2, nome: 'Sem escala', answer: { kind: 'choices', spread: 'close' } },
    { n: 3, nome: 'Régua', answer: { kind: 'instrument', instrument: 'regua', scale: { min: 10, max: 5000, kind: 'log' }, ticks: [10, 100, 1000, 5000] } },
    { n: 4, nome: 'Só os pontos', answer: { kind: 'keypad', scale: { min: 10, max: 6000, kind: 'log' }, ticks: [10, 100, 1000, 6000] } },
    { n: 5, nome: 'Só a placa', answer: { kind: 'keypad', scale: { min: 10, max: 6000, kind: 'log' }, ticks: [10, 100, 1000, 6000] } },
  ],
};
