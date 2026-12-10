import type { RoundBase } from '@/engine/session';
import type { GameDefinition } from './types';
import { distancias } from './distancias/definition';
import { contagem } from './contagem/definition';
import { preco } from './preco/definition';
import { tempo } from './tempo/definition';
import { espaco } from './espaco/definition';

/** Lista de jogos. A tela inicial é gerada daqui; um jogo novo = uma linha. */
export const games: readonly GameDefinition<RoundBase>[] = [distancias as unknown as GameDefinition<RoundBase>, espaco as unknown as GameDefinition<RoundBase>, contagem as unknown as GameDefinition<RoundBase>, tempo as unknown as GameDefinition<RoundBase>, preco as unknown as GameDefinition<RoundBase>];

export const gameById = (id: string) => games.find((g) => g.id === id);
