import type { GameDefinition } from '../types';
import { contagemMeta } from './meta';
import { biasInsight, roundLabel } from './insight';
import { contextNote } from './note';
import { generateRounds, type ContagemRound } from './rounds';
import { Stage } from './Stage';

export const contagem: GameDefinition<ContagemRound> = {
  ...contagemMeta,
  roundsPerSession: 10,
  generateRounds,
  contextNote,
  roundLabel,
  biasInsight,
  Stage,
};
