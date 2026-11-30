import type { RoundBase } from '@/engine/session';
import type { GameDefinition } from './types';
import { distancias } from './distancias/definition';

/** Lista de jogos. A tela inicial é gerada daqui; um jogo novo = uma linha. */
export const games: readonly GameDefinition<RoundBase>[] = [distancias as unknown as GameDefinition<RoundBase>];

export const gameById = (id: string) => games.find((g) => g.id === id);
