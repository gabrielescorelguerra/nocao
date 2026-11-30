import type { GameMeta } from './types';
import { distanciasMeta } from './distancias/meta';

/** Lista de jogos. A tela inicial é gerada daqui; um jogo novo = uma linha. */
export const games: readonly GameMeta[] = [distanciasMeta];

export const gameById = (id: string) => games.find((g) => g.id === id);
