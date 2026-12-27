import type { GameDefinition } from '../types';
import { espacoMeta } from './meta';
import { biasInsight, roundLabel } from './insight';
import { contextNote } from './note';
import { generateRounds, type EspacoRound } from './rounds';
import { Stage } from './Stage';

export const espaco: GameDefinition<EspacoRound> = {
  ...espacoMeta,
  roundsPerSession: 10,
  generateRounds,
  contextNote,
  roundLabel,
  ancora: roundLabel,
  biasInsight,
  Stage,
};
