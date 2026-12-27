import type { GameDefinition } from '../types';
import { tempoMeta } from './meta';
import { biasInsight, roundLabel } from './insight';
import { contextNote } from './note';
import { generateRounds, type TempoRound } from './rounds';
import { Stage } from './Stage';

export const tempo: GameDefinition<TempoRound> = {
  ...tempoMeta,
  roundsPerSession: 10,
  generateRounds,
  contextNote,
  roundLabel,
  ancora: roundLabel,
  biasInsight,
  Stage,
};
