import type { GameDefinition } from '../types';
import { precoMeta } from './meta';
import { biasInsight, roundLabel } from './insight';
import { contextNote } from './note';
import { generateRounds, type PrecoRound } from './rounds';
import { Stage } from './Stage';

export const preco: GameDefinition<PrecoRound> = {
  ...precoMeta,
  roundsPerSession: 10,
  generateRounds,
  contextNote,
  roundLabel,
  ancora: roundLabel,
  biasInsight,
  Stage,
};
