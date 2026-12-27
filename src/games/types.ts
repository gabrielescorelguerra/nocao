import type { ComponentType } from 'react';
import type { AccentId } from '@/theme';
import type { Rand } from '@/engine/rng';
import type { Answer, RoundBase } from '@/engine/session';
import type { Scale } from '@/instruments/scale';
import type { Unit } from '@/units/format';

export type InstrumentKind = 'regua' | 'mostrador' | 'proveta' | 'balanca' | 'planta';

/** Como o jogador responde em cada nível. */
export type AnswerSpec =
  | { kind: 'choices'; spread: 'wide' | 'close' }
  | { kind: 'instrument'; instrument: InstrumentKind; scale: Scale; ticks: number[] }
  /** Níveis 4 e 5: mesma régua, com o teclado como alternativa. */
  | { kind: 'keypad'; scale: Scale; ticks: number[] };

export type LevelDef = { n: number; nome: string; answer: AnswerSpec };

/** Dados estáticos: o que a tela inicial precisa. */
export type GameMeta = {
  id: AccentId;
  nome: string;
  descricao: string;
  unit: Unit;
  /** Alternativas com filete branco interno (placa de indicação). */
  alternativaPlaca?: boolean;
  levels: readonly LevelDef[];
  /** Categorias que o jogador escolhe antes da sessão. O primeiro item deve ser "todas". */
  categories?: readonly { id: string; nome: string }[];
};

/** Meta + lógica. Cada jogo exporta um destes e o registry o lista. */
export type GameDefinition<R extends RoundBase = RoundBase> = GameMeta & {
  roundsPerSession: number;
  /** Sorteia as rodadas de uma sessão. `due` = ids a repetir antes (repetição espaçada). */
  generateRounds(level: number, count: number, ctx: { rand: Rand; due: readonly string[]; category?: string }): R[];
  /** Nota de rodapé depois da resposta, gerada dos dados. */
  contextNote(round: R): string;
  /** "Florianópolis SC → Brasília DF": nome curto da rodada, para listar os mais errados. */
  roundLabel(round: R): string;
  /** Nome da rodada no caderno de âncoras. Sem isto (ex.: cenas sorteadas), o jogo não gera âncoras. */
  ancora?(round: R): string;
  /** Miniatura mostrada ao lado do texto da resposta (ex.: a rota no mapa). `size` em dp. */
  Miniatura?: ComponentType<{ round: R; size: number }>;
  /** Observação específica do jogo sobre o viés (ex.: "você subestima trajetos longos"). */
  biasInsight?(rounds: readonly R[], answers: readonly Answer[]): string | undefined;
  /** O que se vê acima da área de resposta (mapa, placa...). Ocupa o espaço restante (flex: 1). */
  Stage: ComponentType<{ round: R; level: number; revealed: boolean; width: number }>;
};
