import type { AccentId } from '@/theme';
import type { Rand } from '@/engine/rng';
import type { RoundBase } from '@/engine/session';
import type { Scale } from '@/instruments/scale';
import type { Unit } from '@/units/format';

export type InstrumentKind = 'regua' | 'mostrador' | 'proveta' | 'balanca' | 'planta';

/** Como o jogador responde em cada nível. */
export type AnswerSpec =
  | { kind: 'choices'; spread: 'wide' | 'close' }
  | { kind: 'instrument'; instrument: InstrumentKind; scale: Scale; ticks: number[] }
  | { kind: 'keypad' };

export type LevelDef = { n: number; nome: string; answer: AnswerSpec };

/** Dados estáticos: o que a tela inicial precisa. */
export type GameMeta = {
  id: AccentId;
  nome: string;
  descricao: string;
  unit: Unit;
  levels: readonly LevelDef[];
};

/** Meta + lógica. Cada jogo exporta um destes e o registry o lista. */
export type GameDefinition<R extends RoundBase = RoundBase> = GameMeta & {
  roundsPerSession: number;
  /** Sorteia as rodadas de uma sessão. `due` = ids a repetir antes (repetição espaçada). */
  generateRounds(level: number, count: number, ctx: { rand: Rand; due: readonly string[] }): R[];
  /** Nota de rodapé depois da resposta, gerada dos dados. */
  contextNote(round: R, guess: number): string;
};
