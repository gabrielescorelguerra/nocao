import type { GameDefinition } from '../types';
import { distanciasMeta } from './meta';
import { biasInsight, roundLabel } from './insight';
import { contextNote } from './note';
import { generateRounds, type DistRound } from './rounds';
import { Stage } from './Stage';

export const distancias: GameDefinition<DistRound> = {
  ...distanciasMeta,
  roundsPerSession: 10,
  generateRounds,
  contextNote,
  roundLabel,
  biasInsight,
  Stage,
};
